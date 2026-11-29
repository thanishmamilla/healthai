"""
app/main.py
FastAPI application exposing health prediction and saving APIs.
Supports Logistic Regression (baseline), XGBoost (advanced), and Hybrid GenAI modes.
"""
from fastapi import FastAPI, HTTPException, Request, status
from fastapi.responses import JSONResponse
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from datetime import datetime

from app.schemas import (
    SymptomRequest,
    PredictionResponse,
    ConditionPrediction,
    SaveResultRequest,
    SaveResultResponse
)
from app.services.predictor import predictor_service
from app.services.history import save_assessment, get_all_records
from app.services.hybrid_explainer import generate_hybrid_insights

app = FastAPI(
    title="HealthTrack AI - Symptom Checker API",
    description="Intelligent symptom-checking API powered by machine learning and GenAI.",
    version="1.0.0"
)

# Enable CORS for Next.js frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Custom validation error handler matching brief acceptance criteria
@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    errors = exc.errors()
    for err in errors:
        msg = err.get("msg", "")
        if "Please enter at least one symptom" in msg or "symptoms" in err.get("loc", ()):
            return JSONResponse(
                status_code=status.HTTP_400_BAD_REQUEST,
                content={"detail": "Please enter at least one symptom"}
            )
    return JSONResponse(
        status_code=status.HTTP_400_BAD_REQUEST,
        content={"detail": "Please enter at least one symptom"}
    )

@app.get("/")
def root():
    return {
        "service": "HealthTrack AI - Patient Symptom Checker",
        "status": "healthy",
        "endpoints": {
            "predict": "/api/predict",
            "save": "/api/save",
            "history": "/api/saved-results",
            "docs": "/docs"
        }
    }

@app.get("/api/health")
def health_check():
    return {"status": "healthy", "service": "HealthTrack AI"}

@app.post("/api/predict", response_model=PredictionResponse)
def predict_conditions(payload: SymptomRequest):
    """
    Accepts user symptoms and returns top potential conditions with confidence scores.
    Supports 'logistic' (default), 'xgboost', and 'hybrid' GenAI modes.
    """
    selected_mode = payload.model_type or "logistic"

    try:
        raw_prediction = predictor_service.predict(
            payload.symptoms, 
            model_type=selected_mode, 
            top_k=3
        )
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to predict conditions at this time"
        )

    predictions = [ConditionPrediction(**p) for p in raw_prediction]

    # Map model name for response display
    model_labels = {
        "logistic": "Logistic Regression (Baseline)",
        "xgboost": "XGBoost (Gradient Boosted Trees)",
        "hybrid": "Hybrid GenAI (XGBoost + Gemini LLM)"
    }
    model_name = model_labels.get(selected_mode, "Logistic Regression (Baseline)")

    # Generate GenAI insights only if hybrid mode is selected
    insights = None
    if selected_mode == "hybrid":
        insights = generate_hybrid_insights(payload.symptoms, raw_prediction)

    return PredictionResponse(
        success=True,
        symptoms_input=payload.symptoms,
        model_used=model_name,
        predictions=predictions,
        clinical_insights=insights,
        timestamp=datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    )

@app.post("/api/save", response_model=SaveResultResponse)
def save_result(payload: SaveResultRequest):
    """
    Saves an assessment result for patient record keeping.
    """
    record = save_assessment(
        symptoms=payload.symptoms_input,
        predictions=[p.model_dump() for p in payload.predictions],
        notes=payload.patient_notes or ""
    )
    return SaveResultResponse(
        success=True,
        record_id=record["record_id"],
        message="Results saved successfully.",
        saved_at=record["saved_at"]
    )

@app.get("/api/saved-results")
def list_saved_results():
    """
    Retrieves all previously saved patient assessments.
    """
    return {"results": get_all_records()}
