"""
app/services/predictor.py
Loads trained ML artifacts and executes inference with fallback error handling.
"""


import os
import joblib
import numpy as np 
from pathlib import Path
from typing import List,Dict,Any
BASE_DIR = Path(__file__).resolve().parent.parent.parent
MODEL_PATH = BASE_DIR / "ml" / "model.joblib"
VECTORIZER_PATH = BASE_DIR / "ml" / "vectorizer.joblib"



class SymptomPredictor:
    def __init__(self):
        self.model=None
        self.vectorizer=None
        self.load_artifacts()

    def load_artifacts(self):
        if not os.path.exists(MODEL_PATH) or not os.path.exists(VECTORIZER_PATH):
            raise FileNotFoundError(
                "Model artifacts not found. Please run 'python ml/train.py' first."
            )
        self.model = joblib.load(MODEL_PATH)
        self.vectorizer = joblib.load(VECTORIZER_PATH)
        print("ML Model and Vectorizer loaded successfully.")


    def predict(self,symptoms_text : str, top_k : int =3)->List[Dict[str,Any]]:
        """
        Takes raw symptom text, runs vectorization and returns top-k predictions.
        Raises ValueError with 'Unable to predict conditions at this time'
        if the input has no recognizable vocabulary or confidence is near zero.
        """

        cleaned_text=symptoms_text.strip().lower()

        if not cleaned_text:
            raise ValueError("Please enter at least one symptom")

        vec_input=self.vectorizer.transform([cleaned_text])

        if vec_input.nnz==0:
            raise ValueError("Unable to predict conditions at this time")


        probabilities=self.model.predict_proba(vec_input)[0]
        max_prob=np.max(probabilities)

        if max_prob<0.08:
            raise ValueError("Unable to predict conditions at this time")

        
                # Rank conditions descending by probability
        classes = self.model.classes_
        top_indices = np.argsort(probabilities)[::-1][:top_k]
        
        # Calculate sum of top-k probabilities for relative normalization
        top_k_sum = float(np.sum(probabilities[top_indices]))

        results = []
        for idx in top_indices:
            raw_score = float(probabilities[idx])
            # Relative confidence among the top candidates
            rel_score = raw_score / top_k_sum if top_k_sum > 0 else raw_score

            results.append({
                "condition": str(classes[idx]),
                "confidence": round(rel_score, 4),
                "confidence_percentage": f"{rel_score * 100:.1f}%",
                "raw_score": round(raw_score, 4)
            })

        return results

predictor_service=SymptomPredictor()



            

