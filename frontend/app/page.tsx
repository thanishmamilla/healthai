"use client";

import React, { useState } from "react";
import { 
  Activity, 
  AlertCircle, 
  CheckCircle2, 
  Download, 
  BookmarkCheck, 
  Loader2, 
  ShieldAlert,
  Sparkles,
  TreePine,
  HelpCircle,
  Home
} from "lucide-react";

interface Prediction {
  condition: string;
  confidence: number;
  confidence_percentage: string;
  raw_score?: number;
}

interface AIClinicalInsights {
  urgency_level: string;
  summary: string;
  home_care_tips: string[];
  questions_for_doctor: string[];
}

interface PredictionResponse {
  success: boolean;
  symptoms_input: string;
  model_used: string;
  predictions: Prediction[];
  clinical_insights?: AIClinicalInsights;
  disclaimer: string;
  timestamp: string;
}

export default function SymptomChecker() {
  const [symptoms, setSymptoms] = useState("");
  const [modelType, setModelType] = useState<"logistic" | "xgboost" | "hybrid">("logistic");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<PredictionResponse | null>(null);
  const [saveStatus, setSaveStatus] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaveStatus(null);

    const trimmed = symptoms.trim();
    if (!trimmed) {
      setError("Please enter at least one symptom");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("http://127.0.0.1:8000/api/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          symptoms: trimmed,
          model_type: modelType 
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.detail || "Unable to predict conditions at this time");
        setResults(null);
      } else {
        setResults(data);
        setError(null);
      }
    } catch {
      setError("Unable to predict conditions at this time");
      setResults(null);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveResults = async () => {
    if (!results) return;
    setIsSaving(true);
    setSaveStatus(null);

    try {
      const res = await fetch("http://127.0.0.1:8000/api/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          symptoms_input: results.symptoms_input,
          predictions: results.predictions,
          patient_notes: `Saved via HealthTrack AI (${results.model_used})`,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setSaveStatus(`Assessment saved successfully! (Record ID: ${data.record_id})`);
      } else {
        setSaveStatus("Failed to save results. Please try again.");
      }
    } catch {
      setSaveStatus("Failed to save results. Backend unreachable.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDownload = () => {
    if (!results) return;
    const blob = new Blob([JSON.stringify(results, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `HealthTrack-Assessment-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Header */}
      <header className="border-b bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="bg-blue-600 p-2 rounded-lg text-white">
              <Activity className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-800">HealthTrack AI</h1>
              <p className="text-xs text-slate-500 font-medium">Patient Symptom Checker & Triage</p>
            </div>
          </div>
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-blue-100 text-blue-700">
            Multi-Engine AI/ML · GenAI
          </span>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 py-8 space-y-6">
        {/* Intro Banner */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-800">Check Your Symptoms</h2>
          <p className="text-sm text-slate-600 mt-1">
            Describe your symptoms in natural language. Choose between our fast Baseline Logistic Regression, advanced XGBoost Gradient Boosted Trees, or the Hybrid GenAI model.
          </p>
        </div>

        {/* Input Form with Model Mode Toggle */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
          <form onSubmit={handleSubmit} className="space-y-4">
            
            {/* Model Mode Switcher (3 options: Logistic Regression preserved untouched, plus XGBoost & Hybrid) */}
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                Select Model Engine
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {/* 1. Logistic Regression (Baseline) */}
                <button
                  type="button"
                  onClick={() => setModelType("logistic")}
                  className={`p-3 rounded-lg border text-left transition flex items-center space-x-2.5 ${
                    modelType === "logistic"
                      ? "border-blue-600 bg-blue-50 text-blue-900 font-semibold shadow-xs"
                      : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                  }`}
                >
                  <Activity className="h-4 w-4 text-blue-600 flex-shrink-0" />
                  <div>
                    <div className="text-xs">Standard ML</div>
                    <div className="text-[10px] text-slate-500 font-normal">Logistic Regression</div>
                  </div>
                </button>

                {/* 2. XGBoost (Advanced Gradient Boosted Trees) */}
                <button
                  type="button"
                  onClick={() => setModelType("xgboost")}
                  className={`p-3 rounded-lg border text-left transition flex items-center space-x-2.5 ${
                    modelType === "xgboost"
                      ? "border-emerald-600 bg-emerald-50 text-emerald-900 font-semibold shadow-xs"
                      : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                  }`}
                >
                  <TreePine className="h-4 w-4 text-emerald-600 flex-shrink-0" />
                  <div>
                    <div className="text-xs">Advanced ML</div>
                    <div className="text-[10px] text-slate-500 font-normal">XGBoost Trees</div>
                  </div>
                </button>

                {/* 3. Hybrid GenAI (XGBoost + Gemini LLM) */}
                <button
                  type="button"
                  onClick={() => setModelType("hybrid")}
                  className={`p-3 rounded-lg border text-left transition flex items-center space-x-2.5 ${
                    modelType === "hybrid"
                      ? "border-purple-600 bg-purple-50 text-purple-900 font-semibold shadow-xs"
                      : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                  }`}
                >
                  <Sparkles className="h-4 w-4 text-purple-600 flex-shrink-0" />
                  <div>
                    <div className="text-xs">✨ Hybrid GenAI</div>
                    <div className="text-[10px] text-slate-500 font-normal">XGBoost + Gemini LLM</div>
                  </div>
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="symptoms" className="block text-sm font-medium text-slate-700 mb-1">
                Enter your symptoms <span className="text-red-500">*</span>
              </label>
              <textarea
                id="symptoms"
                rows={3}
                value={symptoms}
                onChange={(e) => setSymptoms(e.target.value)}
                placeholder="e.g. fever, severe body aches, shivering chills"
                className="w-full rounded-lg border border-slate-300 p-3 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition"
              />
              <p className="text-xs text-slate-500 mt-1">
                Tip: Enter multiple symptoms separated by commas for the most accurate differential diagnosis.
              </p>
            </div>

            {/* Error Message Display */}
            {error && (
              <div 
                id="error-message"
                className="flex items-center space-x-2 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm"
              >
                <AlertCircle className="h-5 w-5 flex-shrink-0 text-red-500" />
                <span className="font-medium">{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className={`w-full sm:w-auto px-6 py-2.5 text-white font-medium text-sm rounded-lg shadow-sm transition flex items-center justify-center space-x-2 disabled:opacity-50 ${
                modelType === "hybrid"
                  ? "bg-purple-600 hover:bg-purple-700"
                  : modelType === "xgboost"
                  ? "bg-emerald-600 hover:bg-emerald-700"
                  : "bg-blue-600 hover:bg-blue-700"
              }`}
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Analyzing Symptoms...</span>
                </>
              ) : (
                <span>Analyze with {
                  modelType === "hybrid" ? "Hybrid GenAI" : modelType === "xgboost" ? "XGBoost" : "Standard ML"
                }</span>
              )}
            </button>
          </form>
        </div>

        {/* Results Section */}
        {results && (
          <div className="space-y-6">
            {/* Top 3 Predictions Card */}
            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b gap-3">
                <div>
                  <div className="flex items-center space-x-2">
                    <h3 className="text-lg font-semibold text-slate-800">Potential Health Conditions</h3>
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                      Engine: {results.model_used}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Evaluated for: &ldquo;<span className="italic font-medium">{results.symptoms_input}</span>&rdquo;
                  </p>
                </div>

                {/* Save & Download */}
                <div className="flex items-center space-x-2">
                  <button
                    onClick={handleSaveResults}
                    disabled={isSaving}
                    className="px-3.5 py-1.5 border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-medium rounded-lg transition flex items-center space-x-1.5"
                  >
                    <BookmarkCheck className="h-4 w-4 text-blue-600" />
                    <span>{isSaving ? "Saving..." : "Save Results"}</span>
                  </button>
                  <button
                    onClick={handleDownload}
                    className="px-3.5 py-1.5 border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-medium rounded-lg transition flex items-center space-x-1.5"
                  >
                    <Download className="h-4 w-4 text-slate-600" />
                    <span>Download JSON</span>
                  </button>
                </div>
              </div>

              {/* Save Status Banner */}
              {saveStatus && (
                <div className="flex items-center space-x-2 bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-2.5 rounded-lg text-xs font-medium">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 flex-shrink-0" />
                  <span>{saveStatus}</span>
                </div>
              )}

              {/* Top 3+ Conditions List */}
              <div className="space-y-4">
                {results.predictions.map((pred, index) => {
                  const isTop = index === 0;
                  return (
                    <div
                      key={pred.condition}
                      className={`p-4 rounded-xl border transition ${
                        isTop
                          ? "border-blue-200 bg-blue-50/40"
                          : "border-slate-200 bg-slate-50/50"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center space-x-2">
                          <span className={`text-xs font-bold px-2 py-0.5 rounded-md ${
                            isTop ? "bg-blue-600 text-white" : "bg-slate-200 text-slate-700"
                          }`}>
                            #{index + 1}
                          </span>
                          <h4 className="font-semibold text-slate-800 text-sm">{pred.condition}</h4>
                        </div>
                        <span className="text-sm font-bold text-slate-800">
                          {pred.confidence_percentage}
                        </span>
                      </div>

                      <div className="w-full bg-slate-200 rounded-full h-2.5 overflow-hidden">
                        <div
                          className={`h-2.5 rounded-full transition-all duration-500 ${
                            isTop ? "bg-blue-600" : "bg-slate-500"
                          }`}
                          style={{ width: `${Math.max(pred.confidence * 100, 5)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* GenAI Clinical Guidance Card (Rendered when in Hybrid Mode) */}
            {results.clinical_insights && (
              <div className="bg-purple-50/60 border border-purple-200 rounded-xl p-6 shadow-sm space-y-5">
                <div className="flex items-center justify-between border-b border-purple-100 pb-3">
                  <div className="flex items-center space-x-2">
                    <Sparkles className="h-5 w-5 text-purple-600" />
                    <h3 className="font-bold text-purple-900 text-base">GenAI Clinical Triage & Guidance</h3>
                  </div>
                  <span className={`text-xs font-bold px-3 py-1 rounded-full ${
                    results.clinical_insights.urgency_level.includes("Urgent")
                      ? "bg-red-100 text-red-800 border border-red-200"
                      : results.clinical_insights.urgency_level.includes("Moderate")
                      ? "bg-amber-100 text-amber-800 border border-amber-200"
                      : "bg-emerald-100 text-emerald-800 border border-emerald-200"
                  }`}>
                    Triage Urgency: {results.clinical_insights.urgency_level}
                  </span>
                </div>

                <p className="text-xs text-purple-900 leading-relaxed">
                  {results.clinical_insights.summary}
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                  {/* Doctor Questions */}
                  <div className="bg-white p-4 rounded-lg border border-purple-100 shadow-xs">
                    <div className="flex items-center space-x-2 text-purple-900 font-semibold text-xs mb-2">
                      <HelpCircle className="h-4 w-4 text-purple-600" />
                      <span>Questions to Ask Your Doctor</span>
                    </div>
                    <ul className="text-xs text-slate-700 space-y-1.5 list-disc list-inside">
                      {results.clinical_insights.questions_for_doctor.map((q, idx) => (
                        <li key={idx}>{q}</li>
                      ))}
                    </ul>
                  </div>

                  {/* Home Care Tips */}
                  <div className="bg-white p-4 rounded-lg border border-purple-100 shadow-xs">
                    <div className="flex items-center space-x-2 text-purple-900 font-semibold text-xs mb-2">
                      <Home className="h-4 w-4 text-purple-600" />
                      <span>Immediate Home Care Tips</span>
                    </div>
                    <ul className="text-xs text-slate-700 space-y-1.5 list-disc list-inside">
                      {results.clinical_insights.home_care_tips.map((tip, idx) => (
                        <li key={idx}>{tip}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {/* Medical Disclaimer */}
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 flex items-start space-x-3 text-amber-800 text-xs">
              <ShieldAlert className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold block mb-0.5">Clinical Disclaimer</span>
                <p>{results.disclaimer}</p>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
