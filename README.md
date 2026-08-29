# RiskIntel

## AI Supply Chain Risk Analysis using Multi-Agent Systems

<p align="center">
  <strong>Multi-Agent AI | Machine Learning | Decision Intelligence | Supply Chain Risk</strong>
</p>

<p align="center">
  <a href="https://github.com/Mirudhula10102004/AI-Supply-Chain-Risk-Intelligence">
    <img src="https://img.shields.io/badge/Project-RiskIntel-2563EB?style=for-the-badge" alt="RiskIntel">
  </a>
  <img src="https://img.shields.io/badge/Status-Completed-16A34A?style=for-the-badge" alt="Status">
  <img src="https://img.shields.io/badge/Python-3.x-3776AB?style=for-the-badge&logo=python&logoColor=white" alt="Python">
  <img src="https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white" alt="FastAPI">
  <img src="https://img.shields.io/badge/React-61DAFB?style=for-the-badge&logo=react&logoColor=111827" alt="React">
  <img src="https://img.shields.io/badge/Scikit--learn-F7931E?style=for-the-badge&logo=scikit-learn&logoColor=white" alt="Scikit-learn">
</p>

---

## Overview

**RiskIntel** is an AI-driven supply-chain risk intelligence platform that analyzes multiple operational risk dimensions through specialized AI agents and converts distributed risk signals into a unified decision.

The platform combines:

**Supplier Risk + Inventory Risk + Demand Risk + External Risk + Logistics Risk**

These outputs are synthesized by **Decision AI** to identify the highest-priority risk and generate an operational recommendation.

---

## Why RiskIntel?

Supply-chain risk is rarely caused by a single factor.

A supplier delay can influence inventory. Demand variation can increase operational pressure. External disruptions can affect delivery performance. Logistics conditions can introduce shipment risk.

RiskIntel addresses this challenge through a **specialized multi-agent architecture** where each agent focuses on a specific risk dimension.

> **Analyze separately. Understand collectively. Decide intelligently.**

---

## AI Agent Network

| Agent                | Responsibility                            | Output                        |
| -------------------- | ----------------------------------------- | ----------------------------- |
| Supplier Risk Agent  | Delivery and supplier disruption analysis | Supplier Risk                 |
| Inventory Risk Agent | Quantity and inventory pressure analysis  | Inventory Risk                |
| Demand Risk Agent    | Demand variation and high-demand analysis | Demand Risk                   |
| External Risk Agent  | Disruption and cancellation analysis      | External Risk                 |
| Logistics Risk Agent | Shipment delay prediction                 | ML Risk Probability           |
| Decision AI          | Cross-agent risk synthesis                | Overall Risk + Recommendation |

---

## System Architecture

```text
                         SUPPLY CHAIN DATA
                                |
                                v
                       +------------------+
                       | DATA PROCESSING  |
                       +--------+---------+
                                |
          +---------------------+---------------------+
          |                     |                     |
          v                     v                     v
     SUPPLIER AGENT        INVENTORY AGENT       DEMAND AGENT
          |                     |                     |
          v                     v                     v
     SUPPLIER RISK         INVENTORY RISK         DEMAND RISK
          |                     |                     |
          +---------------------+---------------------+
                                |
                    +-----------+-----------+
                    |                       |
                    v                       v
             EXTERNAL AGENT           LOGISTICS AGENT
                    |                       |
                    v                       v
             EXTERNAL RISK           RANDOM FOREST
                                            |
                                            v
                                  LOGISTICS PREDICTION
                    |                       |
                    +-----------+-----------+
                                |
                                v
                         +--------------+
                         |  DECISION AI |
                         +------+-------+
                                |
              +-----------------+-----------------+
              |                 |                 |
              v                 v                 v
         OVERALL RISK       RISK ALERTS     RECOMMENDATION
                                |
                                v
                       RISKINTEL DASHBOARD
                         /             \
                        /               \
                   AI CHATBOT      ACTIVITY LOGS
```

