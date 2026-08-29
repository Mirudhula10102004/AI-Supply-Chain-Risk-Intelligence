import os
import pandas as pd
import joblib

from sklearn.model_selection import train_test_split
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder
from sklearn.impute import SimpleImputer
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix,
    roc_auc_score
)


# ============================================================
# 1. LOAD DATA
# ============================================================

DATA_PATH = "data/clean_supply_chain.csv"

print("=" * 60)
print("LOGISTICS RISK MODEL TRAINING")
print("=" * 60)

print("\nLoading cleaned dataset...")

df = pd.read_csv(DATA_PATH)

print(f"Rows    : {len(df)}")
print(f"Columns : {len(df.columns)}")


# ============================================================
# 2. DEFINE TARGET
# ============================================================

TARGET = "Late_delivery_risk"

y = df[TARGET]


# ============================================================
# 3. SELECT SAFE FEATURES
# ============================================================

FEATURES = [
    "Type",
    "Days for shipment (scheduled)",
    "Benefit per order",
    "Sales per customer",
    "Category Name",
    "Customer Segment",
    "Market",
    "Order Country",
    "Order Region",
    "Order State",
    "Order City",
    "Department Name",
    "Order Item Quantity",
    "Order Item Product Price",
    "Order Item Discount",
    "Order Item Discount Rate",
    "Order Item Profit Ratio",
    "Sales",
    "Order Item Total",
    "Product Name",
    "Product Price",
    "Product Status",
    "Shipping Mode",
    "Order_Year",
    "Order_Month",
    "Order_Day",
    "Order_DayOfWeek"
]

X = df[FEATURES].copy()


print("\nSelected features:")
for feature in FEATURES:
    print(" -", feature)


# ============================================================
# 4. IDENTIFY DATA TYPES
# ============================================================

categorical_features = X.select_dtypes(
    include=["object"]
).columns.tolist()

numeric_features = X.select_dtypes(
    exclude=["object"]
).columns.tolist()

print("\nCategorical features:", len(categorical_features))
print("Numeric features    :", len(numeric_features))


# ============================================================
# 5. TRAIN / TEST SPLIT
# ============================================================

X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.20,
    random_state=42,
    stratify=y
)

print("\nDataset split:")
print("Training samples:", len(X_train))
print("Testing samples :", len(X_test))


# ============================================================
# 6. PREPROCESSING
# ============================================================

numeric_pipeline = Pipeline(
    steps=[
        ("imputer", SimpleImputer(strategy="median"))
    ]
)

categorical_pipeline = Pipeline(
    steps=[
        ("imputer", SimpleImputer(strategy="most_frequent")),
        (
            "encoder",
            OneHotEncoder(
                handle_unknown="ignore",
                min_frequency=5
            )
        )
    ]
)

preprocessor = ColumnTransformer(
    transformers=[
        (
            "numeric",
            numeric_pipeline,
            numeric_features
        ),
        (
            "categorical",
            categorical_pipeline,
            categorical_features
        )
    ]
)


# ============================================================
# 7. RANDOM FOREST MODEL
# ============================================================

model = RandomForestClassifier(
    n_estimators=150,
    max_depth=18,
    min_samples_split=10,
    min_samples_leaf=3,
    class_weight="balanced",
    random_state=42,
    n_jobs=-1
)


# ============================================================
# 8. COMPLETE ML PIPELINE
# ============================================================

pipeline = Pipeline(
    steps=[
        ("preprocessor", preprocessor),
        ("model", model)
    ]
)


# ============================================================
# 9. TRAIN MODEL
# ============================================================

print("\nTraining Random Forest model...")
print("Please wait...")

pipeline.fit(X_train, y_train)

print("Training completed successfully.")


# ============================================================
# 10. PREDICTION
# ============================================================

y_pred = pipeline.predict(X_test)

y_probability = pipeline.predict_proba(X_test)[:, 1]


# ============================================================
# 11. EVALUATION
# ============================================================

accuracy = accuracy_score(y_test, y_pred)
roc_auc = roc_auc_score(y_test, y_probability)

print("\n" + "=" * 60)
print("MODEL PERFORMANCE")
print("=" * 60)

print(f"\nAccuracy : {accuracy:.4f}")
print(f"Accuracy : {accuracy * 100:.2f}%")

print(f"\nROC-AUC  : {roc_auc:.4f}")

print("\nClassification Report:")
print(
    classification_report(
        y_test,
        y_pred,
        target_names=[
            "Not Late",
            "Late"
        ]
    )
)

print("\nConfusion Matrix:")
print(confusion_matrix(y_test, y_pred))


# ============================================================
# 12. SAVE MODEL
# ============================================================

MODEL_DIR = "models"

os.makedirs(MODEL_DIR, exist_ok=True)

MODEL_PATH = os.path.join(
    MODEL_DIR,
    "logistics_risk_model.joblib"
)

joblib.dump(
    pipeline,
    MODEL_PATH
)

print("\n" + "=" * 60)
print("MODEL SAVED")
print("=" * 60)

print(f"\nSaved model:")
print(os.path.abspath(MODEL_PATH))

print("\nLogistics Risk Model is ready.")