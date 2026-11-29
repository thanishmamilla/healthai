"""
tests/test_api.py
API integration tests matching the prompt's exact acceptance criteria.
"""
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_health_endpoint():
    """Verify health check endpoint returns 200."""
    response = client.get("/api/health")
    assert response.status_code == 200
    assert response.json()["status"] == "healthy"

def test_brief_check_empty_input_validation():
    """
    Acceptance Check:
    'Given the input form, when the user submits without entering symptoms, 
    then an error message 'Please enter at least one symptom' should be displayed.'
    """
    # Empty string
    res = client.post("/api/predict", json={"symptoms": ""})
    assert res.status_code == 400
    assert res.json()["detail"] == "Please enter at least one symptom"

    # Whitespace only
    res_ws = client.post("/api/predict", json={"symptoms": "    "})
    assert res_ws.status_code == 400
    assert res_ws.json()["detail"] == "Please enter at least one symptom"

def test_brief_check_unpredictable_scenario():
    """
    Acceptance Check:
    'Given a scenario where the model cannot make predictions, when the user submits symptoms,
    then an error message 'Unable to predict conditions at this time' should be displayed.'
    """
    res = client.post("/api/predict", json={"symptoms": "asdfghjkl qwertyuiop"})
    assert res.status_code == 400
    assert res.json()["detail"] == "Unable to predict conditions at this time"

def test_brief_check_successful_prediction_display():
    """
    Acceptance Check:
    'Given the results page, when the user views the predictions,
    then the page should display at least three potential conditions with their confidence scores.'
    """
    res = client.post("/api/predict", json={"symptoms": "fever, cough, sore throat, fatigue"})
    assert res.status_code == 200
    data = res.json()
    assert data["success"] is True
    assert len(data["predictions"]) >= 3
    
    # Check structure of top 3
    for pred in data["predictions"]:
        assert "condition" in pred
        assert "confidence" in pred
        assert "confidence_percentage" in pred

def test_brief_check_save_results():
    """
    Acceptance Check:
    Option to save results and retrieve assessment records.
    """
    payload = {
        "symptoms_input": "headache, visual aura",
        "predictions": [
            {"condition": "Migraine", "confidence": 0.65, "confidence_percentage": "65.0%"},
            {"condition": "Tension Headache", "confidence": 0.25, "confidence_percentage": "25.0%"},
            {"condition": "Influenza (Flu)", "confidence": 0.10, "confidence_percentage": "10.0%"}
        ],
        "patient_notes": "Test patient intake notes"
    }

    # Save record
    save_res = client.post("/api/save", json=payload)
    assert save_res.status_code == 200
    save_data = save_res.json()
    assert save_data["success"] is True
    assert "record_id" in save_data

    # Retrieve history
    history_res = client.get("/api/saved-results")
    assert history_res.status_code == 200
    history_data = history_res.json()
    assert len(history_data["results"]) >= 1