---

## Live Risk Snapshot

### Validated on 180,519 Supply-Chain Records

| Risk Dimension |           Score |   Level  |
| -------------- | --------------: | :------: |
| Supplier       | **41.30 / 100** | `MEDIUM` |
| Inventory      | **20.30 / 100** |   `LOW`  |
| Demand         | **22.11 / 100** |   `LOW`  |
| External       | **33.72 / 100** |   `LOW`  |
| **Overall**    | **29.36 / 100** |   `LOW`  |

### Highest-Priority Risk

**Supplier Risk — 41.30 / 100**

Key indicators:

| Indicator          |      Value |
| ------------------ | ---------: |
| Late Delivery Rate | **54.83%** |
| Disruption Rate    |  **9.73%** |

---

## Decision Intelligence

### Decision AI Result

```text
Overall Risk       : 29.36 / 100
Overall Risk Level : LOW

Highest Risk       : Supplier
Highest Score      : 41.30 / 100
```

### Recommended Response

> Monitor high-risk suppliers and diversify supplier dependency to reduce delivery disruption.

Decision AI acts as the final synthesis layer, converting multiple specialized risk outputs into one prioritized operational insight.

---

## Logistics Machine Learning

The **Logistics Risk Agent** uses a trained **Random Forest** model to predict shipment-related delivery risk.

### Verified Prediction

| Metric           | Result                    |
| ---------------- | ------------------------- |
| Risk Probability | **41.99%**                |
| Risk Level       | **MEDIUM**                |
| Model            | **Random Forest**         |
| Prediction       | **No Late Delivery Risk** |

The model evaluates shipment and order attributes submitted through the Logistics Risk interface.

---

## Risk Alerts

RiskIntel converts important risk signals into operational alerts.

Example signals:

```text
SUPPLIER RISK
41.30 / 100

DELIVERY PERFORMANCE
54.83% Late Delivery Rate

ACTION
Supplier monitoring recommended
```

This allows users to focus on the highest-priority operational conditions.

---

## Agent Activity

RiskIntel provides execution-level observability across the multi-agent pipeline.

The system records:

`Execution ID`
`Agent Name`
`Timestamp`
`Status`
`Message`
`Duration`

### Verified Execution

```text
Execution ID : 20260827_212041
Status       : COMPLETED
Duration     : 150.42 seconds
Total Logs   : 33
```

---

## RiskIntel AI

A conversational interface is integrated into the platform to provide quick access to current risk intelligence.

### Example Questions

```text
What is the highest risk?
Compare all risks
Why is supplier risk high?
What does Decision AI recommend?
```

### Example

**User**

> What is the highest risk?

**RiskIntel AI**

> Supplier is currently the highest-risk dimension at 41.3/100 (MEDIUM).

---

## Application Modules

```text
01  Dashboard
02  Supplier Risk
03  Inventory Risk
04  Demand Intelligence
05  Logistics Risk
06  External Risk
07  Decision AI
08  Risk Alerts
09  Agent Activity
10  RiskIntel AI
```

---

## Technology Stack

### AI and Data

