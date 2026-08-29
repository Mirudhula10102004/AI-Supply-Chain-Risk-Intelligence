import pandas as pd
from pathlib import Path


# ============================================================
# PATHS
# ============================================================

PROJECT_ROOT = Path(__file__).resolve().parent.parent

DATA_PATH = PROJECT_ROOT / "data" / "DataCoSupplyChainDataset.csv"
OUTPUT_PATH = PROJECT_ROOT / "data" / "clean_supply_chain.csv"


# ============================================================
# LOAD DATASET
# ============================================================

print("Loading DataCo Supply Chain dataset...")

df = pd.read_csv(
    DATA_PATH,
    encoding="latin1"
)

print(f"Original rows    : {len(df)}")
print(f"Original columns : {len(df.columns)}")


# ============================================================
# REMOVE UNNECESSARY / PRIVATE COLUMNS
# ============================================================

columns_to_remove = [
    "Customer Email",
    "Customer Password",
    "Customer Fname",
    "Customer Lname",
    "Customer Street",
    "Customer Zipcode",
    "Order Zipcode",
    "Product Description",
    "Product Image"
]

df = df.drop(
    columns=columns_to_remove,
    errors="ignore"
)


# ============================================================
# CONVERT DATE COLUMNS
# ============================================================

date_columns = [
    "order date (DateOrders)",
    "shipping date (DateOrders)"
]

for column in date_columns:
    if column in df.columns:
        df[column] = pd.to_datetime(
            df[column],
            errors="coerce"
        )


# ============================================================
# REMOVE ROWS WITH INVALID DATES
# ============================================================

df = df.dropna(
    subset=["order date (DateOrders)"]
)


# ============================================================
# CREATE USEFUL DATE FEATURES
# ============================================================

df["Order_Year"] = df["order date (DateOrders)"].dt.year

df["Order_Month"] = df["order date (DateOrders)"].dt.month

df["Order_Day"] = df["order date (DateOrders)"].dt.day

df["Order_DayOfWeek"] = (
    df["order date (DateOrders)"].dt.dayofweek
)


# ============================================================
# CREATE SHIPPING DELAY DIFFERENCE
# ============================================================

df["Shipping_Delay_Difference"] = (
    df["Days for shipping (real)"]
    -
    df["Days for shipment (scheduled)"]
)


# ============================================================
# HANDLE REMAINING MISSING VALUES
# ============================================================

numeric_columns = df.select_dtypes(
    include=["number"]
).columns

for column in numeric_columns:
    df[column] = df[column].fillna(
        df[column].median()
    )


categorical_columns = df.select_dtypes(
    include=["object"]
).columns

for column in categorical_columns:
    df[column] = df[column].fillna(
        "Unknown"
    )


# ============================================================
# SAVE CLEAN DATASET
# ============================================================

df.to_csv(
    OUTPUT_PATH,
    index=False
)


# ============================================================
# FINAL REPORT
# ============================================================

print("\n========================================")
print("DATA PREPROCESSING COMPLETED")
print("========================================")

print(f"Clean rows    : {len(df)}")
print(f"Clean columns : {len(df.columns)}")

print(f"\nSaved to:")
print(OUTPUT_PATH)

print("\nTarget distribution:")

if "Late_delivery_risk" in df.columns:
    print(
        df["Late_delivery_risk"].value_counts()
    )

print("\n========================================")