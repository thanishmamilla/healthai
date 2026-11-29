from fastapi import FastAPI, HTTPException, Request,status
from fastapi.responses import JSONResponse
from fastapi.exceptions import RequestValidationError
from datetime import datetime
from fastapi.middleware.cors import CORSMiddleware

from app.schemas import(
    SymptomRequest,
    PredictionResponse,
    ConditionPrediction,
    SaveResultRequest,
    SaveResultResponse
)



from app.services.predictor import predictor_service
from app.services.history import save_assessment, get_all_records



app=FastAPI(
    title="HealthTrack AI - Symptom checker API",
    description="Intelligent symptom-checking API powered by machine learning",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    errors = exc.errors()
    # Check if symptoms was empty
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

@app.get("/api/health")
def health_check():
    return {"status": "healthy", "service": "HealthTrack AI"}

    
@app.post("/api/predict",response_model=PredictionResponse)
def predict_conditions(payload : SymptomRequest):
    """
    Accepts user symptoms and returns top potential conditions with confidence scores.
    """

    try:
        raw_prediction=  predictor_service.predict(payload.symptoms,top_k=3)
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
    return PredictionResponse(
        success=True,
        symptoms_input=payload.symptoms,
        predictions=predictions,
        timestamp=datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    )


@app.post("/api/save",response_model=SaveResultResponse)
def save_result(payload:SaveResultRequest):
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
    return {"results":get_all_records()}











