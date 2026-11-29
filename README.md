# HealthTrack AI - Patient Symptom Checker & Triage

HealthTrack AI is a patient-facing clinical triage web application that empowers users to input their symptoms in natural language and receive potential health condition suggestions with calibrated confidence scores before consulting a healthcare provider.

---

## 📋 Requirement & Acceptance Criteria Coverage

| Requirement | Brief Acceptance Criteria ("How it's checked") | Implementation | Status |
| :--- | :--- | :--- | :---: |
| **Input Validation (`Must`)** | *"Given the input form, when the user submits without entering symptoms, then an error message 'Please enter at least one symptom' should be displayed."* | Dual-layer validation (HTML5/React & Pydantic schema) rejects empty or whitespace-only inputs with `'Please enter at least one symptom'`. | ✅ Complete |
| **Machine Learning Model (`Must`)** | *"Given the model trained on the mock dataset, when a user inputs symptoms, then the application should return a list of potential health conditions with a confidence score."* | Trained on a 15-condition mock clinical dataset using TF-IDF n-grams + Logistic Regression & XGBoost, returning calibrated confidence scores. | ✅ Complete |
| **Results Display (`Should`)** | *"Given the results page, when the user views the predictions, then the page should display at least three potential conditions with their confidence scores."* | The results view renders at least 3 ranked conditions with percentage badges and animated progress bars. | ✅ Complete |
| **Save Results (`Should`)** | *"along with an option to save the results"* | Includes interactive **"Save Results"** button (persists to backend history) and **"Download JSON"** export button. | ✅ Complete |
| **Graceful Error Handling (`Should`)** | *"Given a scenario where the model cannot make predictions, when the user submits symptoms, then an error message 'Unable to predict conditions at this time' should be displayed."* | Out-of-vocabulary and low-confidence detector catches unmatchable or gibberish text and returns `'Unable to predict conditions at this time'`. | ✅ Complete |
| **Documentation & AI Usage (`Could`)** | *"README file that explains how to run the application, the model training process, examples of input and output, and an AI usage section."* | Comprehensive setup instructions, ML architecture, I/O examples, and explicit AI usage disclosure. | ✅ Complete |

---

## 🛠️ Architecture & Tech Stack

- **Backend:** Python 3.10+, FastAPI, Pydantic v2, Uvicorn
- **Machine Learning Engine:** Scikit-Learn (TF-IDF Vectorizer + Logistic Regression Baseline), XGBoost (Advanced Gradient Boosted Trees), Joblib
- **Generative AI Layer:** Google Gemini 1.5 Flash (Dynamic clinical triage insights, doctor question generator, home-care tips)
- **Frontend:** Next.js (App Router), React, TypeScript, Tailwind CSS, Lucide Icons
- **Automated Testing:** Pytest, FastAPI TestClient (10 automated unit & integration tests)

---

## 📦 Setup & How to Run the Application

### Prerequisites
- Python 3.10+
- Node.js v18+ and npm

### 1. Backend Setup
```powershell
# 1. Clone repository
git clone https://github.com/thanishmamilla/healthai.git
cd healthai

# 2. Create and activate virtual environment
python -m venv venv
.\venv\Scripts\Activate.ps1    # On Windows PowerShell
# source venv/bin/activate     # On Linux / macOS

# 3. Install dependencies
pip install -r requirements.txt

# 4. (Optional) Regenerate dataset and train models
python data/generate_data.py
python ml/train.py
python ml/train_xgboost.py

# 5. Start the FastAPI server
uvicorn app.main:app --reload
```
- **Backend API:** `http://127.0.0.1:8000`
- **Interactive Swagger API Docs:** `http://127.0.0.1:8000/docs`

### 2. Frontend Setup
Open a second terminal window:
```powershell
cd frontend
npm install
npm run dev
```
- **Web Application Portal:** `http://localhost:3000`

---

## 🧪 Automated Testing

We maintain a 100% passing automated test suite covering ML inference, edge cases, and exact brief acceptance criteria:

```powershell
pytest -v
```

### Test Suite Highlights:
- `test_brief_check_empty_input_validation`: Verifies empty input displays `'Please enter at least one symptom'`.
- `test_brief_check_unpredictable_scenario`: Verifies gibberish input displays `'Unable to predict conditions at this time'`.
- `test_brief_check_successful_prediction_display`: Verifies response contains $\ge 3$ conditions with calibrated confidence metrics.
- `test_brief_check_save_results`: Verifies assessment records can be saved and retrieved from history.
- `test_clinical_headache_prediction`: Verifies clinical accuracy of differential diagnoses.

