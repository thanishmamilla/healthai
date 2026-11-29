"""
ml/train_xgboost.py
Trains an Extreme Gradient Boosting (XGBoost) classifier for condition prediction.
Saves xgboost_model.joblib and label_encoder.joblib alongside the baseline logistic model.
"""
import os
import joblib
import pandas as pd
from pathlib import Path
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder
from sklearn.metrics import accuracy_score, classification_report
from xgboost import XGBClassifier

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_PATH = BASE_DIR / "data" / "symptoms_dataset.csv"
MODEL_DIR = BASE_DIR / "ml"
VECTORIZER_PATH = MODEL_DIR / "vectorizer.joblib"
XGB_MODEL_PATH = MODEL_DIR / "xgboost_model.joblib"
LABEL_ENCODER_PATH = MODEL_DIR / "label_encoder.joblib"

def train_xgboost():
    if not os.path.exists(DATA_PATH):
        raise FileNotFoundError(f"Dataset not found at {DATA_PATH}")

    print("1. Loading clinical dataset...")
    df = pd.read_csv(DATA_PATH)
    X = df["symptoms"]
    y = df["condition"]

    encoder = LabelEncoder()
    y_encoded = encoder.fit_transform(y)

    X_train, X_test, y_train, y_test = train_test_split(
        X, y_encoded, test_size=0.2, random_state=42, stratify=y_encoded
    )

    print("2. Loading existing TF-IDF vectorizer...")
    vectorizer = joblib.load(VECTORIZER_PATH)
    X_train_vec = vectorizer.transform(X_train)
    X_test_vec = vectorizer.transform(X_test)

    print("3. Training XGBoost Classifier...")
    xgb = XGBClassifier(
        n_estimators=100,
        learning_rate=0.1,
        max_depth=5,
        subsample=0.8,
        colsample_bytree=0.8,
        objective="multi:softprob",
        eval_metric="mlogloss",
        random_state=42
    )
    xgb.fit(X_train_vec, y_train)

    print("4. Evaluating XGBoost performance...")
    y_pred = xgb.predict(X_test_vec)
    acc = accuracy_score(y_test, y_pred)
    print(f"\n>> XGBoost Test Accuracy: {acc * 100:.2f}%\n")
    print(classification_report(y_test, y_pred, target_names=encoder.classes_, zero_division=0))

    print(f"5. Saving XGBoost artifacts to {MODEL_DIR}...")
    joblib.dump(xgb, XGB_MODEL_PATH)
    joblib.dump(encoder, LABEL_ENCODER_PATH)
    print(f"   XGBoost Model saved -> {XGB_MODEL_PATH}")
    print(f"   Label Encoder saved -> {LABEL_ENCODER_PATH}")
    print("XGBoost training complete!")

if __name__ == "__main__":
    train_xgboost()