![Python](https://img.shields.io/badge/Python-3776AB?style=flat-square\&logo=python\&logoColor=white)
![Pandas](https://img.shields.io/badge/Pandas-150458?style=flat-square\&logo=pandas\&logoColor=white)
![Scikit-learn](https://img.shields.io/badge/Scikit--learn-F7931E?style=flat-square\&logo=scikit-learn\&logoColor=white)
![Random Forest](https://img.shields.io/badge/Random%20Forest-16A34A?style=flat-square)

### Backend

![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=flat-square\&logo=fastapi\&logoColor=white)
![Joblib](https://img.shields.io/badge/Joblib-Model%20Persistence-6B7280?style=flat-square)

### Frontend

![React](https://img.shields.io/badge/React-61DAFB?style=flat-square\&logo=react\&logoColor=111827)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat-square\&logo=vite\&logoColor=white)
![Axios](https://img.shields.io/badge/Axios-5A29E4?style=flat-square\&logo=axios\&logoColor=white)

---

## Project Structure

```text
AI-Supply-Chain-Risk-Intelligence/
|
+-- agents/
|   +-- supplier_agent.py
|   +-- inventory_agent.py
|   +-- demand_agent.py
|   +-- external_risk_agent.py
|   +-- decision_agent.py
|
+-- backend/
|   +-- api.py
|   +-- data_preprocessing.py
|
+-- data/
|   +-- DataCoSupplyChainDataset.csv
|   +-- DescriptionDataCoSupplyChain.csv
|   +-- clean_supply_chain.csv
|
+-- models/
|   +-- logistics_risk_model.joblib
|   +-- train_logistics_model.py
|
+-- frontend/
|   +-- src/
|   |   +-- App.jsx
|   |   +-- App.css
|   |   +-- index.css
|   |   +-- main.jsx
|   +-- package.json
|   +-- vite.config.js
|
+-- .gitignore
+-- package.json
+-- package-lock.json
+-- README.md
```

---

## Run Locally

### Backend

From the project root:

```powershell
.\venv\Scripts\Activate.ps1
uvicorn backend.api:app --reload
```

Backend:

`http://127.0.0.1:8000`

### Frontend

Open a second terminal:

```powershell
cd frontend
npm install
npm run dev
```

Frontend:

`http://localhost:5173`

---

## API Endpoints

| Method | Endpoint             | Purpose                          |
| ------ | -------------------- | -------------------------------- |
| GET    | `/`                  | API health check                 |
| GET    | `/risk/latest`       | Latest risk results              |
| POST   | `/agents/run`        | Execute the multi-agent pipeline |
| GET    | `/agents/status`     | Current agent status             |
| GET    | `/agents/log`        | Agent execution logs             |
| GET    | `/supplier/risk`     | Supplier risk                    |
| GET    | `/inventory/risk`    | Inventory risk                   |
| GET    | `/demand/risk`       | Demand risk                      |
| GET    | `/external/risk`     | External risk                    |
| GET    | `/decision/risk`     | Decision AI                      |
| POST   | `/predict/logistics` | Logistics prediction             |

---

## Project Highlights

| Capability                         |   Status  |
| ---------------------------------- | :-------: |
| Multi-Agent Risk Analysis          | Completed |
| Supplier Risk Analysis             | Completed |
| Inventory Risk Analysis            | Completed |
| Demand Intelligence                | Completed |
| External Risk Analysis             | Completed |
| Random Forest Logistics Prediction | Completed |
| Decision AI                        | Completed |
| Risk Alerts                        | Completed |
| Agent Execution Monitoring         | Completed |
| RiskIntel AI Chatbot               | Completed |
| React Dashboard                    | Completed |
| FastAPI Backend                    | Completed |
| End-to-End Validation              | Completed |

---

## Key Contribution

The project combines:

```text
SPECIALIZED AGENTS
        +
MACHINE LEARNING
        +
DECISION AI
        +
RISK ALERTS
        +
EXECUTION MONITORING
        +
CONVERSATIONAL INTELLIGENCE
        =
SUPPLY CHAIN RISK INTELLIGENCE
```

The goal is not simply to predict risk, but to transform multiple risk signals into a clear and prioritized decision-support experience.

---

## Project Information

**Project Title:** AI Supply Chain Risk Analysis using Multi-Agent Systems

**Application:** RiskIntel - AI Supply Chain Risk Intelligence

**Organization:** GradTwin

**Program:** Machine Learning Internship

**Project Period:** June 2026 - August 2026

**Author:** Mirudhula K

---

<p align="center">
  <strong>From Risk Signals to Intelligent Supply Chain Decisions.</strong>
</p>