---

## 🧠 Machine Learning & Model Training Process

### 1. Dataset Generation (`data/generate_data.py`)
To satisfy the brief's requirement of using a mock dataset, we built a reproducible clinical generator mapping 15 distinct health conditions:
- **Conditions Covered:** *Common Cold, Influenza (Flu), COVID-19, Migraine, Tension Headache, Strep Throat, Allergic Rhinitis, Gastroenteritis, Food Poisoning, GERD, Bronchitis, Asthma Flare, UTI, Hypertension Crisis, Type 2 Diabetes*.
- **Hallmark Features & Shared Pools:** Realistic clinical overlap (e.g. *fever, cough, fatigue, headache*) across respiratory illnesses to ensure genuine differential diagnosis rather than artificial memorization.
- **Balanced Test Accuracy:** Achieves **~95.4% accuracy** on unseen test splits.

### 2. Multi-Engine Architecture
The application supports 3 selectable engines on the UI:
1. **Standard ML (Logistic Regression):** Fast, interpretable, multi-class baseline with balanced class weighting.
2. **Advanced ML (XGBoost):** Extreme Gradient Boosted Trees with second-order Taylor gradients and L1/L2 regularization to capture non-linear symptom interactions.
3. **✨ Hybrid GenAI (XGBoost + Gemini LLM):** Combines XGBoost statistical confidence scores with real-time Google Gemini LLM clinical triage reasoning.

---

## 📋 Examples of Input and Output

### Example 1: Multi-symptom Respiratory Input
- **Input:** `"fever, severe body aches, shivering chills"`
- **Output:**
  1. **Influenza (Flu):** `68.3%`
  2. **COVID-19:** `18.5%`
  3. **Common Cold:** `13.2%`

### Example 2: Neurological / Headache Input
- **Input:** `"severe throbbing headache, visual aura, light sensitivity"`
- **Output:**
  1. **Migraine:** `78.4%`
  2. **Tension Headache:** `14.2%`
  3. **Influenza (Flu):** `7.4%`

### Example 3: Unpredictable / Gibberish Scenario
- **Input:** `"asdfghjkl qwertyuiop"`
- **Output:** `400 Bad Request` $\rightarrow$ `{"detail": "Unable to predict conditions at this time"}`

### Example 4: Empty Submission
- **Input:** `""`
- **Output:** `400 Bad Request` $\rightarrow$ `{"detail": "Please enter at least one symptom"}`

---

## 💡 Key Decisions & Trade-Offs

1. **TF-IDF Text Modeling vs Rigid Tabular Features:**
   - *Decision:* Used n-gram text vectorization rather than rigid 132-column binary tables.
   - *Rationale:* Real patients enter unstructured descriptive phrases (*"bad headache and fever"*). A text-based representation seamlessly handles free-text inputs, synonyms, and sub-phrases.
2. **Relative Normalization for Top-3 Display:**
   - *Decision:* Scaled top-3 probabilities to sum to 100% relative to each other for UI display while retaining raw softmax scores in the payload.
   - *Rationale:* Prevents patient confusion when evaluating ambiguous viral presentations across 15 classes.
3. **Dual-Layer Validation:**
   - *Decision:* Implemented both client-side React checks and server-side Pydantic validators.
   - *Rationale:* Guarantees exact error message compliance regardless of whether users interact via the web form, cURL, or third-party API clients.

---

## 🤖 AI Usage Section (Mandatory Disclosure)

In full compliance with the submission requirements:

- **AI Tools Used:** Google DeepMind Antigravity / Gemini 3.8 Assistant.
- **Parts of the Work Assisted:**
  - Initial scaffolding of FastAPI routing, Pydantic validation schemas, and Next.js Tailwind components.
  - Generating initial symptom word banks for the mock dataset generator.
- **What Was Manually Verified & Refined:**
  - **Clinical Accuracy:** Corrected symptom-to-disease mappings to resolve unrealistic overlaps (e.g. removing systemic fever from Tension Headache and eliminating erroneous Diabetes predictions for headaches).
  - **Combinatoric Optimization:** Refactored sampling loops in `data/generate_data.py` to prevent combinatoric lockups on smaller symptom lists.
  - **Exact String Alignment:** Handled custom exception handlers in FastAPI to guarantee exact string matches (`"Please enter at least one symptom"` and `"Unable to predict conditions at this time"`).
  - **Automated Testing:** Designed, ran, and verified all 10 unit and API integration test cases with Pytest.
  - **Secret Sanitization:** Verified zero API keys or secrets are committed to Git history.
