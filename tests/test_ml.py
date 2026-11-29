"""
tests/test_ml.py
Unit tests for the Machine Learning pipeline and predictor service.
"""
import pytest
from app.services.predictor import predictor_service

def test_artifacts_loaded():
    """Verify ML model and TF-IDF vectorizer are loaded in memory."""
    assert predictor_service.model is not None
    assert predictor_service.vectorizer is not None
    assert len(predictor_service.model.classes_) == 15

def test_predict_returns_top_3_conditions():
    """Verify inference returns at least 3 conditions with confidence scores."""
    results = predictor_service.predict("fever, cough, sore throat", top_k=3)
    
    assert len(results) == 3
    for item in results:
        assert "condition" in item
        assert "confidence" in item
        assert "confidence_percentage" in item
        assert 0.0 <= item["confidence"] <= 1.0

def test_predict_empty_input_raises_value_error():
    """Verify empty or whitespace string raises expected error."""
    with pytest.raises(ValueError) as exc_info:
        predictor_service.predict("   ")
    assert "Please enter at least one symptom" in str(exc_info.value)

def test_predict_gibberish_raises_fallback_error():
    """Verify out-of-vocabulary terms trigger graceful fallback."""
    with pytest.raises(ValueError) as exc_info:
        predictor_service.predict("zzzzqqqqxxxx 123456")
    assert "Unable to predict conditions at this time" in str(exc_info.value)

def test_clinical_headache_prediction():
    """Verify headache symptoms map to headache conditions (Migraine / Tension Headache)."""
    results = predictor_service.predict("severe throbbing headache, light sensitivity", top_k=3)
    top_condition = results[0]["condition"]
    assert top_condition in ["Migraine", "Tension Headache"]