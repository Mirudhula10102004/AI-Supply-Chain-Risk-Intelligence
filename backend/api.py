from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

import joblib
import pandas as pd

from pathlib import Path
from datetime import datetime
import time


# ============================================================
# AI AGENTS
# ============================================================

from agents.supplier_agent import SupplierRiskAgent
from agents.inventory_agent import InventoryRiskAgent
from agents.demand_agent import DemandRiskAgent
from agents.external_risk_agent import ExternalRiskAgent
from agents.decision_agent import DecisionAgent


# ============================================================
# APPLICATION
# ============================================================

app = FastAPI(
    title="AI Supply Chain Risk Intelligence API",
    description=(
        "Multi-Agent AI system for supply chain risk analysis, "
        "logistics prediction and decision support."
    ),
    version="1.0.0"
)


# ============================================================
# CORS
# ============================================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ============================================================
# DIRECTORIES
# ============================================================

BASE_DIR = Path(__file__).resolve().parent.parent

DATA_DIR = BASE_DIR / "data"
MODELS_DIR = BASE_DIR / "models"

DATA_DIR.mkdir(exist_ok=True)


# ============================================================
# FIXED DATASET
# ============================================================

ACTIVE_DATASET = DATA_DIR / "clean_supply_chain.csv"


# ============================================================
# LOGISTICS MODEL
# ============================================================

MODEL_PATH = MODELS_DIR / "logistics_risk_model.joblib"

try:
    model = joblib.load(MODEL_PATH)
    MODEL_STATUS = "loaded"
except Exception as error:
    model = None
    MODEL_STATUS = "error"
    print(f"[MODEL ERROR] {error}")


# ============================================================
# AGENT EXECUTION STATE
# ============================================================

agent_execution = {
    "agent_status": "ready",
    "last_execution": None,
    "last_execution_status": "not_started",
    "last_error": None,
    "execution_id": None
}


# ============================================================
# EXECUTION LOG
# ============================================================

execution_log = []


# ============================================================
# LATEST RESULTS
# ============================================================

latest_results = {
    "supplier": None,
    "inventory": None,
    "demand": None,
    "external": None,
    "decision": None
}


# ============================================================
# HELPER — DATASET
# ============================================================

def get_active_dataset():

    if not ACTIVE_DATASET.exists():

        raise HTTPException(
            status_code=404,
            detail="Active supply chain dataset not found."
        )

    return ACTIVE_DATASET


# ============================================================
# HELPER — DATASET INFORMATION
# ============================================================

def get_dataset_info():

    dataset_path = get_active_dataset()

    try:

        columns = pd.read_csv(
            dataset_path,
            nrows=0
        ).columns.tolist()

        with open(
            dataset_path,
            "r",
            encoding="utf-8",
            errors="ignore"
        ) as file:

            total_records = max(
                sum(1 for _ in file) - 1,
                0
            )

        modified_time = datetime.fromtimestamp(
            dataset_path.stat().st_mtime
        )

        return {

            "status": "active",

            "dataset_name":
                dataset_path.name,

            "total_records":
                total_records,

            "columns":
                columns,

            "last_updated":
                modified_time.strftime(
                    "%Y-%m-%d %H:%M:%S"
                ),

            "agent_status":
                agent_execution["agent_status"],

            "last_execution":
                agent_execution["last_execution"],

            "last_execution_status":
                agent_execution["last_execution_status"]
        }

    except Exception as error:

        raise HTTPException(
            status_code=500,
            detail=(
                "Unable to read dataset information: "
                f"{str(error)}"
            )
        )


# ============================================================
# HELPER — ADD EXECUTION LOG
# ============================================================

def add_log(
    agent_name,
    status,
    message,
    duration=None
):

    log_entry = {

        "timestamp":
            datetime.now().strftime(
                "%Y-%m-%d %H:%M:%S"
            ),

        "agent":
            agent_name,

        "status":
            status,

        "message":
            message,

        "duration":
            duration
    }

    execution_log.insert(
        0,
        log_entry
    )

    # Keep latest 100 logs

    if len(execution_log) > 100:
        execution_log.pop()


# ============================================================
# HOME / HEALTH CHECK
# ============================================================

@app.get("/")
def home():

    return {

        "status": "online",

        "message":
            "AI Supply Chain Risk Intelligence API is running.",

        "version":
            "1.0.0",

        "dataset":
            ACTIVE_DATASET.name,

        "model":
            "Logistics Risk Random Forest",

        "model_status":
            MODEL_STATUS,

        "agents": [

            "Supplier Risk Agent",

            "Inventory Risk Agent",

            "Demand Risk Agent",

            "Logistics Risk Agent",

            "External Risk Agent",

            "Decision AI"
        ]
    }


# ============================================================
# SYSTEM HEALTH
# ============================================================

