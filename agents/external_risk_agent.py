import pandas as pd
from pathlib import Path


class ExternalRiskAgent:

    def __init__(self):
        base_dir = Path(__file__).resolve().parent.parent
        data_path = base_dir / "data" / "clean_supply_chain.csv"

        self.data = pd.read_csv(data_path)

    def analyze(self):

        df = self.data.copy()

        total_records = len(df)

        # ----------------------------------------------------
        # External risk indicators
        # ----------------------------------------------------

        # Late delivery rate
        if "Late_delivery_risk" in df.columns:
            late_delivery_rate = (
                df["Late_delivery_risk"].mean() * 100
            )
        else:
            late_delivery_rate = 0

        # Order cancellation / disruption indicator
        if "Order Status" in df.columns:
            cancellation_rate = (
                df["Order Status"]
                .astype(str)
                .str.lower()
                .str.contains("cancel")
                .mean()
                * 100
            )
        else:
            cancellation_rate = 0

        # ----------------------------------------------------
        # External risk score
        # ----------------------------------------------------

        risk_score = (
            (late_delivery_rate * 0.60)
            + (cancellation_rate * 0.40)
        )

        risk_score = round(
            min(max(risk_score, 0), 100),
            2
        )

        # ----------------------------------------------------
        # Risk level
        # ----------------------------------------------------

        if risk_score >= 70:
            risk_level = "HIGH"

        elif risk_score >= 40:
            risk_level = "MEDIUM"

        else:
            risk_level = "LOW"

        # ----------------------------------------------------
        # High-risk categories
        # ----------------------------------------------------

        high_risk_categories = []

        if "Category Name" in df.columns:

            category_stats = (
                df.groupby("Category Name")
                .agg(
                    orders=("Category Name", "size"),
                    late_delivery_rate=(
                        "Late_delivery_risk",
                        "mean"
                    )
                )
                .reset_index()
            )

            category_stats["late_delivery_rate"] = (
                category_stats["late_delivery_rate"] * 100
            )

            category_stats = category_stats.sort_values(
                "late_delivery_rate",
                ascending=False
            )

            top_categories = category_stats.head(5)

            for _, row in top_categories.iterrows():

                high_risk_categories.append({
                    "category": row["Category Name"],
                    "late_delivery_rate": round(
                        float(row["late_delivery_rate"]),
                        2
                    ),
                    "orders": int(row["orders"])
                })

        # ----------------------------------------------------
        # Result
        # ----------------------------------------------------

        return {
            "agent": "External Risk Agent",
            "risk_score": risk_score,
            "risk_level": risk_level,
            "late_delivery_rate": round(
                float(late_delivery_rate),
                2
            ),
            "cancellation_rate": round(
                float(cancellation_rate),
                2
            ),
            "total_records_analyzed": total_records,
            "high_risk_categories": high_risk_categories
        }


# ------------------------------------------------------------
# TEST AGENT DIRECTLY
# ------------------------------------------------------------

if __name__ == "__main__":

    agent = ExternalRiskAgent()

    result = agent.analyze()

    print()
    print("====================================")
    print("EXTERNAL RISK AGENT")
    print("====================================")

    print(
        f"Risk Score       : {result['risk_score']}%"
    )

    print(
        f"Risk Level       : {result['risk_level']}"
    )

    print(
        f"Late Delivery    : "
        f"{result['late_delivery_rate']}%"
    )

    print(
        f"Cancellation     : "
        f"{result['cancellation_rate']}%"
    )

    print(
        f"Records Analyzed : "
        f"{result['total_records_analyzed']}"
    )

    print()
    print("High Risk Categories:")

    for category in result["high_risk_categories"]:

        print(
            f"  {category['category']} → "
            f"{category['late_delivery_rate']}%"
        )

    print("====================================")