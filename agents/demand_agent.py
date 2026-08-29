import pandas as pd
from pathlib import Path


class DemandRiskAgent:

    def __init__(self):

        # Project root directory
        BASE_DIR = Path(__file__).resolve().parent.parent

        # Dataset path
        DATA_PATH = BASE_DIR / "data" / "DataCoSupplyChainDataset.csv"

        # Load dataset
        self.df = pd.read_csv(
            DATA_PATH,
            encoding="latin1"
        )

    def analyze(self):

        df = self.df.copy()

        # ---------------------------------------------------------
        # DEMAND ANALYSIS
        # ---------------------------------------------------------

        # Convert order date
        df["order date (DateOrders)"] = pd.to_datetime(
            df["order date (DateOrders)"],
            errors="coerce"
        )

        # Remove invalid dates
        df = df.dropna(
            subset=["order date (DateOrders)"]
        )

        # ---------------------------------------------------------
        # 1. Average daily sales
        # ---------------------------------------------------------

        daily_sales = (
            df.groupby(
                df["order date (DateOrders)"].dt.date
            )["Sales"]
            .sum()
        )

        average_daily_sales = daily_sales.mean()

        # ---------------------------------------------------------
        # 2. Demand variation
        # ---------------------------------------------------------

        sales_std = daily_sales.std()

        if average_daily_sales > 0:
            demand_variation = (
                sales_std / average_daily_sales
            ) * 100
        else:
            demand_variation = 0

        # ---------------------------------------------------------
        # 3. High demand days
        # ---------------------------------------------------------

        high_demand_threshold = (
            average_daily_sales * 1.20
        )

        high_demand_days = (
            daily_sales > high_demand_threshold
        ).sum()

        total_days = len(daily_sales)

        if total_days > 0:
            high_demand_rate = (
                high_demand_days / total_days
            ) * 100
        else:
            high_demand_rate = 0

        # ---------------------------------------------------------
        # 4. Category demand analysis
        # ---------------------------------------------------------

        category_demand = (
            df.groupby("Category Name")["Order Item Quantity"]
            .agg(
                average_quantity="mean",
                total_quantity="sum",
                orders="count"
            )
            .reset_index()
        )

        # Sort categories with highest demand
        category_demand = category_demand.sort_values(
            by="average_quantity",
            ascending=False
        )

        # Top 5 high-demand categories
        top_categories = category_demand.head(5)

        high_demand_categories = []

        for _, row in top_categories.iterrows():

            high_demand_categories.append({
                "category": str(row["Category Name"]),
                "average_quantity": round(
                    float(row["average_quantity"]),
                    2
                ),
                "total_quantity": int(
                    row["total_quantity"]
                ),
                "orders": int(
                    row["orders"]
                )
            })

        # ---------------------------------------------------------
        # 5. Calculate Demand Risk Score
        # ---------------------------------------------------------

        variation_component = min(
            demand_variation,
            100
        )

        high_demand_component = min(
            high_demand_rate * 2,
            100
        )

        # Weighted risk score
        risk_score = (
            variation_component * 0.6
            +
            high_demand_component * 0.4
        )

        risk_score = round(
            float(risk_score),
            2
        )

        # ---------------------------------------------------------
        # 6. Risk Level
        # ---------------------------------------------------------

        if risk_score >= 70:

            risk_level = "HIGH"

        elif risk_score >= 40:

            risk_level = "MEDIUM"

        else:

            risk_level = "LOW"

        # ---------------------------------------------------------
        # RESULT
        # ---------------------------------------------------------

        return {

            "agent": "Demand Risk Agent",

            "risk_score": risk_score,

            "risk_level": risk_level,

            "average_daily_sales": round(
                float(average_daily_sales),
                2
            ),

            "demand_variation": round(
                float(demand_variation),
                2
            ),

            "high_demand_rate": round(
                float(high_demand_rate),
                2
            ),

            "total_records_analyzed": int(
                len(df)
            ),

            "high_demand_categories":
                high_demand_categories
        }


# =============================================================
# TEST AGENT DIRECTLY
# =============================================================

if __name__ == "__main__":

    agent = DemandRiskAgent()

    result = agent.analyze()

    print()
    print("====================================")
    print("DEMAND RISK AGENT")
    print("====================================")

    print(
        f"Risk Score       : {result['risk_score']}%"
    )

    print(
        f"Risk Level       : {result['risk_level']}"
    )

    print(
        f"Average Daily Sales : "
        f"{result['average_daily_sales']}"
    )

    print(
        f"Demand Variation : "
        f"{result['demand_variation']}%"
    )

    print(
        f"High Demand Rate : "
        f"{result['high_demand_rate']}%"
    )

    print(
        f"Records Analyzed : "
        f"{result['total_records_analyzed']}"
    )

    print()
    print("High Demand Categories:")

    for category in result["high_demand_categories"]:

        print(
            f"  {category['category']} "
            f"→ Avg Qty: "
            f"{category['average_quantity']}"
        )

    print("====================================")