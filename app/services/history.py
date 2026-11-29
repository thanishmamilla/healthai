"""
app/services/history.py
Service for saving and retrieving patient symptom assessment records.
"""

import uuid
from datetime import datetime
from typing import List,Dict,Any


SAVED_RECORDS: List[Dict[str,Any]]=[]


def save_assessment(symptoms:str,predictions:list,notes:str="")->Dict[str,Any]:
    record_id= str(uuid.uuid4())[:8]
    record={
        "record_id": record_id,
        "symptoms": symptoms,
        "predictions": predictions,
        "notes": notes,
        "saved_at": datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    }
    SAVED_RECORDS.insert(0, record)
    return record


def get_all_records() -> List[Dict[str, Any]]:
    return SAVED_RECORDS
