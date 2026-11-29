"""
ml/train.py
Trains a text classification model to map patient symptoms to health conditions.
Saves the trained model and vectorizer as joblib artifacts.
"""

import os
import joblib
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import classification_report,accuracy_score
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent 
DATA_PATH = BASE_DIR / "data" / "symptoms_dataset.csv"
MODEL_DIR="ml"
MODEL_PATH=os.path.join(MODEL_DIR,"model.joblib")
VECTORIZER_PATH=os.path.join(MODEL_DIR,"vectorizer.joblib")


def train_and_evaluate():
    if not os.path.exists(DATA_PATH):
        raise FileNotFoundError(f"Dataset not found at {DATA_PATH}. Run data/generate_data.py first.")
    
    print("loading dataset")
    df=pd.read_csv(DATA_PATH)
    X=df["symptoms"]
    y=df["condition"]

    X_train,X_test,y_train,y_test=train_test_split(
        X,y,test_size=0.2,random_state=42,stratify=y
    )


    print(len(X_train),len(y_train))



    vectorizer=TfidfVectorizer(
        lowercase=True,
        ngram_range=(1,2),
        stop_words="english"
    )

    X_train_vec=vectorizer.fit_transform(X_train)
    X_test_vec=vectorizer.transform(X_test)
    print("Training model")
    model=LogisticRegression(
        max_iter=1000,
        C=1.0,
        class_weight="balanced",
        random_state=42
    )

    model.fit(X_train_vec,y_train)

    y_pred=model.predict(X_test_vec)
    acc=accuracy_score(y_test,y_pred)
    print(acc*100)
    print(classification_report(y_test,y_pred,zero_division=0))
    print(f"5. Saving artifacts to {MODEL_DIR}...")
    os.makedirs(MODEL_DIR, exist_ok=True)
    joblib.dump(model, MODEL_PATH)
    joblib.dump(vectorizer, VECTORIZER_PATH)
    print(f"   Model saved -> {MODEL_PATH}")
    print(f"   Vectorizer saved -> {VECTORIZER_PATH}")
    print("\nPhase 1 ML training completed successfully!")
    

if __name__ == "__main__":
    train_and_evaluate()



