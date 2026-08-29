import pandas as pd
from pathlib import Path


class InventoryRiskAgent:

    def __init__(self):

        # Project root directory
        BASE_DIR = Path(__file__).resolve().parent.parent

        # Clean dataset
        self.data_path = BASE_DIR / "data" / "clean_supply_chain.csv"

        # Load dataset
        self.data = pd.read_csv(self.data_path)

    def analyze(self):

        df = self.data.copy()

        total_records = len(df)

        # ---------------------------------------------------------
        # INVENTORY-RELATED ANALYSIS
        # ---------------------------------------------------------

        # Order quantity
        if "Order Item Quantity" in df.columns:
            quantity = pd.to_numeric(
                df["Order Item Quantity"],
                errors="coerce"
            ).fillna(0)
        else:
            quantity = pd.Series([0] * len(df))

        # Product status
        if "Product Status" in df.columns:
            product_status = pd.to_numeric(
                df["Product Status"],
                errors="coerce"
            ).fillna(0)
        else:
            product_status = pd.Series([0] * len(df))

        # ---------------------------------------------------------
        # HIGH QUANTITY / LOW AVAILABILITY PROXY
        # ---------------------------------------------------------

        average_quantity = float(quantity.mean())

        high_quantity_records = int(
            (quantity > average_quantity).sum()
        )

        high_quantity_rate = (
            high_quantity_records / total_records * 100
            if total_records > 0
            else 0
        )

        # ---------------------------------------------------------
        # PRODUCT STATUS RISK
        # ---------------------------------------------------------

        status_risk_rate = (
            (product_status > 0).mean() * 100
            if total_records > 0
            else 0
        )

        # ---------------------------------------------------------
        # CATEGORY ANALYSIS
        # ---------------------------------------------------------

        high_risk_categories = []

        if "Category Name" in df.columns:

            category_stats = (
                df.groupby("Category Name")
                .agg(
                    average_quantity=("Order Item Quantity", "mean"),
                    order_count=("Order Item Quantity", "count")
                )
                .reset_index()
            )

            category_stats = category_stats.sort_values(
                by="average_quantity",
                ascending=False
            )

            top_categories = category_stats.head(5)

            for _, row in top_categories.iterrows():

                high_risk_categories.append({
                    "category": str(row["Category Name"]),
                    "average_quantity": round(
                        float(row["average_quantity"]), 2
                    ),
                    "orders": int(row["order_count"])
                })

        # ---------------------------------------------------------
        # INVENTORY RISK SCORE
        # ---------------------------------------------------------

        # Weighted proxy score:
        # Higher order quantity + product status = higher inventory pressure

        risk_score = (
            (high_quantity_rate * 0.6)
            +
            (status_risk_rate * 0.4)
        )

        risk_score = round(
            min(max(risk_score, 0), 100),
            2
        )

        # ---------------------------------------------------------
        # RISK LEVEL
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
            "agent": "Inventory Risk Agent",
            "risk_score": risk_score,
            "risk_level": risk_level,
            "average_order_quantity": round(
                average_quantity,
                2
            ),
            "high_quantity_rate": round(
                high_quantity_rate,
                2
            ),
            "product_status_risk": round(
                status_risk_rate,
                2
            ),
            "total_records_analyzed": total_records,
            "high_risk_categories": high_risk_categories
        }


# =============================================================
# DIRECT TEST
# =============================================================

if __name__ == "__main__":

    agent = InventoryRiskAgent()

    result = agent.analyze()

    print()
    print("====================================")
    print("INVENTORY RISK AGENT")
    print("====================================")

    print(
        f"Risk Score       : {result['risk_score']}%"
    )

    print(
        f"Risk Level       : {result['risk_level']}"
    )

    print(
        f"Average Quantity : {result['average_order_quantity']}"
    )

    print(
        f"High Quantity    : {result['high_quantity_rate']}%"
    )

    print(
        f"Product Status   : {result['product_status_risk']}%"
    )

    print(
        f"Records Analyzed : {result['total_records_analyzed']}"
    )

    print()
    print("High Risk Categories:")

    for item in result["high_risk_categories"]:

        print(
            f"  {item['category']} → "
            f"Avg Qty: {item['average_quantity']}"
        )

    print("====================================")