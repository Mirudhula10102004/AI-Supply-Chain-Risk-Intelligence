import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import "./App.css";

const API = "http://127.0.0.1:8000";

/* ============================================================
   NAVIGATION
============================================================ */

const NAVIGATION = [
  { id: "dashboard", label: "Dashboard", icon: "⌂" },
  { id: "supplier", label: "Supplier", icon: "◎" },
  { id: "inventory", label: "Inventory", icon: "▱" },
  { id: "demand", label: "Demand", icon: "↗" },
  { id: "logistics", label: "Logistics", icon: "⇢" },
  { id: "external", label: "External", icon: "◈" },
  { id: "decision", label: "Decision AI", icon: "✦" },
  { id: "alerts", label: "Alerts", icon: "!" },
  { id: "activity", label: "Activity", icon: "◷" },
];

/* ============================================================
   LOGISTICS DEFAULT FORM
============================================================ */

const DEFAULT_FORM = {
  Type: "DEBIT",
  "Days for shipment (scheduled)": 4,
  "Benefit per order": 20,
  "Sales per customer": 150,
  "Category Name": "Camping & Hiking",
  "Customer Segment": "Consumer",
  Market: "USCA",
  "Order Country": "Estados Unidos",
  "Order Region": "East of USA",
  "Order State": "California",
  "Order City": "Los Angeles",
  "Department Name": "Sporting Goods",
  "Order Item Quantity": 1,
  "Order Item Product Price": 100,
  "Order Item Discount": 10,
  "Order Item Discount Rate": 0.1,
  "Order Item Profit Ratio": 0.2,
  Sales: 100,
  "Order Item Total": 90,
  "Product Name": "Test Product",
  "Product Price": 100,
  "Product Status": 0,
  "Shipping Mode": "Standard Class",
  Order_Year: 2017,
  Order_Month: 8,
  Order_Day: 20,
  Order_DayOfWeek: 6,
};

const NUMERIC_FIELDS = [
  "Days for shipment (scheduled)",
  "Benefit per order",
  "Sales per customer",
  "Order Item Quantity",
  "Order Item Product Price",
  "Order Item Discount",
  "Order Item Discount Rate",
  "Order Item Profit Ratio",
  "Sales",
  "Order Item Total",
  "Product Price",
  "Product Status",
  "Order_Year",
  "Order_Month",
  "Order_Day",
  "Order_DayOfWeek",
];

/* ============================================================
   HELPERS
============================================================ */

const safeNumber = (value) => {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
};