@app.get("/system/health")
def system_health():

    dataset_available = ACTIVE_DATASET.exists()

    return {

        "api":
            "online",

        "dataset":
            "available"
            if dataset_available
            else "missing",

        "logistics_model":
            MODEL_STATUS,

        "agent_status":
            agent_execution["agent_status"],

        "last_execution_status":
            agent_execution[
                "last_execution_status"
            ],

        "timestamp":
            datetime.now().strftime(
                "%Y-%m-%d %H:%M:%S"
            )
    }


# ============================================================
# DATASET STATUS
# ============================================================

@app.get("/dataset/status")
def dataset_status():

    return get_dataset_info()


# ============================================================
# RUN ALL AI AGENTS
# ============================================================

def run_all_agents():

    # --------------------------------------------------------
    # VERIFY DATASET
    # --------------------------------------------------------

    get_active_dataset()


    # --------------------------------------------------------
    # CREATE EXECUTION ID
    # --------------------------------------------------------

    execution_id = datetime.now().strftime(
        "%Y%m%d_%H%M%S"
    )

    agent_execution["execution_id"] = execution_id

    agent_execution["agent_status"] = "running"

    agent_execution["last_execution_status"] = "running"

    agent_execution["last_error"] = None

    agent_execution["last_execution"] = (
        datetime.now().strftime(
            "%Y-%m-%d %H:%M:%S"
        )
    )

    execution_start = time.time()


    try:

        # ====================================================
        # SUPPLIER AGENT
        # ====================================================

        start = time.time()

        add_log(
            "Supplier Risk Agent",
            "running",
            "Analyzing supplier risk..."
        )

        supplier_agent = SupplierRiskAgent()

        supplier_result = supplier_agent.analyze()

        latest_results["supplier"] = supplier_result

        duration = round(
            time.time() - start,
            2
        )

        add_log(
            "Supplier Risk Agent",
            "completed",
            "Supplier risk analysis completed.",
            duration
        )


        # ====================================================
        # INVENTORY AGENT
        # ====================================================

        start = time.time()

        add_log(
            "Inventory Risk Agent",
            "running",
            "Analyzing inventory risk..."
        )

        inventory_agent = InventoryRiskAgent()

        inventory_result = inventory_agent.analyze()

        latest_results["inventory"] = inventory_result

        duration = round(
            time.time() - start,
            2
        )

        add_log(
            "Inventory Risk Agent",
            "completed",
            "Inventory risk analysis completed.",
            duration
        )


        # ====================================================
        # DEMAND AGENT
        # ====================================================

        start = time.time()

        add_log(
            "Demand Risk Agent",
            "running",
            "Analyzing demand risk..."
        )

        demand_agent = DemandRiskAgent()

        demand_result = demand_agent.analyze()

        latest_results["demand"] = demand_result

        duration = round(
            time.time() - start,
            2
        )

        add_log(
            "Demand Risk Agent",
            "completed",
            "Demand risk analysis completed.",
            duration
        )


        # ====================================================
        # EXTERNAL RISK AGENT
        # ====================================================

        start = time.time()

        add_log(
            "External Risk Agent",
            "running",
            "Analyzing external disruption risk..."
        )

        external_agent = ExternalRiskAgent()

        external_result = external_agent.analyze()

        latest_results["external"] = external_result

        duration = round(
            time.time() - start,
            2
        )

        add_log(
            "External Risk Agent",
            "completed",
            "External risk analysis completed.",
            duration
        )


        # ====================================================
        # DECISION AI
        # ====================================================

        start = time.time()

        add_log(
            "Decision AI",
            "running",
            "Combining multi-agent outputs and generating final decision..."
        )

        decision_agent = DecisionAgent()

        decision_result = decision_agent.analyze()

        latest_results["decision"] = decision_result

        duration = round(
            time.time() - start,
            2
        )

        add_log(
            "Decision AI",
            "completed",
            "Final supply chain risk decision generated.",
            duration
        )


        # ====================================================
        # EXECUTION COMPLETE
        # ====================================================

        total_duration = round(
            time.time() - execution_start,
            2
        )

        agent_execution["agent_status"] = "ready"

        agent_execution["last_execution_status"] = "completed"

        agent_execution["last_execution"] = (
            datetime.now().strftime(
                "%Y-%m-%d %H:%M:%S"
            )
        )

        add_log(
            "Multi-Agent System",
            "completed",
            "All risk agents completed successfully.",
            total_duration
        )


        return {

            "status":
                "completed",

            "execution_id":
                execution_id,

            "duration":
                total_duration,

            "results":
                latest_results
        }


    except Exception as error:

        agent_execution["agent_status"] = "error"

        agent_execution["last_execution_status"] = "failed"

        agent_execution["last_error"] = str(error)

        add_log(
            "Multi-Agent System",
            "failed",
            str(error)
        )

        raise


