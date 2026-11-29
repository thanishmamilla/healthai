"""
app/services/predictor.py
Loads both Logistic Regression (baseline) and XGBoost models for dual-engine inference.
"""
import os
import joblib
import numpy as np 
from pathlib import Path
from typing import List, Dict, Any

BASE_DIR = Path(__file__).resolve().parent.parent.parent
MODEL_DIR = BASE_DIR / "ml"

LOGISTIC_PATH = MODEL_DIR / "model.joblib"
VECTORIZER_PATH = MODEL_DIR / "vectorizer.joblib"
XGB_PATH = MODEL_DIR / "xgboost_model.joblib"
ENCODER_PATH = MODEL_DIR / "label_encoder.joblib"

class SymptomPredictor:
    def __init__(self):
        self.logistic_model = None
        self.vectorizer = None
        self.xgb_model = None
        self.label_encoder = None
        self.load_artifacts()

    def load_artifacts(self):
        # 1. Load Baseline Logistic Regression & Vectorizer
        if not os.path.exists(LOGISTIC_PATH) or not os.path.exists(VECTORIZER_PATH):
            raise FileNotFoundError(
                "Baseline model artifacts not found. Please run 'python ml/train.py' first."
            )
        self.logistic_model = joblib.load(LOGISTIC_PATH)
        self.model = self.logistic_model
        self.vectorizer = joblib.load(VECTORIZER_PATH)
        print("Logistic Regression baseline model loaded successfully.")

        # 2. Load XGBoost model if available
        if os.path.exists(XGB_PATH) and os.path.exists(ENCODER_PATH):
            self.xgb_model = joblib.load(XGB_PATH)
            self.label_encoder = joblib.load(ENCODER_PATH)
            print("XGBoost model loaded successfully.")

    def predict(self, symptoms_text: str, model_type: str = "logistic", top_k: int = 3) -> List[Dict[str, Any]]:
        """
        Takes raw symptom text, runs vectorization, and returns top-k predictions.
        Supports both 'logistic' (baseline) and 'xgboost'/'hybrid' engines.
        """
        cleaned_text = symptoms_text.strip().lower()
        if not cleaned_text:
            raise ValueError("Please enter at least one symptom")

        vec_input = self.vectorizer.transform([cleaned_text])
        if vec_input.nnz == 0:
            raise ValueError("Unable to predict conditions at this time")

        # Choose prediction model (defaults safely to Logistic Regression)
        if model_type in ["xgboost", "hybrid"] and self.xgb_model is not None:
            probabilities = self.xgb_model.predict_proba(vec_input)[0]
            classes = self.label_encoder.classes_
        else:
            probabilities = self.logistic_model.predict_proba(vec_input)[0]
            classes = self.logistic_model.classes_

        max_prob = np.max(probabilities)
        if max_prob < 0.05:
            raise ValueError("Unable to predict conditions at this time")

        top_indices = np.argsort(probabilities)[::-1][:top_k]
        top_k_sum = float(np.sum(probabilities[top_indices]))

        results = []
        for idx in top_indices:
            raw_score = float(probabilities[idx])
            rel_score = raw_score / top_k_sum if top_k_sum > 0 else raw_score

            results.append({
                "condition": str(classes[idx]),
                "confidence": round(rel_score, 4),
                "confidence_percentage": f"{rel_score * 100:.1f}%",
                "raw_score": round(raw_score, 4)
            })

        return results

predictor_service = SymptomPredictor()
