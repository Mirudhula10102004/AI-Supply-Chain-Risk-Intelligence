RISKINTEL

AI Supply Chain Risk Analysis using Multi-Agent Systems

Six AI Specialists. One Supply Chain Decision.

RiskIntel is an AI-driven supply-chain risk intelligence platform that analyzes multiple operational risk dimensions, combines specialized agent outputs, and converts them into prioritized decision support.

The Idea

Supply-chain risk rarely comes from one place.

A supplier delay can create inventory pressure. Demand changes can increase operational stress. External disruptions can affect delivery performance. Logistics conditions can introduce shipment-level risk.

RiskIntel brings these signals together through a multi-agent architecture.

Supplier Risk       41.30 / 100   MEDIUM
Inventory Risk      20.30 / 100   LOW
Demand Risk         22.11 / 100   LOW
External Risk       33.72 / 100   LOW
                         |
                         v
                   DECISION AI
                         |
                         v
              Overall Risk 29.36
                         |
                         v
             PRIORITIZED ACTION

Meet the AI Team

Agent

Role

Supplier Risk Agent

Detects supplier delivery and disruption risk

Inventory Risk Agent

Identifies inventory and order-quantity pressure

Demand Risk Agent

Analyzes demand variation and high-demand patterns

External Risk Agent

Evaluates disruption and cancellation indicators

Logistics Risk Agent

Predicts shipment risk using Random Forest

Decision AI

Combines risk outputs and recommends the response

How RiskIntel Works

                    SUPPLY CHAIN DATA
                           |
                           v
                 DATA PROCESSING
                           |
        +------------------+------------------+
        |                  |                  |
        v                  v                  v
     SUPPLIER          INVENTORY            DEMAND
       AGENT             AGENT              AGENT
        |                  |                  |
        +------------------+------------------+
                           |
                +----------+----------+
                |                     |
                v                     v
            EXTERNAL              LOGISTICS
              AGENT                 AGENT
                |                     |
                |                RANDOM FOREST
                |                     |
                +----------+----------+
                           |
                           v
                      DECISION AI
                           |
             +-------------+-------------+
             |             |             |
             v             v             v
         OVERALL RISK   RISK ALERTS   RECOMMENDATION
                           |
                           v
                  RISKINTEL DASHBOARD
                      /                              /                           CHATBOT      ACTIVITY LOGS

Live Risk Snapshot

Validated using 180,519 supply-chain records.

Risk Area

Score

Status

Supplier

41.30 / 100

MEDIUM

Inventory

20.30 / 100

LOW

Demand

22.11 / 100

LOW

External

33.72 / 100

LOW

Overall

29.36 / 100

LOW

Current Priority

Supplier Risk — 41.30 / 100

Key supplier indicators:

Late delivery rate: 54.83%

Disruption rate: 9.73%

Decision AI

Decision AI acts as the final synthesis layer.

Overall Risk        : 29.36 / 100
Overall Risk Level  : LOW
Highest Risk        : Supplier
Highest Risk Score  : 41.30 / 100

Recommended Response

Monitor high-risk suppliers and diversify supplier dependency to reduce delivery disruption.

Logistics Intelligence

The Logistics Risk Agent uses a trained Random Forest model for shipment-level prediction.

Verified Test

Risk Probability : 41.99%
Risk Level       : MEDIUM
Prediction       : No Late Delivery Risk
Model            : Random Forest

The model evaluates shipment and order attributes provided through the Logistics interface.

Risk Alerts

RiskIntel converts important risk signals into operational alerts.

Example priority signals include:

Supplier risk requires attention
Supplier Risk: 41.30 / 100

Delivery performance requires monitoring
Late Delivery Rate: 54.83%

Agent Activity

RiskIntel provides execution-level visibility into the multi-agent pipeline.

Each execution records:

Execution ID

Agent

Timestamp

Status

Message

Duration

Verified Execution

Execution ID : 20260827_212041
Status       : completed
Duration     : 150.42 seconds
Total Logs   : 33

RiskIntel AI

The integrated chatbot provides conversational access to current supply-chain risk intelligence.

Try asking

What is the highest risk?
Compare all risks
Why is supplier risk high?
What does Decision AI recommend?

Example:

User:
What is the highest risk?

RiskIntel AI:
Supplier is currently the highest-risk dimension
at 41.3 / 100 (MEDIUM).

Product Architecture

+------------------------------------------------------+
|                    RISKINTEL                         |
|            Supply Chain Intelligence                |
+------------------------------------------------------+
                         |
                         v
+------------------------------------------------------+
|                  React Dashboard                     |
|  Risk Views | Alerts | Decision AI | Chatbot | Logs |
+------------------------------------------------------+
                         |
                      REST API
                         |
                         v
+------------------------------------------------------+
|                     FastAPI                          |
|              Backend Intelligence Layer              |
+------------------------------------------------------+
             |             |             |
             v             v             v
       Risk Agents     ML Model      Execution Logs
             |             |
             +-------> Decision AI
                         |
                         v
                 Actionable Insight

Technology Stack

Frontend

React.js | Vite | Axios | HTML | CSS

Backend

Python | FastAPI | Pandas | Joblib

Machine Learning

Scikit-learn | Random Forest

Data

Supply-chain CSV dataset | 180,519 records

Project Structure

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

Run Locally

Backend

From the project root:

.
env\Scripts\Activate.ps1
uvicorn backend.api:app --reload

Backend:

http://127.0.0.1:8000

Frontend

Open a second terminal:

cd frontend
npm install
npm run dev

Frontend:

http://localhost:5173

API

Method

Endpoint

Purpose

GET

/

API health check

GET

/risk/latest

Latest risk results

POST

/agents/run

Run complete multi-agent pipeline

GET

/agents/status

Current execution status

GET

/agents/log

Agent execution logs

GET

/supplier/risk

Supplier risk

GET

/inventory/risk

Inventory risk

GET

/demand/risk

Demand risk

GET

/external/risk

External risk

GET

/decision/risk

Decision AI

POST

/predict/logistics

Logistics prediction

Why Multi-Agent AI?

A single model cannot represent every supply-chain risk equally well.

RiskIntel separates the problem into specialized analytical responsibilities and then uses Decision AI to combine the resulting intelligence.

This provides:

Specialized Analysis -> Risk Synthesis -> Prioritization -> Action

Project Status

Core implementation completed and validated.

Multi-agent risk analysis

Supplier risk

Inventory risk

Demand intelligence

External risk

Logistics Random Forest prediction

Decision AI

Risk alerts

Agent execution monitoring

RiskIntel AI chatbot

React dashboard

FastAPI backend

End-to-end validation

Internship Project

Project: AI Supply Chain Risk Analysis using Multi-Agent Systems

Platform: RiskIntel - AI Supply Chain Risk Intelligence

Organization: GradTwin

Program: Machine Learning Internship

Project Period: June 2026 - August 2026

Author: Mirudhula K

Turning supply-chain data into actionable AI intelligence.