# ============================================================
# MANUAL AI PIPELINE
# ============================================================

@app.post("/agents/run")
def run_agents():

    try:

        return run_all_agents()

    except HTTPException:

        raise

    except Exception as error:

        raise HTTPException(
            status_code=500,
            detail=(
                "AI pipeline execution failed: "
                f"{str(error)}"
            )
        )


# ============================================================
# AGENT STATUS
# ============================================================

@app.get("/agents/status")
def agents_status():

    return {

        "agent_status":
            agent_execution[
                "agent_status"
            ],

        "last_execution":
            agent_execution[
                "last_execution"
            ],

        "last_execution_status":
            agent_execution[
                "last_execution_status"
            ],

        "last_error":
            agent_execution[
                "last_error"
            ],

        "execution_id":
            agent_execution[
                "execution_id"
            ]
    }


# ============================================================
# AGENT EXECUTION LOG
# ============================================================

@app.get("/agents/log")
def agents_log():

    return {

        "total":
            len(execution_log),

        "logs":
            execution_log
    }


# ============================================================
# ACTIVITY ALIAS
# ============================================================
# Keeps compatibility with the frontend.

@app.get("/agents/activity")
def agents_activity():

    return {

        "total":
            len(execution_log),

        "activity":
            execution_log
    }


# ============================================================
# LATEST RISK RESULTS
# ============================================================

@app.get("/risk/latest")
def latest_risk():

    return {

        "status":
            "success",

        "results":
            latest_results
    }


# ============================================================
# LOGISTICS RISK PREDICTION
# ============================================================

@app.post("/predict/logistics")
def predict_logistics(data: dict):

    if model is None:

        raise HTTPException(
            status_code=500,
            detail="Logistics risk model is not available."
        )

    try:

        input_data = pd.DataFrame(
            [data]
        )

        prediction = model.predict(
            input_data
        )[0]

        probability = model.predict_proba(
            input_data
        )[0][1]

        risk_percentage = round(
            float(probability) * 100,
            2
        )


        # ----------------------------------------------------
        # RISK CLASSIFICATION
        # ----------------------------------------------------

        if risk_percentage >= 70:

            risk_level = "HIGH"

        elif risk_percentage >= 40:

            risk_level = "MEDIUM"

        else:

            risk_level = "LOW"


        return {

            "prediction":
                int(prediction),

            "risk_percentage":
                risk_percentage,

            "risk_level":
                risk_level,

            "model":
                "Random Forest",

            "agent":
                "Logistics Risk Agent"
        }


    except Exception as error:

        raise HTTPException(
            status_code=400,
            detail=(
                "Logistics prediction failed: "
                f"{str(error)}"
            )
        )


# ============================================================
# SUPPLIER RISK
# ============================================================

@app.get("/supplier/risk")
def supplier_risk():

    try:

        agent = SupplierRiskAgent()

        result = agent.analyze()

        latest_results["supplier"] = result

        return result

    except Exception as error:

        raise HTTPException(
            status_code=500,
            detail=(
                "Supplier risk analysis failed: "
                f"{str(error)}"
            )
        )


# ============================================================
# INVENTORY RISK
# ============================================================

@app.get("/inventory/risk")
def inventory_risk():

    try:

        agent = InventoryRiskAgent()

        result = agent.analyze()

        latest_results["inventory"] = result

        return result

    except Exception as error:

        raise HTTPException(
            status_code=500,
            detail=(
                "Inventory risk analysis failed: "
                f"{str(error)}"
            )
        )


# ============================================================
# DEMAND RISK
# ============================================================

@app.get("/demand/risk")
def demand_risk():

    try:

        agent = DemandRiskAgent()

        result = agent.analyze()

        latest_results["demand"] = result

        return result

    except Exception as error:

        raise HTTPException(
            status_code=500,
            detail=(
                "Demand risk analysis failed: "
                f"{str(error)}"
            )
        )


# ============================================================
# EXTERNAL RISK
# ============================================================

@app.get("/external/risk")
def external_risk():

    try:

        agent = ExternalRiskAgent()

        result = agent.analyze()

        latest_results["external"] = result

        return result

    except Exception as error:

        raise HTTPException(
            status_code=500,
            detail=(
                "External risk analysis failed: "
                f"{str(error)}"
            )
        )


# ============================================================
# DECISION AI
# ============================================================

@app.get("/decision/risk")
def decision_risk():

    try:

        agent = DecisionAgent()

        result = agent.analyze()

        latest_results["decision"] = result

        return result

    except Exception as error:

        raise HTTPException(
            status_code=500,
            detail=(
                "Decision AI analysis failed: "
                f"{str(error)}"
            )
        )