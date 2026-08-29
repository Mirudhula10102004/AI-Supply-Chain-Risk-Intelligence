import pandas as pd
from pathlib import Path


class SupplierRiskAgent:

    def __init__(self):
        base_dir = Path(__file__).resolve().parent.parent

        dataset_path = (
            base_dir
            / "data"
            / "DataCoSupplyChainDataset.csv"
        )

        self.df = pd.read_csv(
            dataset_path,
            encoding="latin1"
        )

    def analyze(self):

        df = self.df.copy()

        # ====================================================
        # BASIC DELIVERY PERFORMANCE
        # ====================================================

        total_records = len(df)

        late_orders = df["Late_delivery_risk"].sum()

        late_delivery_rate = (
            late_orders / total_records
            if total_records > 0
            else 0
        )

        # ====================================================
        # CANCELLATION / DISRUPTION PERFORMANCE
        # ====================================================

        disrupted_orders = df["Order Status"].isin(
            [
                "CANCELED",
                "SUSPECTED_FRAUD",
                "ON_HOLD"
            ]
        ).sum()

        disruption_rate = (
            disrupted_orders / total_records
            if total_records > 0
            else 0
        )

        # ====================================================
        # RISK SCORE
        # ====================================================
        #
        # Late delivery contributes 70%
        # Order disruption contributes 30%
        #
        # Each component is already represented as a
        # percentage, therefore we multiply by the weights
        # after converting them to percentage values.
        #

        late_delivery_percentage = late_delivery_rate * 100
        disruption_percentage = disruption_rate * 100

        risk_score = (
            late_delivery_percentage * 0.70
            + disruption_percentage * 0.30
        )

        risk_score = round(
            min(max(risk_score, 0), 100),
            2
        )

        # ====================================================
        # RISK LEVEL
        # ====================================================

        if risk_score >= 70:
            risk_level = "HIGH"

        elif risk_score >= 40:
            risk_level = "MEDIUM"

        else:
            risk_level = "LOW"

        # ====================================================
        # HIGH-RISK PRODUCT CATEGORIES
        # ====================================================

        category_risk = (
            df.groupby("Category Name")[
                "Late_delivery_risk"
            ]
            .mean()
            .sort_values(
                ascending=False
            )
            .head(5)
        )

        high_risk_categories = []

        for category, rate in category_risk.items():

            high_risk_categories.append(
                {
                    "category": category,
                    "late_delivery_rate": round(
                        float(rate) * 100,
                        2
                    )
                }
            )

        # ====================================================
        # RESULT
        # ====================================================

        return {

            "agent": "Supplier Risk Agent",

            "risk_score": risk_score,

            "risk_level": risk_level,

            "late_delivery_rate": round(
                late_delivery_percentage,
                2
            ),

            "disruption_rate": round(
                disruption_percentage,
                2
            ),

            "total_records_analyzed": total_records,

            "high_risk_categories":
                high_risk_categories
        }


# ============================================================
# TEST AGENT DIRECTLY
# ============================================================

if __name__ == "__main__":

    agent = SupplierRiskAgent()

    result = agent.analyze()

    print()
    print("====================================")
    print("SUPPLIER RISK AGENT")
    print("====================================")

    print(
        f"Risk Score       : "
        f"{result['risk_score']}%"
    )

    print(
        f"Risk Level       : "
        f"{result['risk_level']}"
    )

    print(
        f"Late Delivery    : "
        f"{result['late_delivery_rate']}%"
    )

    print(
        f"Disruption Rate  : "
        f"{result['disruption_rate']}%"
    )

    print(
        f"Records Analyzed : "
        f"{result['total_records_analyzed']}"
    )

    print()
    print("High Risk Categories:")

    for item in result["high_risk_categories"]:

        print(
            f"  {item['category']} "
            f"→ "
            f"{item['late_delivery_rate']}%"
        )

    print("====================================")