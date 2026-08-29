\# AI Supply Chain Risk Analysis using Multi-Agent Systems



\## RiskIntel — AI Supply Chain Risk Intelligence



An AI-based multi-agent system for analyzing, monitoring, and prioritizing supply-chain risks using specialized risk agents, machine learning, Decision AI, risk alerts, execution monitoring, and a conversational chatbot.



\## Project Overview



The system analyzes multiple dimensions of supply-chain risk through specialized AI agents and combines their outputs into centralized, decision-oriented intelligence.



\### Multi-Agent Components



\* Supplier Risk Agent

\* Inventory Risk Agent

\* Demand Risk Agent

\* External Risk Agent

\* Logistics Risk Agent

\* Decision AI



\## Key Features



\* Overall supply-chain risk assessment

\* Supplier risk analysis

\* Inventory risk analysis

\* Demand intelligence

\* External disruption analysis

\* Logistics risk prediction using Random Forest

\* Decision AI recommendation

\* Risk alerts

\* Agent execution monitoring and logs

\* RiskIntel AI chatbot

\* Interactive React-based dashboard



\## System Workflow



```text

Supply Chain Dataset

&#x20;       ↓

Data Processing

&#x20;       ↓

Specialized Risk Agents

&#x20;       ↓

Logistics ML Prediction

&#x20;       ↓

Decision AI

&#x20;       ↓

Overall Risk + Recommendation + Alerts

&#x20;       ↓

RiskIntel Dashboard + Chatbot + Activity Monitoring

```



\## Technology Stack



| Component         | Technology      |

| ----------------- | --------------- |

| Frontend          | React.js, Vite  |

| Backend           | Python, FastAPI |

| Data Processing   | Pandas          |

| Machine Learning  | Scikit-learn    |

| ML Model          | Random Forest   |

| Model Storage     | Joblib          |

| API Communication | Axios           |

| Styling           | HTML, CSS       |



\## Verified Results



| Risk Dimension |       Score | Level  |

| -------------- | ----------: | ------ |

| Supplier       | 41.30 / 100 | MEDIUM |

| Inventory      | 20.30 / 100 | LOW    |

| Demand         | 22.11 / 100 | LOW    |

| External       | 33.72 / 100 | LOW    |

| Overall        | 29.36 / 100 | LOW    |



\*\*Highest-risk dimension:\*\* Supplier — 41.30/100



\### Supplier Indicators



\* Late delivery rate: \*\*54.83%\*\*

\* Disruption rate: \*\*9.73%\*\*



\### Logistics Model Test



\* Risk probability: \*\*41.99%\*\*

\* Risk level: \*\*MEDIUM\*\*

\* Model: \*\*Random Forest\*\*

\* Prediction: \*\*No Late Delivery Risk\*\*



\## Project Structure



```text

AI-Supply-Chain-Risk-Intelligence/

│

├── agents/

│   ├── supplier\_agent.py

│   ├── inventory\_agent.py

│   ├── demand\_agent.py

│   ├── external\_risk\_agent.py

│   └── decision\_agent.py

│

├── backend/

│   ├── api.py

│   └── data\_preprocessing.py

│

├── data/

│   ├── DataCoSupplyChainDataset.csv

│   ├── DescriptionDataCoSupplyChain.csv

│   └── clean\_supply\_chain.csv

│

├── models/

│   ├── logistics\_risk\_model.joblib

│   └── train\_logistics\_model.py

│

├── frontend/

│   ├── src/

│   │   ├── App.jsx

│   │   ├── App.css

│   │   ├── index.css

│   │   └── main.jsx

│   ├── package.json

│   └── vite.config.js

│

├── .gitignore

├── package.json

├── package-lock.json

└── README.md

```



\## Running the Project



\### Backend



Open PowerShell in the project root:



```powershell

.\\venv\\Scripts\\Activate.ps1

uvicorn backend.api:app --reload

```



Backend:



```text

http://127.0.0.1:8000

```



\### Frontend



Open a second terminal:



```powershell

cd frontend

npm install

npm run dev

```



Frontend:



```text

http://localhost:5173

```



\## API Endpoints



| Endpoint             | Method | Purpose                   |

| -------------------- | ------ | ------------------------- |

| `/`                  | GET    | API health check          |

| `/risk/latest`       | GET    | Latest risk results       |

| `/agents/run`        | POST   | Run complete AI pipeline  |

| `/agents/status`     | GET    | Agent execution status    |

| `/agents/log`        | GET    | Agent execution logs      |

| `/supplier/risk`     | GET    | Supplier risk analysis    |

| `/inventory/risk`    | GET    | Inventory risk analysis   |

| `/demand/risk`       | GET    | Demand risk analysis      |

| `/external/risk`     | GET    | External risk analysis    |

| `/decision/risk`     | GET    | Decision AI result        |

| `/predict/logistics` | POST   | Logistics risk prediction |



\## Dataset



The project uses a prepared supply-chain dataset:



```text

clean\_supply\_chain.csv

```



\*\*Records:\*\* 180,519



The dataset contains operational attributes related to orders, products, sales, delivery, shipment scheduling, categories, customer information, and order status.



\## Decision AI



Decision AI combines the available specialized risk outputs and identifies the highest-priority risk dimension.



For the validated dataset:



```text

Overall Risk       : 29.36 / 100

Overall Risk Level : LOW

Highest Risk       : Supplier

Highest Risk Score : 41.30 / 100

```



\### Recommendation



> Monitor high-risk suppliers and diversify supplier dependency to reduce delivery disruption.



\## RiskIntel AI Chatbot



The chatbot provides conversational access to the current risk intelligence generated by the system.



\### Example Queries



```text

What is the highest risk?

Compare all risks

Why is supplier risk high?

What does Decision AI recommend?

```



The chatbot uses the current available agent and Decision AI outputs to provide risk-related responses.



\## Agent Execution Monitoring



The system records:



\* Execution ID

\* Agent name

\* Timestamp

\* Execution status

\* Message

\* Duration



A verified execution completed successfully with the multi-agent pipeline.



\## Project Status



\*\*Core implementation completed and validated.\*\*



The current system includes:



\* Multi-agent supply-chain risk analysis

\* Random Forest logistics prediction

\* Decision AI

\* Risk alerts

\* Agent execution monitoring

\* React dashboard

\* RiskIntel AI chatbot

\* FastAPI backend APIs



\## Internship Project



Developed as part of the \*\*Machine Learning Internship Program at GradTwin\*\*.



\*\*Project Period:\*\* June 2026 – August 2026



\*\*Author:\*\* Mirudhula K