const formatNumber = (value, decimals = 0) => {
  return safeNumber(value).toLocaleString(undefined, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
};

const riskLevelFromScore = (score) => {
  const value = safeNumber(score);

  if (value >= 70) return "HIGH";
  if (value >= 40) return "MEDIUM";
  return "LOW";
};

const riskClass = (level) => {
  const value = String(level || "").toUpperCase();

  if (value === "CRITICAL") return "critical";
  if (value === "HIGH") return "high";
  if (value === "MEDIUM") return "medium";

  return "low";
};

const statusClass = (status) => {
  const value = String(status || "").toLowerCase();

  if (
    value.includes("fail") ||
    value.includes("error") ||
    value.includes("critical")
  ) {
    return "danger";
  }

  if (
    value.includes("running") ||
    value.includes("process")
  ) {
    return "warning";
  }

  return "success";
};

/* ============================================================
   APP
============================================================ */

function App() {
  const [activePage, setActivePage] = useState("dashboard");

  /* ==========================================================
     AI DATA
  ========================================================== */

  const [supplier, setSupplier] = useState(null);
  const [inventory, setInventory] = useState(null);
  const [demand, setDemand] = useState(null);
  const [external, setExternal] = useState(null);
  const [decision, setDecision] = useState(null);

  const [loadingAgents, setLoadingAgents] = useState(true);
  const [agentError, setAgentError] = useState("");

  /* ==========================================================
     SYSTEM
  ========================================================== */

  const [datasetInfo, setDatasetInfo] = useState(null);
  const [agentStatus, setAgentStatus] = useState(null);
  const [executionLogs, setExecutionLogs] = useState([]);

  const [runningAgents, setRunningAgents] = useState(false);
  const [pipelineMessage, setPipelineMessage] = useState("");
  const [pipelineError, setPipelineError] = useState("");

  /* ==========================================================
     LOGISTICS
  ========================================================== */

  const [form, setForm] = useState(DEFAULT_FORM);
  const [prediction, setPrediction] = useState(null);
  const [logisticsLoading, setLogisticsLoading] = useState(false);
  const [logisticsError, setLogisticsError] = useState("");

  /* ==========================================================
     CHATBOT
  ========================================================== */

  const [chatOpen, setChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);

  const [chatMessages, setChatMessages] = useState([
    {
      role: "assistant",
      message:
        "Hello! I'm RiskIntel AI. I can explain your current supply-chain risk using the live outputs from the Supplier, Inventory, Demand, External and Decision AI agents.",
    },
  ]);

  /* ==========================================================
     DATASET STATUS
  ========================================================== */

  const loadDatasetStatus = async () => {
    try {
      const response = await axios.get(`${API}/dataset/status`);
      setDatasetInfo(response.data);
    } catch (error) {
      console.error("Dataset status:", error);
    }
  };

  /* ==========================================================
     AGENT STATUS
  ========================================================== */

  const loadAgentStatus = async () => {
    try {
      const response = await axios.get(`${API}/agents/status`);
      setAgentStatus(response.data);
    } catch (error) {
      console.error("Agent status:", error);
    }
  };

  /* ==========================================================
     EXECUTION LOGS
  ========================================================== */

  const loadExecutionLogs = async () => {
    try {
      const response = await axios.get(`${API}/agents/log`);
      setExecutionLogs(response.data.logs || []);
    } catch (error) {
      console.error("Execution logs:", error);
    }
  };

  /* ==========================================================
     LOAD ALL AGENTS
  ========================================================== */

  const loadAgentData = async () => {
    setLoadingAgents(true);
    setAgentError("");

    try {
      const [
        supplierResponse,
        inventoryResponse,
        demandResponse,
        externalResponse,
        decisionResponse,
      ] = await Promise.all([
        axios.get(`${API}/supplier/risk`),
        axios.get(`${API}/inventory/risk`),
        axios.get(`${API}/demand/risk`),
        axios.get(`${API}/external/risk`),
        axios.get(`${API}/decision/risk`),
      ]);

      setSupplier(supplierResponse.data);
      setInventory(inventoryResponse.data);
      setDemand(demandResponse.data);
      setExternal(externalResponse.data);
      setDecision(decisionResponse.data);
    } catch (error) {
      console.error("Agent API error:", error);

      setAgentError(
        "Unable to load AI intelligence. Please make sure the FastAPI backend is running."
      );
    } finally {
      setLoadingAgents(false);
    }
  };

  /* ==========================================================
     INITIAL LOAD
  ========================================================== */

  useEffect(() => {
    loadAgentData();
    loadDatasetStatus();
    loadAgentStatus();
    loadExecutionLogs();
  }, []);

  /* ==========================================================
     AUTO REFRESH
  ========================================================== */

  useEffect(() => {
    const interval = setInterval(() => {
      loadDatasetStatus();
      loadAgentStatus();
      loadExecutionLogs();
      loadAgentData();
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  /* ==========================================================
     RUN AI PIPELINE
  ========================================================== */

  const runAgentPipeline = async () => {
    if (runningAgents) return;

    setRunningAgents(true);
    setPipelineMessage("");
    setPipelineError("");

    try {
      const response = await axios.post(`${API}/agents/run`);

      await Promise.all([
        loadAgentData(),
        loadAgentStatus(),
        loadDatasetStatus(),
        loadExecutionLogs(),
      ]);

      setPipelineMessage(
        response.data?.execution_id
          ? `Analysis completed • ${response.data.execution_id}`
          : "AI analysis completed successfully."
      );
    } catch (error) {
      console.error("Pipeline error:", error);

      const detail = error.response?.data?.detail;

      setPipelineError(
        typeof detail === "string"
          ? detail
          : "Unable to execute the AI risk pipeline."
      );

      await Promise.all([
        loadAgentStatus(),
        loadExecutionLogs(),
      ]);
    } finally {
      setRunningAgents(false);
    }
  };

  /* ==========================================================
     LOGISTICS FORM
  ========================================================== */

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: NUMERIC_FIELDS.includes(name)
        ? Number(value)
        : value,
    }));
  };

  /* ==========================================================
     LOGISTICS PREDICTION
  ========================================================== */

  const predictLogisticsRisk = async () => {
    setLogisticsLoading(true);
    setLogisticsError("");
    setPrediction(null);

    try {
      const response = await axios.post(
        `${API}/predict/logistics`,
        form
      );

      setPrediction(response.data);
    } catch (error) {
      console.error("Logistics prediction:", error);

      setLogisticsError(
        "Unable to connect to Logistics AI. Please check the FastAPI backend."
      );
    } finally {
      setLogisticsLoading(false);
    }
  };

  /* ==========================================================
     OVERALL RISK
  ========================================================== */

  const overallRisk = useMemo(() => {
    if (decision?.overall_risk !== undefined) {
      return safeNumber(decision.overall_risk);
    }

    const scores = [
      supplier?.risk_score,
      inventory?.risk_score,
      demand?.risk_score,
      external?.risk_score,
    ]
      .filter((value) => value !== undefined)
      .map(Number);

    if (!scores.length) return 0;

    return (
      scores.reduce((sum, value) => sum + value, 0) /
      scores.length
    );
  }, [
    decision,
    supplier,
    inventory,
    demand,
    external,
  ]);

  const overallRiskLevel =
    decision?.overall_risk_level ||
    riskLevelFromScore(overallRisk);

  const recordCount = safeNumber(
    datasetInfo?.clean_records ??
      datasetInfo?.total_records ??
      180519
  );

  /* ==========================================================
     RISK ALERTS
  ========================================================== */

  const riskAlerts = useMemo(() => {
    const alerts = [];

    const supplierScore = safeNumber(
      supplier?.risk_score
    );
    const inventoryScore = safeNumber(
      inventory?.risk_score
    );
    const demandScore = safeNumber(
      demand?.risk_score
    );
    const externalScore = safeNumber(
      external?.risk_score
    );

    if (supplierScore >= 40) {
      alerts.push({
        type: "critical",
        icon: "!",
        title: "Supplier risk requires attention",
        message: `Supplier risk is ${supplierScore.toFixed(
          1
        )}/100.`,
        detail:
          "Monitor high-risk suppliers and diversify supplier dependency.",
      });
    }

    if (
      safeNumber(supplier?.late_delivery_rate) >= 50
    ) {
      alerts.push({
        type: "warning",
        icon: "!",
        title: "Delivery disruption detected",
        message: `Late delivery rate is ${safeNumber(
          supplier?.late_delivery_rate
        ).toFixed(2)}%.`,
        detail:
          "Supplier delivery performance should be monitored closely.",
      });
    }

    if (inventoryScore >= 40) {
      alerts.push({
        type: "warning",
        icon: "I",
        title: "Inventory pressure detected",
        message: `Inventory risk is ${inventoryScore.toFixed(
          1
        )}/100.`,
        detail:
          "Review high-quantity categories and inventory allocation.",
      });
    }

    if (demandScore >= 40) {
      alerts.push({
        type: "warning",
        icon: "D",
        title: "Demand variation detected",
        message: `Demand risk is ${demandScore.toFixed(
          1
        )}/100.`,
        detail:
          "Monitor high-demand categories and prepare inventory.",
      });
    }

    if (externalScore >= 40) {
      alerts.push({
        type: "warning",
        icon: "E",
        title: "External disruption exposure",
        message: `External risk is ${externalScore.toFixed(
          1
        )}/100.`,
        detail:
          "Monitor cancellation and external disruption patterns.",
      });
    }

    if (!alerts.length) {
      alerts.push({
        type: "info",
        icon: "✓",
        title: "Supply chain dimensions are stable",
        message:
          "No significant risk signals currently require attention.",
        detail:
          "Continue monitoring all specialized AI dimensions.",
      });
    }

    return alerts;
  }, [
    supplier,
    inventory,
    demand,
    external,
  ]);

  /* ==========================================================
     NAVIGATION
  ========================================================== */

  const navigate = (page) => {
    setActivePage(page);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  /* ==========================================================
     CHATBOT — LIVE MULTI-AGENT KNOWLEDGE
  ========================================================== */

  const generateChatResponse = (question) => {
    const q = question.toLowerCase().trim();

    const supplierScore = safeNumber(
      supplier?.risk_score
    );
    const inventoryScore = safeNumber(
      inventory?.risk_score
    );
    const demandScore = safeNumber(
      demand?.risk_score
    );
    const externalScore = safeNumber(
      external?.risk_score
    );

    const agentData = [
      {
        name: "Supplier",
        score: supplierScore,
        level:
          supplier?.risk_level ||
          riskLevelFromScore(supplierScore),
      },
      {
        name: "Inventory",
        score: inventoryScore,
        level:
          inventory?.risk_level ||
          riskLevelFromScore(inventoryScore),
      },
      {
        name: "Demand",
        score: demandScore,
        level:
          demand?.risk_level ||
          riskLevelFromScore(demandScore),
      },
      {
        name: "External",
        score: externalScore,
        level:
          external?.risk_level ||
          riskLevelFromScore(externalScore),
      },
    ];

    const sortedAgents = [...agentData].sort(
      (a, b) => b.score - a.score
    );

    const highest = sortedAgents[0];

    /* --------------------------------------------------------
       GREETING
    -------------------------------------------------------- */

    if (
      q === "hi" ||
      q === "hello" ||
      q === "hey" ||
      q.includes("good morning") ||
      q.includes("good evening")
    ) {
      return "Hello! I have access to the current RiskIntel AI outputs. Ask me about the highest risk, supplier performance, inventory, demand, external disruption, logistics, alerts, or Decision AI.";
    }

    /* --------------------------------------------------------
       HIGHEST RISK
    -------------------------------------------------------- */

    if (
      q.includes("highest risk") ||
      q.includes("highest-risk") ||
      q.includes("biggest risk") ||
      q.includes("top risk") ||
      q.includes("main risk")
    ) {
      return `${highest.name} is currently the highest-risk dimension at ${highest.score.toFixed(
        1
      )}/100 (${highest.level}).`;
    }

    /* --------------------------------------------------------
       OVERALL RISK
    -------------------------------------------------------- */

    if (
      q.includes("overall risk") ||
      q.includes("overall score") ||
      q.includes("overall")
    ) {
      return `The current overall supply-chain risk is ${overallRisk.toFixed(
        2
      )}/100, classified as ${overallRiskLevel}. Decision AI calculates this from the specialized risk dimensions.`;
    }

    /* --------------------------------------------------------
       COMPARE ALL RISKS
    -------------------------------------------------------- */

    if (
      q.includes("compare") ||
      q.includes("all risks") ||
      q.includes("risk scores") ||
      q.includes("risk dimensions") ||
      q.includes("summary")
    ) {
      return `Current risk profile — Supplier: ${supplierScore.toFixed(
        1
      )}/100, Inventory: ${inventoryScore.toFixed(
        1
      )}/100, Demand: ${demandScore.toFixed(
        1
      )}/100, External: ${externalScore.toFixed(
        1
      )}/100. Overall risk is ${overallRisk.toFixed(
        2
      )}/100. Supplier is the highest-risk dimension.`;
    }

    /* --------------------------------------------------------
       SUPPLIER WHY
    -------------------------------------------------------- */

    if (
      q.includes("why") &&
      q.includes("supplier")
    ) {
      return `Supplier risk is ${supplierScore.toFixed(
        1
      )}/100 (${supplier?.risk_level || riskLevelFromScore(supplierScore)}). The Supplier Risk Agent evaluates delivery and disruption indicators. The current late-delivery rate is ${safeNumber(
        supplier?.late_delivery_rate
      ).toFixed(
        2
      )}% and disruption rate is ${safeNumber(
        supplier?.disruption_rate
      ).toFixed(
        2
      )}%.`;
    }

    /* --------------------------------------------------------
       SUPPLIER
    -------------------------------------------------------- */

    if (
      q.includes("supplier") ||
      q.includes("vendor")
    ) {
      if (
        q.includes("category") ||
        q.includes("categories") ||
        q.includes("product")
      ) {
        const categories =
          supplier?.high_risk_categories || [];

        if (!categories.length) {
          return "The Supplier Risk Agent has not returned high-risk category information.";
        }

        const top = categories
          .slice(0, 3)
          .map(
            (item) =>
              `${item.category} (${item.late_delivery_rate}%)`
          )
          .join(", ");

        return `The highest supplier-risk categories currently include ${top}. These categories show elevated late-delivery rates.`;
      }

      return `Supplier risk is ${supplierScore.toFixed(
        1
      )}/100. Late delivery is ${safeNumber(
        supplier?.late_delivery_rate
      ).toFixed(
        2
      )}%, while disruption is ${safeNumber(
        supplier?.disruption_rate
      ).toFixed(
        2
      )}%.`;
    }

    /* --------------------------------------------------------
       INVENTORY
    -------------------------------------------------------- */

    if (
      q.includes("inventory") ||
      q.includes("stock")
    ) {
      if (
        q.includes("category") ||
        q.includes("categories")
      ) {
        const categories =
          inventory?.high_risk_categories || [];

        if (!categories.length) {
          return "No high-risk inventory categories were returned by the Inventory Agent.";
        }

        const top = categories
          .slice(0, 3)
          .map(
            (item) =>
              `${item.category} (avg qty ${item.average_quantity})`
          )
          .join(", ");

        return `Inventory categories with the highest quantity pressure include ${top}.`;
      }

      return `Inventory risk is ${inventoryScore.toFixed(
        1
      )}/100 (${inventory?.risk_level || riskLevelFromScore(inventoryScore)}). Average order quantity is ${safeNumber(
        inventory?.average_order_quantity
      ).toFixed(
        2
      )}, with a high-quantity rate of ${safeNumber(
        inventory?.high_quantity_rate
      ).toFixed(2)}%.`;
    }

    /* --------------------------------------------------------
       DEMAND
    --------------------------------------------------------- */

    if (
      q.includes("demand") ||
      q.includes("sales")
    ) {
      return `Demand risk is ${demandScore.toFixed(
        2
      )}/100 (${demand?.risk_level || riskLevelFromScore(demandScore)}). Average daily sales are ${safeNumber(
        demand?.average_daily_sales
      ).toFixed(
        2
      )}, demand variation is ${safeNumber(
        demand?.demand_variation
      ).toFixed(
        2
      )}%, and the high-demand order rate is ${safeNumber(
        demand?.high_demand_rate
      ).toFixed(2)}%.`;
    }

    /* --------------------------------------------------------
       EXTERNAL
    --------------------------------------------------------- */

    if (
      q.includes("external") ||
      q.includes("cancellation")
    ) {
      return `External risk is ${externalScore.toFixed(
        2
      )}/100 (${external?.risk_level || riskLevelFromScore(externalScore)}). The cancellation rate is ${safeNumber(
        external?.cancellation_rate
      ).toFixed(
        2
      )}% and the external late-delivery rate is ${safeNumber(
        external?.late_delivery_rate
      ).toFixed(2)}%.`;
    }

    /* --------------------------------------------------------
       LOGISTICS
    --------------------------------------------------------- */

    if (
      q.includes("logistics") ||
      q.includes("shipment") ||
      q.includes("shipping")
    ) {
      if (prediction) {
        return `The latest Logistics AI prediction is ${prediction.risk_percentage}% risk, classified as ${prediction.risk_level}. The Random Forest model predicts ${
          prediction.prediction === 1
            ? "late-delivery risk"
            : "no late-delivery risk"
        }.`;
      }

      return "The Logistics Risk Agent uses the trained Random Forest model to estimate shipment delay risk. Open the Logistics page and run a prediction.";
    }

    /* --------------------------------------------------------
       ALERTS
    --------------------------------------------------------- */

    if (
      q.includes("alert") ||
      q.includes("alerts") ||
      q.includes("warning")
    ) {
      const priorityAlerts =
        riskAlerts.filter(
          (alert) =>
            alert.type === "critical" ||
            alert.type === "warning"
        );

      if (!priorityAlerts.length) {
        return "There are currently no critical or warning alerts.";
      }

      return `There are ${priorityAlerts.length} active priority alert${
        priorityAlerts.length > 1 ? "s" : ""
      }. The main alert is: ${priorityAlerts[0].title}.`;
    }

    /* --------------------------------------------------------
       DECISION AI
    --------------------------------------------------------- */

    if (
      q.includes("decision") ||
      q.includes("recommendation") ||
      q.includes("recommended") ||
      q.includes("what should") ||
      q.includes("action")
    ) {
      if (!decision) {
        return "Decision AI data is not available yet. Run the AI analysis first.";
      }

      return `Decision AI identifies ${decision.highest_risk_dimension} as the highest-risk dimension at ${safeNumber(
        decision.highest_risk_score
      ).toFixed(
        1
      )}/100. Recommended response: ${decision.recommendation}`;
    }

    /* --------------------------------------------------------
       AGENTS
    --------------------------------------------------------- */

    if (
      q.includes("agents") ||
      q.includes("multi-agent") ||
      q.includes("multi agent")
    ) {
      return "RiskIntel currently uses six components: Supplier Risk Agent, Inventory Risk Agent, Demand Risk Agent, Logistics Risk Agent, External Risk Agent, and Decision AI.";
    }

    /* --------------------------------------------------------
       DATASET
    --------------------------------------------------------- */

    if (
      q.includes("dataset") ||
      q.includes("records")
    ) {
      return `The active dataset currently contains ${formatNumber(
        recordCount
      )} records.`;
    }

    /* --------------------------------------------------------
       HIGHEST CATEGORY
    --------------------------------------------------------- */

    if (
      q.includes("highest late delivery") ||
      q.includes("worst category") ||
      q.includes("highest category")
    ) {
      const categories =
        supplier?.high_risk_categories || [];

      if (!categories.length) {
        return "No supplier category-level data is currently available.";
      }

      const highestCategory = [
        ...categories,
      ].sort(
        (a, b) =>
          safeNumber(
            b.late_delivery_rate
          ) -
          safeNumber(
            a.late_delivery_rate
          )
      )[0];

      return `${highestCategory.category} currently has the highest reported supplier late-delivery rate at ${safeNumber(
        highestCategory.late_delivery_rate
      ).toFixed(2)}%.`;
    }

    /* --------------------------------------------------------
       FALLBACK
    --------------------------------------------------------- */

    return "I can analyze your live RiskIntel outputs. Try asking: “What is the highest risk?”, “Why is supplier risk high?”, “Compare all risks”, “What is the cancellation rate?”, “What does Decision AI recommend?”, or “Show me the highest late-delivery category.”";
  };

  /* ==========================================================
     SEND CHAT
  ========================================================== */

  const sendChatMessage = async (
    customMessage = null
  ) => {
    const message = String(
      customMessage ?? chatInput
    ).trim();

    if (!message || chatLoading) {
      return;
    }

    setChatMessages((previous) => [
      ...previous,
      {
        role: "user",
        message,
      },
    ]);

    setChatInput("");
    setChatLoading(true);

    await new Promise((resolve) =>
      setTimeout(resolve, 350)
    );

    const answer =
      generateChatResponse(message);

    setChatMessages((previous) => [
      ...previous,
      {
        role: "assistant",
        message: answer,
      },
    ]);

    setChatLoading(false);
  };

  /* ==========================================================
     CHAT KEYBOARD
  ========================================================== */

  const handleChatKeyDown = (event) => {
    if (
      event.key === "Enter" &&
      !event.shiftKey
    ) {
      event.preventDefault();
      sendChatMessage();
    }
  };

  /* ==========================================================
     CHATBOT UI
  ========================================================== */

  const renderChatbot = () => {
    return (
      <div className="chatbot-wrapper">
        {chatOpen && (
          <div className="chatbot-window">
            <div className="chatbot-header">
              <div className="chatbot-brand">
                <div className="chatbot-icon">
                  ✦
                </div>

                <div>
                  <strong>RiskIntel AI</strong>

                  <span>
                    Multi-Agent Intelligence
                  </span>
                </div>
              </div>

              <button
                className="chatbot-close"
                onClick={() =>
                  setChatOpen(false)
                }
                aria-label="Close chatbot"
              >
                ×
              </button>
            </div>

            <div className="chatbot-messages">
              {chatMessages.map(
                (chat, index) => (
                  <div
                    className={`chat-message ${
                      chat.role === "user"
                        ? "user-message"
                        : "ai-message"
                    }`}
                    key={`${chat.role}-${index}`}
                  >
                    {chat.role ===
                      "assistant" && (
                      <div className="message-avatar">
                        AI
                      </div>
                    )}

                    <div className="message-bubble">
                      {chat.message}
                    </div>
                  </div>
                )
              )}

              {chatLoading && (
                <div className="chat-message ai-message">
                  <div className="message-avatar">
                    AI
                  </div>

                  <div className="message-bubble">
                    <div className="typing">
                      <span></span>
                      <span></span>
                      <span></span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="chatbot-suggestions">
              <button
                onClick={() =>
                  sendChatMessage(
                    "What is the highest risk?"
                  )
                }
              >
                Highest risk
              </button>

              <button
                onClick={() =>
                  sendChatMessage(
                    "Compare all risks"
                  )
                }
              >
                Compare risks
              </button>

              <button
                onClick={() =>
                  sendChatMessage(
                    "Why is supplier risk high?"
                  )
                }
              >
                Supplier risk
              </button>

              <button
                onClick={() =>
                  sendChatMessage(
                    "What does Decision AI recommend?"
                  )
                }
              >
                Decision AI
              </button>
            </div>

            <div className="chatbot-input">
              <textarea
                value={chatInput}
                onChange={(event) =>
                  setChatInput(
                    event.target.value
                  )
                }
                onKeyDown={handleChatKeyDown}
                placeholder="Ask about your supply chain..."
                rows={1}
                disabled={chatLoading}
              />

              <button
                onClick={() =>
                  sendChatMessage()
                }
                disabled={
                  chatLoading ||
                  !chatInput.trim()
                }
                aria-label="Send message"
              >
                ↑
              </button>
            </div>
          </div>
        )}

        <button
          className={`chatbot-launcher ${
            chatOpen ? "open" : ""
          }`}
          onClick={() =>
            setChatOpen(
              (previous) => !previous
            )
          }
          aria-label="Open RiskIntel AI"
        >
          {chatOpen ? "×" : "✦"}

          {!chatOpen && (
            <span className="chatbot-notification">
              AI
            </span>
          )}
        </button>
      </div>
    );
  };

  /* ==========================================================
     RISK BADGE
  ========================================================== */

  const RiskBadge = ({ level }) => (
    <span
      className={`risk-badge ${riskClass(level)}`}
    >
      <span className="risk-dot"></span>
      {level || "LOW"}
    </span>
  );

  /* ==========================================================
     RISK CARD
  ========================================================== */

  const RiskCard = ({
    title,
    score,
    level,
    icon,
    description,
    large = false,
  }) => {
    const numericScore = safeNumber(score);

    const actualLevel =
      level ||
      riskLevelFromScore(numericScore);

    return (
      <div
        className={`risk-card ${
          large ? "risk-card-large" : ""
        }`}
      >
        <div className="risk-card-header">
          <div className="risk-card-title">
            <span className="risk-card-icon">
              {icon}
            </span>

            <div>
              <span>{title}</span>

              <small>
                {description ||
                  "AI assessment"}
              </small>
            </div>
          </div>

          <RiskBadge
            level={actualLevel}
          />
        </div>

        <div className="risk-card-score">
          {numericScore.toFixed(1)}
          <small>/100</small>
        </div>

        <div className="risk-progress">
          <span
            className={riskClass(
              actualLevel
            )}
            style={{
              width: `${Math.min(
                numericScore,
                100
              )}%`,
            }}
          ></span>
        </div>
      </div>
    );
  };

  /* ==========================================================
     PANEL
  ========================================================== */

  const Panel = ({
    title,
    description,
    children,
    action,
    className = "",
  }) => (
    <section
      className={`panel ${className}`}
    >
      <div className="panel-header">
        <div>
          <h2>{title}</h2>

          {description && (
            <p>{description}</p>
          )}
        </div>

        <div className="panel-actions">
          {action}
        </div>
      </div>

      {children}
    </section>
  );

  /* ==========================================================
     EMPTY STATE
  ========================================================== */

  const EmptyState = ({
    title = "No data available",
    description = "Run the AI pipeline to generate results.",
  }) => (
    <div className="empty-state">
      <div className="empty-state-icon">
        ◌
      </div>

      <h3>{title}</h3>

      <p>{description}</p>
    </div>
  );

  /* ==========================================================
     NAVBAR
  ========================================================== */

  const renderNavbar = () => (
    <nav className="top-navbar">
      <div className="nav-inner">
        <button
          className="brand"
          onClick={() =>
            navigate("dashboard")
          }
          aria-label="Go to dashboard"
        >
          <div className="brand-symbol">
            <span>R</span>
          </div>

          <div className="brand-text">
            <strong>RiskIntel</strong>
            <span>
              SUPPLY CHAIN AI
            </span>
          </div>
        </button>

        <div className="nav-links">
          {NAVIGATION.map((item) => (
            <button
              key={item.id}
              className={`nav-link ${
                activePage === item.id
                  ? "active"
                  : ""
              }`}
              onClick={() =>
                navigate(item.id)
              }
            >
              <span className="nav-link-icon">
                {item.icon}
              </span>

              <span>{item.label}</span>

              {item.id === "alerts" &&
                riskAlerts.length > 0 && (
                  <em>
                    {riskAlerts.length}
                  </em>
                )}
            </button>
          ))}
        </div>

        <div className="nav-status">
          <span className="status-live-dot"></span>

          <div>
            <strong>
              {agentStatus?.agent_status ===
              "running"
                ? "ANALYSING"
                : "ONLINE"}
            </strong>

            <small>AI SYSTEM</small>
          </div>
        </div>
      </div>
    </nav>
  );

  /* ==========================================================
     PAGE HEADINGS
  ========================================================== */

  const pageTitles = {
    dashboard: [
      "CONTROL CENTER",
      "Supply Chain Risk Intelligence",
      "A unified AI command center for monitoring supply chain risk.",
    ],
    supplier: [
      "AI INTELLIGENCE",
      "Supplier Risk",
      "Analyze supplier delivery performance and disruption exposure.",
    ],
    inventory: [
      "AI INTELLIGENCE",
      "Inventory Risk",
      "Monitor stock pressure and quantity patterns.",
    ],
    demand: [
      "AI INTELLIGENCE",
      "Demand Intelligence",
      "Identify demand variation and high-demand patterns.",
    ],
    logistics: [
      "AI INTELLIGENCE",
      "Logistics Risk",
      "Predict potential shipment delay risk using machine learning.",
    ],
    external: [
      "AI INTELLIGENCE",
      "External Risk",
      "Monitor external disruption and cancellation patterns.",
    ],
    decision: [
      "DECISION CENTER",
      "Decision AI",
      "Transform multiple risk signals into one prioritized response.",
    ],
    alerts: [
      "MONITORING",
      "Risk Alerts",
      "Operational signals requiring attention.",
    ],
    activity: [
      "SYSTEM",
      "Agent Activity",
      "Execution history across the multi-agent system.",
    ],
  };

  const renderPageHeader = () => {
    const info =
      pageTitles[activePage] ||
      pageTitles.dashboard;

    return (
      <header className="page-heading">
        <div className="page-heading-main">
          <span className="eyebrow">
            {info[0]}
          </span>

          <h1>{info[1]}</h1>

          <p>{info[2]}</p>
        </div>

        <div className="page-heading-meta">
          <div className="meta-box">
            <span>ACTIVE RECORDS</span>

            <strong>
              {formatNumber(recordCount)}
            </strong>
          </div>

          <div className="meta-box">
            <span>SYSTEM STATUS</span>

            <strong className="online-text">
              <span></span>

              {agentStatus?.agent_status ===
              "running"
                ? "RUNNING"
                : "OPERATIONAL"}
            </strong>
          </div>
        </div>
      </header>
    );
  };

  /* ==========================================================
     DASHBOARD
  ========================================================== */

  const renderDashboard = () => {
    const dimensions = [
      {
        title: "Supplier",
        score: supplier?.risk_score,
        level: supplier?.risk_level,
        icon: "◎",
        description:
          "Delivery & disruption",
      },
      {
        title: "Inventory",
        score: inventory?.risk_score,
        level: inventory?.risk_level,
        icon: "▱",
        description:
          "Stock pressure",
      },
      {
        title: "Demand",
        score: demand?.risk_score,
        level: demand?.risk_level,
        icon: "↗",
        description:
          "Demand variation",
      },
      {
        title: "External",
        score: external?.risk_score,
        level: external?.risk_level,
        icon: "◈",
        description:
          "External disruption",
      },
    ];

    return (
      <>
        <section className="command-strip">
          <div className="command-content">
            <div className="command-icon">
              ✦
            </div>

            <div>
              <span>
                MULTI-AGENT INTELLIGENCE
              </span>

              <strong>
                {runningAgents
                  ? "AI agents are analysing the supply chain..."
                  : "Your supply chain intelligence system is ready."}
              </strong>
            </div>
          </div>

          <button
            className="primary-button"
            onClick={runAgentPipeline}
            disabled={runningAgents}
          >
            {runningAgents
              ? "ANALYSING..."
              : "RUN AI ANALYSIS"}

            <span>→</span>
          </button>
        </section>

        {pipelineMessage && (
          <div className="message success-message">
            <span>✓</span>
            {pipelineMessage}
          </div>
        )}

        {pipelineError && (
          <div className="message error-message">
            <span>!</span>
            {pipelineError}
          </div>
        )}

        {agentError && (
          <div className="message error-message">
            <span>!</span>
            {agentError}
          </div>
        )}

        {loadingAgents ? (
          <Panel
            title="Connecting to AI intelligence"
            description="Loading specialized risk agents."
          >
            <div className="loading-state">
              <div className="loader"></div>

              <strong>
                Initializing intelligence layer
              </strong>

              <p>
                Supplier, Inventory,
                Demand, External and
                Decision AI data are
                being retrieved.
              </p>
            </div>
          </Panel>
        ) : (
          <>
            <section className="risk-grid">
              <RiskCard
                title="Overall Risk"
                score={overallRisk}
                level={overallRiskLevel}
                icon="◉"
                description="Combined AI assessment"
                large
              />

              {dimensions.map(
                (item) => (
                  <RiskCard
                    key={item.title}
                    {...item}
                  />
                )
              )}
            </section>

            <Panel
              title="Risk Intelligence"
              description="Real-time contribution of each AI risk dimension."
              action={
                <span className="live-badge">
                  <span></span>
                  LIVE ANALYSIS
                </span>
              }
            >
              <div className="intelligence-layout">
                <div className="overall-orb">
                  <div className="orb-ring">
                    <div>
                      <span>OVERALL</span>

                      <strong>
                        {overallRisk.toFixed(0)}
                      </strong>

                      <small>
                        / 100
                      </small>
                    </div>
                  </div>

                  <RiskBadge
                    level={overallRiskLevel}
                  />
                </div>

                <div className="dimension-list">
                  {dimensions.map(
                    (item) => {
                      const score =
                        safeNumber(
                          item.score
                        );

                      const level =
                        item.level ||
                        riskLevelFromScore(
                          score
                        );

                      return (
                        <div
                          className="dimension-row"
                          key={item.title}
                        >
                          <div className="dimension-label">
                            <span
                              className={`dimension-icon ${riskClass(
                                level
                              )}`}
                            >
                              {item.icon}
                            </span>

                            <div>
                              <strong>
                                {item.title}
                              </strong>

                              <small>
                                {
                                  item.description
                                }
                              </small>
                            </div>
                          </div>

                          <div className="dimension-bar">
                            <span
                              className={riskClass(
                                level
                              )}
                              style={{
                                width: `${Math.min(
                                  score,
                                  100
                                )}%`,
                              }}
                            ></span>
                          </div>

                          <strong className="dimension-score">
                            {score.toFixed(1)}
                          </strong>
                        </div>
                      );
                    }
                  )}
                </div>
              </div>
            </Panel>

            <div className="dashboard-two-column">
              <Panel
                title="Priority Alerts"
                description="Signals that currently require operational attention."
                action={
                  <button
                    className="panel-link"
                    onClick={() =>
                      navigate("alerts")
                    }
                  >
                    View all →
                  </button>
                }
              >
                <div className="alert-list">
                  {riskAlerts
                    .slice(0, 4)
                    .map(
                      (
                        alert,
                        index
                      ) => (
                        <div
                          className={`alert-item ${alert.type}`}
                          key={`${alert.title}-${index}`}
                        >
                          <div className="alert-symbol">
                            {
                              alert.icon
                            }
                          </div>

                          <div className="alert-content">
                            <strong>
                              {
                                alert.title
                              }
                            </strong>

                            <p>
                              {
                                alert.message
                              }
                            </p>

                            <small>
                              {
                                alert.detail
                              }
                            </small>
                          </div>
                        </div>
                      )
                    )}
                </div>
              </Panel>

              <Panel
                title="Decision AI"
                description="Highest-priority risk identified by the intelligence layer."
                action={
                  <span className="ai-tag">
                    AI-01
                  </span>
                }
              >
                {decision ? (
                  <div className="decision-preview">
                    <div className="decision-risk">
                      <span>
                        HIGHEST RISK DIMENSION
                      </span>

                      <strong>
                        {
                          decision.highest_risk_dimension
                        }
                      </strong>

                      <div>
                        {safeNumber(
                          decision.highest_risk_score
                        ).toFixed(1)}

                        <small>
                          /100
                        </small>
                      </div>
                    </div>

                    <div className="decision-action">
                      <span>
                        RECOMMENDED RESPONSE
                      </span>

                      <p>
                        {decision.recommendation ||
                          "Monitor high-risk supply chain dimensions."}
                      </p>
                    </div>

                    <button
                      className="primary-button full-width"
                      onClick={() =>
                        navigate(
                          "decision"
                        )
                      }
                    >
                      OPEN DECISION AI
                      <span>→</span>
                    </button>
                  </div>
                ) : (
                  <EmptyState />
                )}
              </Panel>
            </div>

            <Panel
              title="Multi-Agent Network"
              description="Specialized AI agents operating across the supply chain."
              action={
                <span className="live-badge">
                  <span></span>
                  6 AGENTS
                </span>
              }
            >
              <div className="agent-network">
                {[
                  [
                    "S",
                    "Supplier Agent",
                    "Delivery intelligence",
                  ],
                  [
                    "I",
                    "Inventory Agent",
                    "Stock intelligence",
                  ],
                  [
                    "D",
                    "Demand Agent",
                    "Demand intelligence",
                  ],
                  [
                    "L",
                    "Logistics Agent",
                    "Transit prediction",
                  ],
                  [
                    "E",
                    "External Agent",
                    "Disruption intelligence",
                  ],
                  [
                    "✦",
                    "Decision AI",
                    "Risk synthesis",
                  ],
                ].map(
                  (agent) => (
                    <div
                      className="agent-card"
                      key={agent[1]}
                    >
                      <div className="agent-icon">
                        {agent[0]}
                      </div>

                      <div>
                        <strong>
                          {agent[1]}
                        </strong>

                        <span>
                          {agent[2]}
                        </span>
                      </div>

                      <span className="agent-online">
                        ONLINE
                      </span>
                    </div>
                  )
                )}
              </div>
            </Panel>
          </>
        )}
      </>
    );
  };

  /* ==========================================================
     GENERIC AGENT PAGE
  ========================================================== */

  const renderAgentPage = ({
    data,
    riskTitle,
    riskIcon,
    description,
    metrics,
    categories,
    categoryTitle,
    categoryDescription,
    categoryRenderer,
  }) => {
    if (!data) {
      return (
        <Panel
          title="Loading AI intelligence"
          description="Waiting for the selected AI agent."
        >
          <EmptyState
            title="Waiting for AI response"
            description="The selected AI agent has not returned data yet."
          />
        </Panel>
      );
    }

    return (
      <>
        <section className="risk-grid">
          <RiskCard
            title={riskTitle}
            score={data.risk_score}
            level={data.risk_level}
            icon={riskIcon}
            description={description}
            large
          />

          {metrics.map(
            (metric) => (
              <div
                className="stat-card"
                key={metric.label}
              >
                <div className="stat-card-icon">
                  {metric.icon}
                </div>

                <span>
                  {metric.label}
                </span>

                <strong>
                  {metric.value}

                  {metric.unit && (
                    <small>
                      {metric.unit}
                    </small>
                  )}
                </strong>

                <p>
                  {metric.note}
                </p>
              </div>
            )
          )}
        </section>

        <Panel
          title={categoryTitle}
          description={categoryDescription}
          action={
            <span className="ai-tag">
              AI ANALYSIS
            </span>
          }
        >
          {categories?.length ? (
            <div className="category-list">
              {categories.map(
                (item, index) =>
                  categoryRenderer(
                    item,
                    index
                  )
              )}
            </div>
          ) : (
            <EmptyState
              title="No high-risk categories"
              description="The AI agent did not identify significant category-level issues."
            />
          )}
        </Panel>
      </>
    );
  };

  /* ==========================================================
     SUPPLIER PAGE
  ========================================================== */

  const renderSupplier = () =>
    renderAgentPage({
      data: supplier,
      riskTitle: "Supplier Risk",
      riskIcon: "◎",
      description:
        "Delivery & disruption",

      metrics: [
        {
          label: "Late Delivery",
          value:
            supplier?.late_delivery_rate,
          unit: "%",
          icon: "!",
          note:
            "Historical late delivery rate",
        },
        {
          label: "Disruption Rate",
          value:
            supplier?.disruption_rate,
          unit: "%",
          icon: "↗",
          note:
            "Supplier disruption indicator",
        },
        {
          label: "Records Analysed",
          value:
            formatNumber(recordCount),
          icon: "#",
          note:
            "Historical records",
        },
      ],

      categories:
        supplier?.high_risk_categories,

      categoryTitle:
        "High-Risk Supplier Categories",

      categoryDescription:
        "Categories showing elevated late-delivery patterns.",

      categoryRenderer: (
        item,
        index
      ) => (
        <div
          className="category-row"
          key={index}
        >
          <div className="category-marker">
            !
          </div>

          <div className="category-info">
            <strong>
              {item.category}
            </strong>

            <span>
              Late delivery rate:{" "}
              {item.late_delivery_rate}%
            </span>
          </div>

          <RiskBadge level="HIGH" />
        </div>
      ),
    });

  /* ==========================================================
     INVENTORY PAGE
  ========================================================== */

  const renderInventory = () =>
    renderAgentPage({
      data: inventory,
      riskTitle: "Inventory Risk",
      riskIcon: "▱",
      description:
        "Stock pressure",

      metrics: [
        {
          label:
            "Average Order Qty",
          value:
            inventory?.average_order_quantity,
          icon: "#",
          note:
            "Average quantity per order",
        },
        {
          label:
            "High Quantity Rate",
          value:
            inventory?.high_quantity_rate,
          unit: "%",
          icon: "!",
          note:
            "Orders with high quantity",
        },
        {
          label: "Records Analysed",
          value:
            formatNumber(recordCount),
          icon: "#",
          note:
            "Historical records",
        },
      ],

      categories:
        inventory?.high_risk_categories,

      categoryTitle:
        "High-Risk Inventory Categories",

      categoryDescription:
        "Categories showing higher average order quantities.",

      categoryRenderer: (
        item,
        index
      ) => (
        <div
          className="category-row"
          key={index}
        >
          <div className="category-marker">
            !
          </div>

          <div className="category-info">
            <strong>
              {item.category}
            </strong>

            <span>
              Avg. quantity:{" "}
              {item.average_quantity}{" "}
              • Orders: {item.orders}
            </span>
          </div>

          <RiskBadge
            level="MEDIUM"
          />
        </div>
      ),
    });

  /* ==========================================================
     DEMAND PAGE
  ========================================================== */

  const renderDemand = () =>
    renderAgentPage({
      data: demand,
      riskTitle: "Demand Risk",
      riskIcon: "↗",
      description:
        "Demand variation",

      metrics: [
        {
          label:
            "Average Daily Sales",
          value:
            formatNumber(
              demand?.average_daily_sales
            ),
          icon: "↗",
          note:
            "Average daily sales quantity",
        },
        {
          label:
            "Demand Variation",
          value:
            demand?.demand_variation,
          unit: "%",
          icon: "~",
          note:
            "Historical demand variation",
        },
        {
          label:
            "High Demand Rate",
          value:
            demand?.high_demand_rate,
          unit: "%",
          icon: "!",
          note:
            "High-demand order rate",
        },
      ],

      categories:
        demand?.high_demand_categories,

      categoryTitle:
        "High-Demand Categories",

      categoryDescription:
        "Categories showing elevated order quantities.",

      categoryRenderer: (
        item,
        index
      ) => (
        <div
          className="category-row"
          key={index}
        >
          <div className="category-marker">
            ↗
          </div>

          <div className="category-info">
            <strong>
              {item.category}
            </strong>

            <span>
              Avg. quantity:{" "}
              {item.average_quantity}{" "}
              • Total:{" "}
              {item.total_quantity}
            </span>
          </div>

          <RiskBadge
            level="MEDIUM"
          />
        </div>
      ),
    });

  /* ==========================================================
     EXTERNAL PAGE
  ========================================================== */

  const renderExternal = () =>
    renderAgentPage({
      data: external,
      riskTitle: "External Risk",
      riskIcon: "◈",
      description:
        "External disruption",

      metrics: [
        {
          label: "Late Delivery",
          value:
            external?.late_delivery_rate,
          unit: "%",
          icon: "!",
          note:
            "Historical late delivery",
        },
        {
          label:
            "Cancellation Rate",
          value:
            external?.cancellation_rate,
          unit: "%",
          icon: "×",
          note:
            "Historical cancellation rate",
        },
        {
          label: "Records Analysed",
          value:
            formatNumber(recordCount),
          icon: "#",
          note:
            "Historical records",
        },
      ],

      categories:
        external?.high_risk_categories,

      categoryTitle:
        "High-Risk External Categories",

      categoryDescription:
        "Categories with elevated disruption indicators.",

      categoryRenderer: (
        item,
        index
      ) => (
        <div
          className="category-row"
          key={index}
        >
          <div className="category-marker">
            !
          </div>

          <div className="category-info">
            <strong>
              {item.category}
            </strong>

            <span>
              Late delivery:{" "}
              {item.late_delivery_rate}%
              {" • "}
              Orders: {item.orders}
            </span>
          </div>

          <RiskBadge
            level="MEDIUM"
          />
        </div>
      ),
    });

  /* ==========================================================
     LOGISTICS PAGE
  ========================================================== */

  const renderLogistics = () => (
    <>
      <Panel
        title="Logistics Risk Prediction"
        description="Enter shipment information and let the trained Random Forest model evaluate delivery risk."
        action={
          <span className="model-badge">
            RANDOM FOREST
          </span>
        }
      >
        <div className="form-section">
          <div className="form-title">
            <span>01</span>
            Shipment & Order Information
          </div>

          <div className="form-grid">
            {Object.entries(form).map(
              ([key, value]) => (
                <div
                  className="form-field"
                  key={key}
                >
                  <label>{key}</label>

                  <input
                    name={key}
                    value={value}
                    onChange={handleChange}
                  />
                </div>
              )
            )}
          </div>
        </div>

        <div className="form-footer">
          <button
            className="primary-button"
            onClick={
              predictLogisticsRisk
            }
            disabled={logisticsLoading}
          >
            {logisticsLoading
              ? "ANALYSING..."
              : "PREDICT LOGISTICS RISK"}

            <span>→</span>
          </button>
        </div>

        {logisticsError && (
          <div className="message error-message">
            <span>!</span>
            {logisticsError}
          </div>
        )}
      </Panel>

      {prediction && (
        <Panel
          title="AI Prediction Result"
          description="Output generated by the Logistics Risk Agent."
          action={
            <span className="ai-tag">
              PREDICTION
            </span>
          }
        >
          <div className="prediction-layout">
            <div className="prediction-main">
              <span>
                RISK PROBABILITY
              </span>

              <strong>
                {prediction.risk_percentage}%
              </strong>

              <RiskBadge
                level={
                  prediction.risk_level
                }
              />
            </div>

            <div className="prediction-details">
              <div>
                <span>Prediction</span>

                <strong>
                  {prediction.prediction ===
                  1
                    ? "Late Delivery Risk"
                    : "No Late Delivery Risk"}
                </strong>
              </div>

              <div>
                <span>Model</span>

                <strong>
                  Random Forest
                </strong>
              </div>

              <div>
                <span>Agent</span>

                <strong>
                  Logistics Risk Agent
                </strong>
              </div>
            </div>
          </div>
        </Panel>
      )}
    </>
  );

  /* ==========================================================
     DECISION AI
  ========================================================== */

  const renderDecision = () => {
    if (!decision) {
      return (
        <Panel
          title="Decision AI"
          description="Multi-agent synthesis."
        >
          <EmptyState
            title="Decision AI unavailable"
            description="Run the AI pipeline to generate a recommendation."
          />
        </Panel>
      );
    }

    const dimensions = [
      [
        "Supplier",
        decision.supplier_risk,
      ],
      [
        "Inventory",
        decision.inventory_risk,
      ],
      [
        "Demand",
        decision.demand_risk,
      ],
      [
        "External",
        decision.external_risk,
      ],
    ];

    return (
      <>
        <section className="risk-grid">
          <RiskCard
            title="Overall Risk"
            score={
              decision.overall_risk
            }
            level={
              decision.overall_risk_level
            }
            icon="◉"
            description="Multi-agent synthesis"
            large
          />

          {dimensions.map(
            ([name, score]) => (
              <RiskCard
                key={name}
                title={name}
                score={score}
                icon={name[0]}
                description="Risk dimension"
              />
            )
          )}
        </section>

        <Panel
          title="Decision AI Recommendation"
          description="Multi-agent synthesis and prioritized operational response."
          action={
            <span className="ai-tag">
              AI-01
            </span>
          }
        >
          <div className="decision-main">
            <div className="highest-risk">
              <span>
                HIGHEST RISK DIMENSION
              </span>

              <div className="highest-risk-icon">
                !
              </div>

              <h2>
                {
                  decision.highest_risk_dimension
                }
              </h2>

              <strong>
                {safeNumber(
                  decision.highest_risk_score
                ).toFixed(1)}

                <small>
                  /100
                </small>
              </strong>

              <RiskBadge
                level={
                  decision.highest_risk_level ||
                  riskLevelFromScore(
                    decision.highest_risk_score
                  )
                }
              />
            </div>

            <div className="recommendation-box">
              <span>
                RECOMMENDED RESPONSE
              </span>

              <h2>
                {decision.recommendation ||
                  "Monitor high-risk supply chain dimensions."}
              </h2>

              <p>
                This recommendation combines
                outputs from Supplier,
                Inventory, Demand, External
                and Logistics intelligence
                layers.
              </p>

              <div className="synthesis">
                <span>
                  MULTI-AGENT SYNTHESIS
                </span>

                <div>
                  {dimensions.map(
                    ([name]) => (
                      <span key={name}>
                        {name}
                      </span>
                    )
                  )}
                </div>
              </div>
            </div>
          </div>
        </Panel>
      </>
    );
  };

  /* ==========================================================
     ALERTS
  ========================================================== */

  const renderAlerts = () => {
    const priorityCount =
      riskAlerts.filter(
        (alert) =>
          alert.type === "critical" ||
          alert.type === "warning"
      ).length;

    return (
      <>
        <section className="mini-stat-grid">
          <div className="mini-stat">
            <span>
              ACTIVE ALERTS
            </span>

            <strong>
              {riskAlerts.length}
            </strong>

            <small>
              Current signals
            </small>
          </div>

          <div className="mini-stat warning">
            <span>PRIORITY</span>

            <strong>
              {priorityCount}
            </strong>

            <small>
              Require attention
            </small>
          </div>

          <div className="mini-stat success">
            <span>SYSTEM</span>

            <strong>
              ONLINE
            </strong>

            <small>
              AI services operational
            </small>
          </div>
        </section>

        <Panel
          title="Active Risk Alerts"
          description="Operational signals generated by AI risk intelligence."
          action={
            <span className="live-badge">
              <span></span>
              LIVE MONITORING
            </span>
          }
        >
          <div className="large-alert-list">
            {riskAlerts.map(
              (alert, index) => (
                <div
                  className={`large-alert ${alert.type}`}
                  key={`${alert.title}-${index}`}
                >
                  <div className="large-alert-icon">
                    {alert.icon}
                  </div>

                  <div>
                    <span>
                      {alert.type ===
                      "critical"
                        ? "HIGH PRIORITY"
                        : "MONITORING"}
                    </span>

                    <strong>
                      {alert.title}
                    </strong>

                    <p>
                      {alert.message}
                    </p>

                    <small>
                      {alert.detail}
                    </small>
                  </div>
                </div>
              )
            )}
          </div>
        </Panel>

        <div className="dashboard-two-column">
          <section className="panel">
            <div className="panel-header">
              <div>
                <h2>
                  Highest Risk Dimension
                </h2>

                <p>
                  Decision AI priority.
                </p>
              </div>

              <span className="ai-tag">
                AI-01
              </span>
            </div>

            {decision && (
              <div className="focus-card">
                <div className="focus-icon">
                  !
                </div>

                <div>
                  <span>
                    HIGHEST RISK
                  </span>

                  <h3>
                    {
                      decision.highest_risk_dimension
                    }
                  </h3>

                  <p>
                    Score:{" "}
                    <strong>
                      {safeNumber(
                        decision.highest_risk_score
                      ).toFixed(2)}
                    </strong>
                  </p>
                </div>
              </div>
            )}
          </section>

          <section className="panel">
            <div className="panel-header">
              <div>
                <h2>
                  Recommended Response
                </h2>

                <p>
                  Action generated by Decision AI.
                </p>
              </div>
            </div>

            <div className="recommendation">
              <span>
                RECOMMENDED ACTION
              </span>

              <p>
                {decision?.recommendation ||
                  "Monitor high-risk supply chain dimensions."}
              </p>
            </div>
          </section>
        </div>
      </>
    );
  };

  /* ==========================================================
     ACTIVITY
  ========================================================== */

  const renderActivity = () => {
    const logs = [
      ...executionLogs,
    ].reverse();

    return (
      <>
        <section className="mini-stat-grid">
          <div className="mini-stat">
            <span>
              AGENT STATUS
            </span>

            <strong>
              {agentStatus?.agent_status ===
              "running"
                ? "RUNNING"
                : "READY"}
            </strong>

            <small>
              Current execution state
            </small>
          </div>

          <div className="mini-stat">
            <span>
              EXECUTION
            </span>

            <strong>
              {agentStatus?.last_execution_status ||
                "NOT STARTED"}
            </strong>

            <small>
              Latest execution result
            </small>
          </div>

          <div className="mini-stat">
            <span>TOTAL LOGS</span>

            <strong>
              {executionLogs.length}
            </strong>

            <small>
              Recorded activities
            </small>
          </div>
        </section>

        <Panel
          title="Latest Execution"
          description="Current state of the most recent AI execution."
          action={
            <button
              className="secondary-button"
              onClick={async () => {
                await Promise.all([
                  loadAgentStatus(),
                  loadExecutionLogs(),
                ]);
              }}
            >
              Refresh ↻
            </button>
          }
        >
          <div className="execution-grid">
            <div>
              <span>
                EXECUTION ID
              </span>

              <strong>
                {agentStatus?.execution_id ||
                  "—"}
              </strong>
            </div>

            <div>
              <span>
                LAST EXECUTION
              </span>

              <strong>
                {agentStatus?.last_execution ||
                  "—"}
              </strong>
            </div>

            <div>
              <span>STATUS</span>

              <strong>
                {agentStatus?.last_execution_status ||
                  "—"}
              </strong>
            </div>
          </div>

          {agentStatus?.last_error && (
            <div className="message error-message">
              <span>!</span>
              {agentStatus.last_error}
            </div>
          )}
        </Panel>

        <Panel
          title="Agent Execution Log"
          description="Chronological activity from the multi-agent system."
          action={
            <span className="ai-tag">
              {executionLogs.length} LOGS
            </span>
          }
        >
          {logs.length ? (
            <div className="timeline">
              {logs.map(
                (log, index) => {
                  const status =
                    String(
                      log.status ||
                        "info"
                    ).toLowerCase();

                  return (
                    <div
                      className="timeline-item"
                      key={`${log.timestamp || "log"}-${index}`}
                    >
                      <div
                        className={`timeline-dot ${statusClass(
                          status
                        )}`}
                      >
                        {status ===
                        "completed"
                          ? "✓"
                          : status ===
                            "failed"
                          ? "!"
                          : "•"}
                      </div>

                      <div className="timeline-content">
                        <div className="timeline-top">
                          <strong>
                            {log.agent ||
                              "System"}
                          </strong>

                          <span
                            className={`status-pill ${statusClass(
                              status
                            )}`}
                          >
                            {status.toUpperCase()}
                          </span>
                        </div>

                        <p>
                          {log.message ||
                            "Agent activity recorded."}
                        </p>

                        <small>
                          {log.timestamp ||
                            log.time ||
                            ""}
                        </small>
                      </div>
                    </div>
                  );
                }
              )}
            </div>
          ) : (
            <EmptyState
              title="No execution logs"
              description="Run the AI pipeline to create activity records."
            />
          )}
        </Panel>
      </>
    );
  };

  /* ==========================================================
     PAGE ROUTER
  ========================================================== */

  const renderPage = () => {
    switch (activePage) {
      case "supplier":
        return renderSupplier();

      case "inventory":
        return renderInventory();

      case "demand":
        return renderDemand();

      case "logistics":
        return renderLogistics();

      case "external":
        return renderExternal();

      case "decision":
        return renderDecision();

      case "alerts":
        return renderAlerts();

      case "activity":
        return renderActivity();

      case "dashboard":
      default:
        return renderDashboard();
    }
  };

  /* ==========================================================
     RETURN
  ========================================================== */

  return (
    <div className="app">
      {renderNavbar()}

      <main className="main">
        {renderPageHeader()}

        <div className="content">
          {renderPage()}
        </div>

        <footer className="footer">
          <div>
            <strong>RiskIntel</strong>

            <span>
              Multi-Agent Supply Chain
              Intelligence
            </span>
          </div>

          <div>
            <span>AI Services</span>

            <strong className="footer-online">
              <span></span>
              Operational
            </strong>
          </div>
        </footer>
      </main>

      {renderChatbot()}
    </div>
  );
}

export default App;