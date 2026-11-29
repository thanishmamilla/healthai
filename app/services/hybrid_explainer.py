"""
app/services/hybrid_explainer.py
Generates clinical triage insights using Google Gemini LLM with local medical synthesis fallback.
"""
import os
import json
from typing import List, Dict, Any

GEMINI_API_KEY = os.environ.get("GEMINI_API_KEY", "")

def generate_hybrid_insights(symptoms: str, top_predictions: List[Dict[str, Any]]) -> Dict[str, Any]:
    cond_summary = ", ".join([f"{p['condition']} ({p['confidence_percentage']})" for p in top_predictions])

    api_key = os.environ.get("GEMINI_API_KEY", "") or GEMINI_API_KEY
    if api_key:
        try:
            import google.generativeai as genai
            genai.configure(api_key=api_key)

            # Auto-detect available generative model on this API key
            model_to_use = "gemini-1.5-flash-latest"
            try:
                for m in genai.list_models():
                    if "generateContent" in m.supported_generation_methods:
                        if "flash" in m.name:
                            model_to_use = m.name
                            break
                        elif "pro" in m.name and model_to_use == "gemini-1.5-flash-latest":
                            model_to_use = m.name
            except Exception:
                pass

            model = genai.GenerativeModel(
                model_name=model_to_use,
                generation_config={"response_mime_type": "application/json"}
            )
            prompt = f"""
You are a clinical decision support AI for a healthcare triage platform.
A patient has reported: "{symptoms}".
ML Model predicted: {cond_summary}.

Return ONLY a valid JSON object matching this schema:
{{
  "urgency_level": "Low" | "Moderate" | "Urgent / Seek Care",
  "summary": "2 sentences explaining why these conditions match and clinical precautions.",
  "home_care_tips": ["Tip 1", "Tip 2", "Tip 3"],
  "questions_for_doctor": ["Question 1", "Question 2"]
}}
"""
            response = model.generate_content(prompt)
            data = json.loads(response.text)
            print(f"🟢 [LIVE LLM] Generated dynamic insights via {model_to_use}!")
            return data
        except Exception as e:
            print(f"🟡 [Gemini API Fallback] Error contacting Gemini: {e}")

    # Robust local clinical rule synthesis fallback (runs if no API key or offline)
    print("🟡 [LOCAL CLINICAL ENGINE] Generated insights via local triage engine (Set GEMINI_API_KEY for live LLM)")
    top_cond = top_predictions[0]["condition"] if top_predictions else "General Condition"
    conf = top_predictions[0].get("confidence_percentage", "")

    urgency = "Urgent / Seek Care" if any(w in top_cond for w in ["Crisis", "Asthma"]) else "Moderate"

    return {
        "urgency_level": urgency,
        "summary": f"HealthTrack AI evaluated your symptoms ('{symptoms}'). The primary differential diagnosis is {top_cond} ({conf}). Please consult a licensed medical practitioner for a definitive evaluation.",
        "home_care_tips": [
            "Maintain strict hydration with water and electrolyte fluids",
            "Rest adequately and avoid physical overexertion",
            "Seek immediate emergency medical attention if you experience severe chest pain, shortness of breath, or confusion"
        ],
        "questions_for_doctor": [
            f"What specific tests can confirm whether my symptoms are due to {top_cond}?",
            "Are there prescription therapies or medications indicated to manage my symptoms safely?"
        ]
    }
