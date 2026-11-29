"""
app/schemas.py
Pydantic data models for request/response validation.
"""
from pydantic import BaseModel, field_validator
from typing import List, Optional, Dict, Any

class SymptomRequest(BaseModel):
    symptoms: str
    model_type: Optional[str] = "logistic"  # "logistic" (baseline), "xgboost", or "hybrid"

    @field_validator("symptoms")
    def validate_symptoms(cls, v: str) -> str:
        cleaned = v.strip() if v else ""
        if not cleaned:
            raise ValueError("Please enter at least one symptom")
        return cleaned

class ConditionPrediction(BaseModel):
    condition: str
    confidence: float
    confidence_percentage: str
    raw_score: Optional[float] = None

class AIClinicalInsights(BaseModel):
    urgency_level: str          # e.g. "Low", "Moderate", "Urgent / Seek Care"
    summary: str
    home_care_tips: List[str]
    questions_for_doctor: List[str]

class PredictionResponse(BaseModel):
    success: bool
    symptoms_input: str
    model_used: str = "Logistic Regression (Baseline)"
    predictions: List[ConditionPrediction]
    clinical_insights: Optional[AIClinicalInsights] = None
    disclaimer: str = (
        "HealthTrack AI provides informational suggestions only. "
        "It is not a substitute for professional medical advice, diagnosis, or treatment."
    )
    timestamp: str

class SaveResultRequest(BaseModel):
    symptoms_input: str
    predictions: List[ConditionPrediction]
    patient_notes: Optional[str] = ""

class SaveResultResponse(BaseModel):
    success: bool
    record_id: str
    message: str
    saved_at: str
