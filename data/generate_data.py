"""
data/generate_data.py
Generates a realistic clinical dataset with authentic diagnostic ambiguity,
shared symptoms, and natural patient phrasing.
"""
import os
import random
import pandas as pd
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
OUTPUT_PATH = BASE_DIR / "data" / "symptoms_dataset.csv"

# Shared symptoms that commonly occur across multiple illnesses
SHARED_POOL = {
    "respiratory": ["cough", "mild cough", "dry cough", "sore throat", "throat irritation", "runny nose"],
    "systemic": ["fever", "low-grade fever", "mild fever", "fatigue", "body aches", "weakness", "chills"],
    "head_neck": ["headache", "dull headache", "dizziness", "neck discomfort"],
    "gastro": ["nausea", "loss of appetite", "mild stomach discomfort", "stomach cramps"]
}

# Clinical profiles: Hallmark signs + which shared pools they overlap with
DISEASE_PROFILES = {
    "Common Cold": {
        "hallmark": ["sneezing", "nasal congestion", "stuffy nose", "sniffling"],
        "pools": ["respiratory", "systemic"]
    },
    "Influenza (Flu)": {
        "hallmark": ["high fever", "severe body aches", "shivering chills", "extreme exhaustion"],
        "pools": ["respiratory", "systemic", "head_neck"]
    },
    "COVID-19": {
        "hallmark": ["loss of taste", "loss of smell", "shortness of breath", "chest pressure"],
        "pools": ["respiratory", "systemic", "head_neck"]
    },
    "Migraine": {
        "hallmark": ["throbbing head pain", "visual aura", "light sensitivity", "sound sensitivity"],
        "pools": ["head_neck", "gastro"]
    },
    "Tension Headache": {
        "hallmark": ["tight band around head", "scalp tenderness", "temple pressure"],
        "pools": ["head_neck", "systemic"]
    },
    "Strep Throat": {
        "hallmark": ["painful swallowing", "swollen tonsils", "white spots on throat", "swollen lymph nodes"],
        "pools": ["respiratory", "systemic"]
    },
    "Allergic Rhinitis": {
        "hallmark": ["itchy watery eyes", "constant sneezing", "itchy roof of mouth", "clear nasal drainage"],
        "pools": ["respiratory"]
    },
    "Gastroenteritis": {
        "hallmark": ["watery diarrhea", "vomiting", "abdominal cramps", "dehydration"],
        "pools": ["gastro", "systemic"]
    },
    "GERD (Acid Reflux)": {
        "hallmark": ["heartburn after eating", "acid regurgitation", "sour taste in mouth", "chest burning"],
        "pools": ["respiratory", "gastro"]
    },
    "Bronchitis": {
        "hallmark": ["cough with phlegm", "chest rattle", "deep wheezing", "mucus cough"],
        "pools": ["respiratory", "systemic"]
    },
    "Asthma Flare": {
        "hallmark": ["wheezing sound", "chest tightness", "gasping for air", "nighttime coughing"],
        "pools": ["respiratory"]
    },
    "Urinary Tract Infection": {
        "hallmark": ["burning urination", "frequent urge to pee", "cloudy urine", "pelvic pressure"],
        "pools": ["systemic"]
    },
    "Hypertension Crisis": {
        "hallmark": ["severe throbbing occipital pain", "blurred vision", "chest tightness", "pounding in ears"],
        "pools": ["head_neck", "systemic"]
    },
    "Type 2 Diabetes (Early)": {
        "hallmark": ["excessive thirst", "frequent night urination", "unexplained weight loss", "dry itchy skin"],
        "pools": ["systemic", "head_neck"]
    },
    "Food Poisoning": {
        "hallmark": ["projectile vomiting", "sudden intense stomach spasms", "frequent explosive diarrhea"],
        "pools": ["gastro", "systemic"]
    }
}

def generate_mock_dataset(samples_per_condition: int = 70):
    random.seed(42)
    records = []
    seen = set()

    for condition, profile in DISEASE_PROFILES.items():
        hallmarks = profile["hallmark"]
        pools = profile["pools"]
        
        # Build condition's shared symptom pool
        possible_shared = []
        for pool_name in pools:
            possible_shared.extend(SHARED_POOL[pool_name])

        count = 0
        while count < samples_per_condition:
            selected = []
            
            # 70% chance of including 1 hallmark symptom
            # 30% chance of NO hallmark (patient has only ambiguous shared symptoms!)
            has_hallmark = random.random() < 0.70
            if has_hallmark:
                selected.append(random.choice(hallmarks))
            
            # Add 2 to 4 shared symptoms
            shared_k = random.randint(2, 4)
            selected.extend(random.sample(possible_shared, min(shared_k, len(possible_shared))))
            
            random.shuffle(selected)
            key = tuple(sorted(selected))
            if key in seen:
                continue
            
            seen.add(key)
            records.append({
                "symptoms": ", ".join(selected),
                "condition": condition
            })
            count += 1

    df = pd.DataFrame(records).sample(frac=1, random_state=42).reset_index(drop=True)
    os.makedirs(OUTPUT_PATH.parent, exist_ok=True)
    df.to_csv(OUTPUT_PATH, index=False)
    print(f"Generated {len(df)} clinically realistic samples -> Saved to {OUTPUT_PATH}")

if __name__ == "__main__":
    generate_mock_dataset()