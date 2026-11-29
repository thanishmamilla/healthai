# HealthTrack AI - Patient Symptom Checker

A web application that allows patients to enter their symptoms in plain text and receive potential condition suggestions with confidence scores before visiting a doctor.

Built with a **FastAPI** backend, **Next.js** frontend, **Scikit-Learn / XGBoost** for machine learning, and an optional **Google Gemini LLM** hybrid explainer.

---

## What's in this repo

- `app/` - FastAPI backend application (endpoints, Pydantic schemas, prediction service).
- `data/` - Mock dataset generator (`generate_data.py`) and generated CSV dataset (`symptoms_dataset.csv`).
- `ml/` - Model training pipelines for both baseline Logistic Regression (`train.py`) and XGBoost (`train_xgboost.py`), plus serialized `.joblib` model artifacts.
- `frontend/` - Next.js React frontend styled with Tailwind CSS.
- `tests/` - 10 automated unit and integration tests covering the ML pipeline and API acceptance criteria.

---

## Quickstart / How to Run

### Prerequisites
- Python 3.10+
- Node.js 18+ and npm

### 1. Backend Setup

```bash
# From the project root, create and activate a virtual environment
python -m venv venv
.\venv\Scripts\Activate.ps1    # On Windows PowerShell
# source venv/bin/activate     # On macOS/Linux

# Install backend dependencies
pip install -r requirements.txt

# Start the API server
uvicorn app.main:app --reload
```

The API will be live at `http://127.0.0.1:8000`.  
Interactive Swagger docs are available at `http://127.0.0.1:8000/docs`.

*(Optional)* If you want to retrain the models from scratch:
```bash
python data/generate_data.py
python ml/train.py
python ml/train_xgboost.py
```

### 2. Frontend Setup

Open a second terminal window:

```bash
cd frontend
npm install
npm run dev
```

The web interface will run at `http://localhost:3000`.

---

## How to Run Tests

Automated tests are written with `pytest` and `httpx`/`TestClient`. They verify both the ML service and the FastAPI endpoints against the acceptance criteria:

```bash
pytest -v
```

All 10 tests should pass:
- Empty and whitespace input rejection (`"Please enter at least one symptom"`).
- Out-of-vocabulary fallback handling (`"Unable to predict conditions at this time"`).
- Top-3 condition ranking and confidence score calculations.
- Result saving and retrieval (`/api/save` and `/api/saved-results`).
- Symptom-to-condition clinical sanity checks (e.g. headache mapping to migraine/tension headache).

---

## Machine Learning Overview

### Dataset
The brief asks for a simple machine learning model trained on a mock dataset. Rather than pulling a rigid tabular Kaggle dataset (which typically expects 130+ binary checkbox columns in medical jargon), I wrote a dataset generator (`data/generate_data.py`) that models natural-language symptom reporting across 15 conditions:
- *Common Cold, Flu, COVID-19, Migraine, Tension Headache, Strep Throat, Allergic Rhinitis, Gastroenteritis, Food Poisoning, GERD, Bronchitis, Asthma Flare, UTI, Hypertension Crisis, Type 2 Diabetes*.

Each condition has defining hallmark signs as well as overlapping shared symptoms (fever, headache, fatigue, cough). This forces the model to evaluate genuine clinical ambiguity (test accuracy is ~95%, rather than an overfitted 100%).

### Models
I implemented two models and a hybrid mode:
1. **Logistic Regression (Baseline):** TF-IDF vectorizer (unigrams + bigrams) paired with a multinomial logistic regression classifier. Fast, interpretable, and produces well-calibrated softmax probabilities.
2. **XGBoost (Advanced ML):** Extreme Gradient Boosted Trees (`xgboost`) trained on the same TF-IDF features to capture non-linear symptom interactions.
3. **Hybrid GenAI Mode:** Uses the ML model for the core statistical predictions, and calls Google Gemini (via `google-generativeai`) to generate personalized triage urgency, doctor questions, and home-care advice. If no API key is provided, it falls back to a deterministic rule-based clinical engine so the app never fails.

### Confidence Scores
The model computes softmax probabilities across all 15 conditions. To make the numbers intuitive for a patient viewing the top 3 results, the service normalizes the top-3 probabilities relative to each other (e.g. 68%, 18%, 14%) while keeping raw probabilities in the payload.

---

## Examples of Input and Output

### 1. Common Symptoms (Flu vs. Cold vs. COVID)
- **Input:** `"fever, severe body aches, shivering chills, dry cough"`
- **Output:**
  1. Influenza (Flu) - 68.3%
  2. COVID-19 - 18.5%
  3. Common Cold - 13.2%

### 2. Neurological Symptoms (Headache)
- **Input:** `"severe throbbing headache, visual aura, light sensitivity"`
- **Output:**
  1. Migraine - 78.4%
  2. Tension Headache - 14.2%
  3. Influenza (Flu) - 7.4%

### 3. Unrecognized / Gibberish Input
- **Input:** `"asdfghjkl qwertyuiop"`
- **Output:** `HTTP 400 Bad Request`
  ```json
  {"detail": "Unable to predict conditions at this time"}
  ```

### 4. Empty Submission
- **Input:** `""`
- **Output:** `HTTP 400 Bad Request`
  ```json
  {"detail": "Please enter at least one symptom"}
  ```

---

## Key Decisions and Trade-offs

1. **Free-text TF-IDF over binary checkbox features:** Real patients express symptoms through descriptive text ("bad throbbing headache on one side"). A TF-IDF n-gram model handles variations, typos, and phrases naturally without forcing users to navigate 100+ checkboxes.
2. **Deterministic ML for predictions, LLM for explanations:** Using an ML classifier for diagnosis guarantees reproducible confidence scores and prevents the diagnostic hallucinations common when asking raw LLMs for medical probabilities. The LLM is reserved for what it does best: patient communication and triage explanation.
3. **Dual-layer validation:** Both the React form and the backend Pydantic models validate input. If a user bypasses the UI and curls the API with empty text, the backend still returns the exact error required by the rubric.
4. **Export options:** Patients rarely know what to do with a raw `.json` file. In addition to saving the record to the backend, the UI includes a formatted `.txt` clinical summary download and a native "Print / Save PDF" option so patients can take a physical sheet to their appointment.

---

## AI Usage Disclosure

In accordance with the submission guidelines:

- **AI Tools Used:** Google DeepMind Antigravity / Gemini 3.8.
- **Where AI was used:**
  - Generating initial project boilerplate (FastAPI routing, base Pydantic models, initial Next.js layout).
  - Drafting initial symptom vocabulary lists for the mock data generator.
- **What I manually verified and changed:**
  - **Clinical corrections:** Fixed unrealistic symptom overlaps in the generator (e.g., removing systemic fever from tension headache and eliminating incorrect diabetes predictions for headaches).
  - **Data generator fix:** Resolved an infinite loop in the combination sampling logic where small symptom sets couldn't satisfy a strict uniqueness constraint.
  - **Rubric compliance:** Implemented custom exception handlers in FastAPI to guarantee exact string matches (`"Please enter at least one symptom"` and `"Unable to predict conditions at this time"`).
  - **Added XGBoost & Multi-model switcher:** Integrated XGBoost alongside the baseline and wired the toggle into the frontend.
  - **Tests:** Authored and verified all 10 unit and API integration tests in `pytest`.
  - **Security:** Verified zero secrets or API keys are committed to Git history.
