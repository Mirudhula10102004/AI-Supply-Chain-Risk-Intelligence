import pandas as pd

from agents.supplier_agent import SupplierRiskAgent
from agents.inventory_agent import InventoryRiskAgent
from agents.demand_agent import DemandRiskAgent
from agents.external_risk_agent import ExternalRiskAgent


class DecisionAgent:

    def __init__(self):
        self.supplier_agent = SupplierRiskAgent()
        self.inventory_agent = InventoryRiskAgent()
        self.demand_agent = DemandRiskAgent()
        self.external_agent = ExternalRiskAgent()

    def analyze(self):

        # ============================================================
        # RUN ALL RISK AGENTS
        # ============================================================

        supplier = self.supplier_agent.analyze()
        inventory = self.inventory_agent.analyze()
        demand = self.demand_agent.analyze()
        external = self.external_agent.analyze()

        # ============================================================
        # EXTRACT RISK SCORES
        # ============================================================

        supplier_risk = float(supplier["risk_score"])
        inventory_risk = float(inventory["risk_score"])
        demand_risk = float(demand["risk_score"])
        external_risk = float(external["risk_score"])

        # ============================================================
        # COMBINED RISK
        # ============================================================

        overall_risk = round(
            (
                supplier_risk
                + inventory_risk
                + demand_risk
                + external_risk
            ) / 4,
            2
        )

        # ============================================================
        # RISK LEVEL
        # ============================================================

        if overall_risk >= 70:
            overall_level = "HIGH"

        elif overall_risk >= 40:
            overall_level = "MEDIUM"

        else:
            overall_level = "LOW"

        # ============================================================
        # FIND HIGHEST RISK DIMENSION
        # ============================================================

        risk_dimensions = {
            "Supplier": supplier_risk,
            "Inventory": inventory_risk,
            "Demand": demand_risk,
            "External": external_risk
        }

        highest_risk_dimension = max(
            risk_dimensions,
            key=risk_dimensions.get
        )

        highest_risk_score = risk_dimensions[highest_risk_dimension]

        # ============================================================
        # RECOMMENDATION
        # ============================================================

        if highest_risk_dimension == "Supplier":

            recommendation = (
                "Monitor high-risk suppliers and diversify supplier "
                "dependency to reduce delivery disruption."
            )

        elif highest_risk_dimension == "Inventory":

            recommendation = (
                "Monitor high-quantity product categories and review "
                "inventory levels to prevent stock pressure."
            )

        elif highest_risk_dimension == "Demand":

            recommendation = (
                "Monitor demand variation and prepare inventory for "
                "potential changes in customer demand."
            )

        else:

            recommendation = (
                "Monitor external disruption indicators and prepare "
                "alternative supply and logistics plans."
            )

        # ============================================================
        # RETURN DECISION
        # ============================================================

        return {
            "agent": "Decision AI",
            "overall_risk": overall_risk,
            "overall_risk_level": overall_level,

            "supplier_risk": supplier_risk,
            "inventory_risk": inventory_risk,
            "demand_risk": demand_risk,
            "external_risk": external_risk,

            "highest_risk_dimension": highest_risk_dimension,
            "highest_risk_score": highest_risk_score,

            "recommendation": recommendation
        }


# ============================================================
# TEST AGENT DIRECTLY
# ============================================================

if __name__ == "__main__":

    print()
    print("====================================")
    print("DECISION AI")
    print("====================================")

    agent = DecisionAgent()

    result = agent.analyze()

    print(f"Overall Risk       : {result['overall_risk']}%")
    print(f"Risk Level         : {result['overall_risk_level']}")

    print()
    print("Risk Dimensions:")

    print(f"  Supplier         : {result['supplier_risk']}%")
    print(f"  Inventory        : {result['inventory_risk']}%")
    print(f"  Demand           : {result['demand_risk']}%")
    print(f"  External         : {result['external_risk']}%")

    print()
    print(
        f"Highest Risk      : "
        f"{result['highest_risk_dimension']} "
        f"({result['highest_risk_score']}%)"
    )

    print()
    print("Recommended Action:")
    print(f"  {result['recommendation']}")

    print("====================================")