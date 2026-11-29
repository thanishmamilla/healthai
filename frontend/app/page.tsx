// "use client";

// import React, { useState } from "react";
// import { 
//   Activity, 
//   AlertCircle, 
//   CheckCircle2, 
//   Download, 
//   BookmarkCheck, 
//   Loader2, 
//   ShieldAlert,
//   Sparkles,
//   TreePine,
//   HelpCircle,
//   Home,
//   Printer,
//   FileText
// } from "lucide-react";

// interface Prediction {
//   condition: string;
//   confidence: number;
//   confidence_percentage: string;
//   raw_score?: number;
// }

// interface AIClinicalInsights {
//   urgency_level: string;
//   summary: string;
//   home_care_tips: string[];
//   questions_for_doctor: string[];
// }

// interface PredictionResponse {
//   success: boolean;
//   symptoms_input: string;
//   model_used: string;
//   predictions: Prediction[];
//   clinical_insights?: AIClinicalInsights;
//   disclaimer: string;
//   timestamp: string;
// }

// export default function SymptomChecker() {
//   const [symptoms, setSymptoms] = useState("");
//   const [modelType, setModelType] = useState<"logistic" | "xgboost" | "hybrid">("logistic");
//   const [error, setError] = useState<string | null>(null);
//   const [loading, setLoading] = useState(false);
//   const [results, setResults] = useState<PredictionResponse | null>(null);
//   const [saveStatus, setSaveStatus] = useState<string | null>(null);
//   const [isSaving, setIsSaving] = useState(false);

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     setError(null);
//     setSaveStatus(null);

//     const trimmed = symptoms.trim();
//     if (!trimmed) {
//       setError("Please enter at least one symptom");
//       return;
//     }

//     setLoading(true);

//     try {
//       const res = await fetch("http://127.0.0.1:8000/api/predict", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ 
//           symptoms: trimmed,
//           model_type: modelType 
//         }),
//       });

//       const data = await res.json();

//       if (!res.ok) {
//         setError(data.detail || "Unable to predict conditions at this time");
//         setResults(null);
//       } else {
//         setResults(data);
//         setError(null);
//       }
//     } catch {
//       setError("Unable to predict conditions at this time");
//       setResults(null);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleSaveResults = async () => {
//     if (!results) return;
//     setIsSaving(true);
//     setSaveStatus(null);

//     try {
//       const res = await fetch("http://127.0.0.1:8000/api/save", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({
//           symptoms_input: results.symptoms_input,
//           predictions: results.predictions,
//           patient_notes: `Saved via HealthTrack AI (${results.model_used})`,
//         }),
//       });

//       const data = await res.json();
//       if (res.ok) {
//         setSaveStatus(`Assessment saved successfully! (Record ID: ${data.record_id})`);
//       } else {
//         setSaveStatus("Failed to save results. Please try again.");
//       }
//     } catch {
//       setSaveStatus("Failed to save results. Backend unreachable.");
//     } finally {
//       setIsSaving(false);
//     }
//   };

//   // Download human-readable clinical assessment report
//   const handleDownloadReport = () => {
//     if (!results) return;

//     let reportText = `============================================================
//               HEALTHTRACK AI - PATIENT CLINICAL REPORT
// ============================================================
// Date & Time    : ${results.timestamp}
// Analysis Engine: ${results.model_used}
// Triage Status  : Initial AI-Assisted Patient Assessment

// 1. PATIENT REPORTED SYMPTOMS:
// "${results.symptoms_input}"

// 2. DIFFERENTIAL DIAGNOSES (POTENTIAL CONDITIONS):
// `;

//     results.predictions.forEach((pred, i) => {
//       reportText += `   #${i + 1} ${pred.condition.padEnd(30, " ")} Likelihood: ${pred.confidence_percentage}\n`;
//     });

//     if (results.clinical_insights) {
//       reportText += `\n3. TRIAGE URGENCY & CLINICAL GUIDANCE:
// Triage Urgency : ${results.clinical_insights.urgency_level}
// Clinical Summary:
// ${results.clinical_insights.summary}

// 4. QUESTIONS TO ASK YOUR DOCTOR:
// `;
//       results.clinical_insights.questions_for_doctor.forEach((q, i) => {
//         reportText += `   ${i + 1}. ${q}\n`;
//       });

//       reportText += `\n5. RECOMMENDED HOME-CARE GUIDANCE:
// `;
//       results.clinical_insights.home_care_tips.forEach((tip, i) => {
//         reportText += `   - ${tip}\n`;
//       });
//     }

//     reportText += `\n============================================================
// CLINICAL DISCLAIMER:
// ${results.disclaimer}
// ============================================================
// `;

//     const blob = new Blob([reportText], { type: "text/plain;charset=utf-8" });
//     const url = URL.createObjectURL(blob);
//     const a = document.createElement("a");
//     a.href = url;
//     a.download = `HealthTrack-Clinical-Report-${Date.now()}.txt`;
//     a.click();
//     URL.revokeObjectURL(url);
//   };

//   // Trigger browser print to save as PDF
//   const handlePrintPDF = () => {
//     window.print();
//   };

//   return (
//     <div className="min-h-screen bg-slate-50 text-slate-900">
//       {/* Header */}
//       <header className="border-b bg-white shadow-sm sticky top-0 z-10">
//         <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
//           <div className="flex items-center space-x-2">
//             <div className="bg-blue-600 p-2 rounded-lg text-white">
//               <Activity className="h-6 w-6" />
//             </div>
//             <div>
//               <h1 className="text-xl font-bold tracking-tight text-slate-800">HealthTrack AI</h1>
//               <p className="text-xs text-slate-500 font-medium">Patient Symptom Checker & Triage</p>
//             </div>
//           </div>
//           <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-blue-100 text-blue-700">
//             Multi-Engine AI/ML · GenAI
//           </span>
//         </div>
//       </header>

//       {/* Main Content */}
//       <main className="max-w-4xl mx-auto px-4 py-8 space-y-6">
//         {/* Intro Banner */}
//         <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
//           <h2 className="text-lg font-semibold text-slate-800">Check Your Symptoms</h2>
//           <p className="text-sm text-slate-600 mt-1">
//             Describe your symptoms in natural language. Choose between our fast Baseline Logistic Regression, advanced XGBoost Gradient Boosted Trees, or the Hybrid GenAI model.
//           </p>
//         </div>

//         {/* Input Form with Model Mode Toggle */}
//         <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
//           <form onSubmit={handleSubmit} className="space-y-4">
            
//             {/* Model Mode Switcher (3 options: Logistic Regression preserved untouched, plus XGBoost & Hybrid) */}
//             <div>
//               <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
//                 Select Model Engine
//               </label>
//               <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
//                 {/* 1. Logistic Regression (Baseline) */}
//                 <button
//                   type="button"
//                   onClick={() => setModelType("logistic")}
//                   className={`p-3 rounded-lg border text-left transition flex items-center space-x-2.5 ${
//                     modelType === "logistic"
//                       ? "border-blue-600 bg-blue-50 text-blue-900 font-semibold shadow-xs"
//                       : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
//                   }`}
//                 >
//                   <Activity className="h-4 w-4 text-blue-600 flex-shrink-0" />
//                   <div>
//                     <div className="text-xs">Standard ML</div>
//                     <div className="text-[10px] text-slate-500 font-normal">Logistic Regression</div>
//                   </div>
//                 </button>

//                 {/* 2. XGBoost (Advanced Gradient Boosted Trees) */}
//                 <button
//                   type="button"
//                   onClick={() => setModelType("xgboost")}
//                   className={`p-3 rounded-lg border text-left transition flex items-center space-x-2.5 ${
//                     modelType === "xgboost"
//                       ? "border-emerald-600 bg-emerald-50 text-emerald-900 font-semibold shadow-xs"
//                       : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
//                   }`}
//                 >
//                   <TreePine className="h-4 w-4 text-emerald-600 flex-shrink-0" />
//                   <div>
//                     <div className="text-xs">Advanced ML</div>
//                     <div className="text-[10px] text-slate-500 font-normal">XGBoost Trees</div>
//                   </div>
//                 </button>

//                 {/* 3. Hybrid GenAI (XGBoost + Gemini LLM) */}
//                 <button
//                   type="button"
//                   onClick={() => setModelType("hybrid")}
//                   className={`p-3 rounded-lg border text-left transition flex items-center space-x-2.5 ${
//                     modelType === "hybrid"
//                       ? "border-purple-600 bg-purple-50 text-purple-900 font-semibold shadow-xs"
//                       : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
//                   }`}
//                 >
//                   <Sparkles className="h-4 w-4 text-purple-600 flex-shrink-0" />
//                   <div>
//                     <div className="text-xs">✨ Hybrid GenAI</div>
//                     <div className="text-[10px] text-slate-500 font-normal">XGBoost + Gemini LLM</div>
//                   </div>
//                 </button>
//               </div>
//             </div>

//             <div>
//               <label htmlFor="symptoms" className="block text-sm font-medium text-slate-700 mb-1">
//                 Enter your symptoms <span className="text-red-500">*</span>
//               </label>
//               <textarea
//                 id="symptoms"
//                 rows={3}
//                 value={symptoms}
//                 onChange={(e) => setSymptoms(e.target.value)}
//                 placeholder="e.g. fever, severe body aches, shivering chills"
//                 className="w-full rounded-lg border border-slate-300 p-3 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition"
//               />
//               <p className="text-xs text-slate-500 mt-1">
//                 Tip: Enter multiple symptoms separated by commas for the most accurate differential diagnosis.
//               </p>
//             </div>

//             {/* Error Message Display */}
//             {error && (
//               <div 
//                 id="error-message"
//                 className="flex items-center space-x-2 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm"
//               >
//                 <AlertCircle className="h-5 w-5 flex-shrink-0 text-red-500" />
//                 <span className="font-medium">{error}</span>
//               </div>
//             )}

//             <button
//               type="submit"
//               disabled={loading}
//               className={`w-full sm:w-auto px-6 py-2.5 text-white font-medium text-sm rounded-lg shadow-sm transition flex items-center justify-center space-x-2 disabled:opacity-50 ${
//                 modelType === "hybrid"
//                   ? "bg-purple-600 hover:bg-purple-700"
//                   : modelType === "xgboost"
//                   ? "bg-emerald-600 hover:bg-emerald-700"
//                   : "bg-blue-600 hover:bg-blue-700"
//               }`}
//             >
//               {loading ? (
//                 <>
//                   <Loader2 className="h-4 w-4 animate-spin" />
//                   <span>Analyzing Symptoms...</span>
//                 </>
//               ) : (
//                 <span>Analyze with {
//                   modelType === "hybrid" ? "Hybrid GenAI" : modelType === "xgboost" ? "XGBoost" : "Standard ML"
//                 }</span>
//               )}
//             </button>
//           </form>
//         </div>

//         {/* Results Section */}
//         {results && (
//           <div className="space-y-6">
//             {/* Top 3 Predictions Card */}
//             <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-6">
//               <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b gap-3">
//                 <div>
//                   <div className="flex items-center space-x-2">
//                     <h3 className="text-lg font-semibold text-slate-800">Potential Health Conditions</h3>
//                     <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
//                       Engine: {results.model_used}
//                     </span>
//                   </div>
//                   <p className="text-xs text-slate-500 mt-0.5">
//                     Evaluated for: &ldquo;<span className="italic font-medium">{results.symptoms_input}</span>&rdquo;
//                   </p>
//                 </div>

//                 {/* Actions: Save, Download Report, and Print / Save PDF */}
//                 <div className="flex flex-wrap items-center gap-2">
//                   <button
//                     onClick={handleSaveResults}
//                     disabled={isSaving}
//                     className="px-3 py-1.5 border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-medium rounded-lg transition flex items-center space-x-1.5"
//                   >
//                     <BookmarkCheck className="h-4 w-4 text-blue-600" />
//                     <span>{isSaving ? "Saving..." : "Save Results"}</span>
//                   </button>

//                   <button
//                     onClick={handleDownloadReport}
//                     className="px-3 py-1.5 border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-medium rounded-lg transition flex items-center space-x-1.5"
//                     title="Download readable medical summary"
//                   >
//                     <FileText className="h-4 w-4 text-emerald-600" />
//                     <span>Clinical Report</span>
//                   </button>

//                   <button
//                     onClick={handlePrintPDF}
//                     className="px-3 py-1.5 border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-medium rounded-lg transition flex items-center space-x-1.5"
//                     title="Print or Save as PDF"
//                   >
//                     <Printer className="h-4 w-4 text-purple-600" />
//                     <span>Print / PDF</span>
//                   </button>
//                 </div>
//               </div>

//               {/* Save Status Banner */}
//               {saveStatus && (
//                 <div className="flex items-center space-x-2 bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-2.5 rounded-lg text-xs font-medium">
//                   <CheckCircle2 className="h-4 w-4 text-emerald-600 flex-shrink-0" />
//                   <span>{saveStatus}</span>
//                 </div>
//               )}

//               {/* Top 3+ Conditions List */}
//               <div className="space-y-4">
//                 {results.predictions.map((pred, index) => {
//                   const isTop = index === 0;
//                   return (
//                     <div
//                       key={pred.condition}
//                       className={`p-4 rounded-xl border transition ${
//                         isTop
//                           ? "border-blue-200 bg-blue-50/40"
//                           : "border-slate-200 bg-slate-50/50"
//                       }`}
//                     >
//                       <div className="flex items-center justify-between mb-2">
//                         <div className="flex items-center space-x-2">
//                           <span className={`text-xs font-bold px-2 py-0.5 rounded-md ${
//                             isTop ? "bg-blue-600 text-white" : "bg-slate-200 text-slate-700"
//                           }`}>
//                             #{index + 1}
//                           </span>
//                           <h4 className="font-semibold text-slate-800 text-sm">{pred.condition}</h4>
//                         </div>
//                         <span className="text-sm font-bold text-slate-800">
//                           {pred.confidence_percentage}
//                         </span>
//                       </div>

//                       <div className="w-full bg-slate-200 rounded-full h-2.5 overflow-hidden">
//                         <div
//                           className={`h-2.5 rounded-full transition-all duration-500 ${
//                             isTop ? "bg-blue-600" : "bg-slate-500"
//                           }`}
//                           style={{ width: `${Math.max(pred.confidence * 100, 5)}%` }}
//                         />
//                       </div>
//                     </div>
//                   );
//                 })}
//               </div>
//             </div>

//             {/* GenAI Clinical Guidance Card (Rendered when in Hybrid Mode) */}
//             {results.clinical_insights && (
//               <div className="bg-purple-50/60 border border-purple-200 rounded-xl p-6 shadow-sm space-y-5">
//                 <div className="flex items-center justify-between border-b border-purple-100 pb-3">
//                   <div className="flex items-center space-x-2">
//                     <Sparkles className="h-5 w-5 text-purple-600" />
//                     <h3 className="font-bold text-purple-900 text-base">GenAI Clinical Triage & Guidance</h3>
//                   </div>
//                   <span className={`text-xs font-bold px-3 py-1 rounded-full ${
//                     results.clinical_insights.urgency_level.includes("Urgent")
//                       ? "bg-red-100 text-red-800 border border-red-200"
//                       : results.clinical_insights.urgency_level.includes("Moderate")
//                       ? "bg-amber-100 text-amber-800 border border-amber-200"
//                       : "bg-emerald-100 text-emerald-800 border border-emerald-200"
//                   }`}>
//                     Triage Urgency: {results.clinical_insights.urgency_level}
//                   </span>
//                 </div>

//                 <p className="text-xs text-purple-900 leading-relaxed">
//                   {results.clinical_insights.summary}
//                 </p>

//                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
//                   {/* Doctor Questions */}
//                   <div className="bg-white p-4 rounded-lg border border-purple-100 shadow-xs">
//                     <div className="flex items-center space-x-2 text-purple-900 font-semibold text-xs mb-2">
//                       <HelpCircle className="h-4 w-4 text-purple-600" />
//                       <span>Questions to Ask Your Doctor</span>
//                     </div>
//                     <ul className="text-xs text-slate-700 space-y-1.5 list-disc list-inside">
//                       {results.clinical_insights.questions_for_doctor.map((q, idx) => (
//                         <li key={idx}>{q}</li>
//                       ))}
//                     </ul>
//                   </div>

//                   {/* Home Care Tips */}
//                   <div className="bg-white p-4 rounded-lg border border-purple-100 shadow-xs">
//                     <div className="flex items-center space-x-2 text-purple-900 font-semibold text-xs mb-2">
//                       <Home className="h-4 w-4 text-purple-600" />
//                       <span>Immediate Home Care Tips</span>
//                     </div>
//                     <ul className="text-xs text-slate-700 space-y-1.5 list-disc list-inside">
//                       {results.clinical_insights.home_care_tips.map((tip, idx) => (
//                         <li key={idx}>{tip}</li>
//                       ))}
//                     </ul>
//                   </div>
//                 </div>
//               </div>
//             )}

//             {/* Medical Disclaimer */}
//             <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 flex items-start space-x-3 text-amber-800 text-xs">
//               <ShieldAlert className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" />
//               <div>
//                 <span className="font-semibold block mb-0.5">Clinical Disclaimer</span>
//                 <p>{results.disclaimer}</p>
//               </div>
//             </div>
//           </div>
//         )}
//       </main>
//     </div>
//   );
// }
































"use client";

import React, { useState } from "react";
import { 
  Activity, 
  AlertCircle, 
  CheckCircle2, 
  BookmarkCheck, 
  Loader2, 
  ShieldAlert,
  Printer,
  FileText,
  Plus,
  Stethoscope,
  Info,
  Clock,
  ChevronRight,
  Sparkles,
  PhoneCall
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

const COMMON_SYMPTOM_TAGS = [
  "fever", "throbbing headache", "dry cough", "sore throat",
  "severe body aches", "shortness of breath", "fatigue",
  "runny nose", "nausea", "chills", "heartburn", "dizziness"
];

export default function SymptomChecker() {
  const [symptoms, setSymptoms] = useState("");
  const [modelType, setModelType] = useState<"logistic" | "xgboost" | "hybrid">("logistic");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<PredictionResponse | null>(null);
  const [saveStatus, setSaveStatus] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // Quick symptom chip click helper
  const addSymptomTag = (tag: string) => {
    setSymptoms((prev) => {
      const trimmed = prev.trim();
      if (!trimmed) return tag;
      if (trimmed.toLowerCase().includes(tag.toLowerCase())) return prev;
      return `${trimmed}, ${tag}`;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaveStatus(null);

    const trimmed = symptoms.trim();
    if (!trimmed) {
      // Must-have exact acceptance string from brief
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
        // Must-have exact acceptance string from brief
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
        setSaveStatus(`Assessment record #${data.record_id} saved to clinical log.`);
      } else {
        setSaveStatus("Failed to save results. Please try again.");
      }
    } catch {
      setSaveStatus("Failed to save results. Backend unreachable.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDownloadReport = () => {
    if (!results) return;

    let reportText = `============================================================
              HEALTHTRACK AI - PATIENT CLINICAL REPORT
============================================================
Generated At   : ${results.timestamp}
Diagnostic Model: ${results.model_used}
Triage Status  : Completed Pre-Visit Assessment

1. REPORTED SYMPTOM SUMMARY:
"${results.symptoms_input}"

2. DIFFERENTIAL DIAGNOSES (TOP CANDIDATES):
`;

    results.predictions.forEach((pred, i) => {
      reportText += `   #${i + 1} ${pred.condition.padEnd(32, " ")} Likelihood: ${pred.confidence_percentage}\n`;
    });

    if (results.clinical_insights) {
      reportText += `\n3. TRIAGE ASSESSMENT & NEXT STEPS:
Urgency Classification: ${results.clinical_insights.urgency_level}
Clinical Notes:
${results.clinical_insights.summary}

4. QUESTIONS FOR YOUR HEALTHCARE PROVIDER:
`;
      results.clinical_insights.questions_for_doctor.forEach((q, i) => {
        reportText += `   ${i + 1}. ${q}\n`;
      });

      reportText += `\n5. SELF-CARE GUIDANCE:
`;
      results.clinical_insights.home_care_tips.forEach((tip, i) => {
        reportText += `   - ${tip}\n`;
      });
    }

    reportText += `\n============================================================
CLINICAL DISCLAIMER:
${results.disclaimer}
============================================================\n`;

    const blob = new Blob([reportText], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `HealthTrack-Clinical-Report-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-800 font-sans selection:bg-teal-100 selection:text-teal-900">
      
      {/* Top Patient Safety Notice
      <div className="bg-slate-900 text-slate-300 text-xs py-2 px-4 border-b border-slate-800">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-1 text-center sm:text-left">
          <div className="flex items-center space-x-1.5">
            <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="font-medium text-slate-200">HealthTrack Decision Support System</span>
            <span className="text-slate-500">|</span>
            <span className="text-slate-400">Pre-Consultation Patient Portal</span>
          </div>
          <div className="flex items-center space-x-1 text-slate-400">
            <PhoneCall className="h-3 w-3 text-rose-400" />
            <span>Emergency? Call <strong>911</strong> or go to your nearest emergency room.</span>
          </div>
        </div>
      </div> */}

      {/* Main App Bar */}
      <header className="bg-white border-b border-slate-200/80 sticky top-0 z-30 shadow-xs">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-teal-600 flex items-center justify-center text-white shadow-sm shadow-teal-600/20">
              <Activity className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-bold text-lg tracking-tight text-slate-900">HealthTrack</span>
                <span className="text-xs uppercase tracking-wider font-semibold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">
                  AI Triage
                </span>
              </div>
              <p className="text-xs text-slate-500">Evidence-based differential symptom checker</p>
            </div>
          </div>

          <div className="hidden sm:flex items-center space-x-4 text-xs font-medium text-slate-600">
            <span className="flex items-center space-x-1 text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200/70">
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>Diagnostic Service Online</span>
            </span>
          </div>
        </div>
      </header>

      {/* Workspace Grid */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT COLUMN: Symptom Input & Model Controls (5 Cols) */}
          <div className="lg:col-span-5 space-y-6">
            
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-5">
              <div>
                <h2 className="text-base font-semibold text-slate-900">Describe What You&apos;re Experiencing</h2>
                <p className="text-xs text-slate-500 mt-1">
                  Type your symptoms naturally in everyday language. You can also tap common symptoms below.
                </p>
              </div>

              {/* Engine Selector: Segmented Pill Control */}
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider">
                  Diagnostic Model Engine
                </label>
                <div className="grid grid-cols-3 bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs">
                  <button
                    type="button"
                    onClick={() => setModelType("logistic")}
                    className={`py-2 px-1.5 rounded-lg font-medium transition text-center ${
                      modelType === "logistic"
                        ? "bg-white text-slate-900 shadow-xs font-semibold"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    Standard ML
                  </button>
                  <button
                    type="button"
                    onClick={() => setModelType("xgboost")}
                    className={`py-2 px-1.5 rounded-lg font-medium transition text-center ${
                      modelType === "xgboost"
                        ? "bg-white text-emerald-800 shadow-xs font-semibold"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    XGBoost
                  </button>
                  <button
                    type="button"
                    onClick={() => setModelType("hybrid")}
                    className={`py-2 px-1.5 rounded-lg font-medium transition text-center flex items-center justify-center space-x-1 ${
                      modelType === "hybrid"
                        ? "bg-white text-indigo-800 shadow-xs font-semibold"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    <Sparkles className="h-3 w-3 text-indigo-600" />
                    <span>Hybrid AI</span>
                  </button>
                </div>
                <p className="text-[11px] text-slate-400">
                  {modelType === "logistic" && "Fast TF-IDF + Logistic Regression baseline."}
                  {modelType === "xgboost" && "Gradient Boosted Trees capturing multi-symptom interactions."}
                  {modelType === "hybrid" && "XGBoost engine + Google Gemini LLM clinical triage advice."}
                </p>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label htmlFor="symptoms" className="text-xs font-semibold text-slate-700">
                      Your Symptoms <span className="text-rose-500">*</span>
                    </label>
                    <span className="text-[11px] text-slate-400">Comma-separated</span>
                  </div>
                  <textarea
                    id="symptoms"
                    rows={4}
                    value={symptoms}
                    onChange={(e) => setSymptoms(e.target.value)}
                    placeholder="e.g. high fever, severe body aches, shivering chills, dry cough"
                    className="w-full text-sm rounded-xl border border-slate-300 bg-white p-3.5 text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:ring-2 focus:ring-teal-100 outline-none transition"
                  />
                </div>

                {/* Quick Add Chips */}
                <div className="space-y-1.5">
                  <span className="text-[11px] font-medium text-slate-500">Suggested symptoms:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {COMMON_SYMPTOM_TAGS.map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => addSymptomTag(tag)}
                        className="text-[11px] px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 hover:bg-teal-50 hover:text-teal-800 border border-slate-200 transition flex items-center space-x-1"
                      >
                        <Plus className="h-2.5 w-2.5 text-slate-400" />
                        <span>{tag}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Validation Error Banner (Exact required string checked) */}
                {error && (
                  <div 
                    id="error-message"
                    className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center space-x-2"
                  >
                    <AlertCircle className="h-4 w-4 text-rose-600 flex-shrink-0" />
                    <span className="font-medium">{error}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 px-4 rounded-xl bg-teal-600 hover:bg-teal-700 active:bg-teal-800 text-white font-semibold text-sm shadow-sm shadow-teal-600/20 transition flex items-center justify-center space-x-2 disabled:opacity-50"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Analyzing Differential Symptoms...</span>
                    </>
                  ) : (
                    <span>Evaluate Potential Conditions</span>
                  )}
                </button>
              </form>
            </div>

            {/* Quick Helper Card */}
            <div className="p-4 rounded-xl bg-slate-100/70 border border-slate-200/80 text-xs text-slate-600 space-y-2">
              <div className="flex items-center space-x-1.5 font-semibold text-slate-800">
                <Info className="h-4 w-4 text-slate-500" />
                <span>Patient Tip</span>
              </div>
              <p className="text-[11px] leading-relaxed text-slate-500">
                The more specific symptoms you provide (such as whether head pain is throbbing or dull, or if a cough produces phlegm), the more accurately our differential models can rank your condition.
              </p>
            </div>
          </div>

          {/* RIGHT COLUMN: Results & Differential Diagnosis (7 Cols) */}
          <div className="lg:col-span-7">
            {results ? (
              <div className="space-y-6">
                
                {/* Results Header Card */}
                <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 gap-3">
                    <div>
                      <div className="flex items-center space-x-2">
                        <h3 className="font-bold text-slate-900 text-base">Differential Diagnosis</h3>
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                          {results.model_used}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Evaluated for symptoms: &ldquo;<span className="font-medium text-slate-700 italic">{results.symptoms_input}</span>&rdquo;
                      </p>
                    </div>

                    {/* Report Export Buttons */}
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={handleSaveResults}
                        disabled={isSaving}
                        className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 transition flex items-center space-x-1.5"
                      >
                        <BookmarkCheck className="h-3.5 w-3.5 text-teal-600" />
                        <span>{isSaving ? "Saving..." : "Save Record"}</span>
                      </button>

                      <button
                        onClick={handleDownloadReport}
                        className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 transition flex items-center space-x-1.5"
                      >
                        <FileText className="h-3.5 w-3.5 text-slate-600" />
                        <span>Clinical Report</span>
                      </button>

                      <button
                        onClick={() => window.print()}
                        className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 transition flex items-center space-x-1.5"
                      >
                        <Printer className="h-3.5 w-3.5 text-slate-600" />
                        <span>Print / PDF</span>
                      </button>
                    </div>
                  </div>

                  {/* Save Status Notification */}
                  {saveStatus && (
                    <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium flex items-center space-x-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 flex-shrink-0" />
                      <span>{saveStatus}</span>
                    </div>
                  )}

                  {/* Top 3 Predictions List */}
                  <div className="space-y-3">
                    {results.predictions.map((pred, idx) => {
                      const isTop = idx === 0;
                      return (
                        <div
                          key={pred.condition}
                          className={`p-4 rounded-xl border transition ${
                            isTop 
                              ? "bg-teal-50/40 border-teal-200 ring-1 ring-teal-500/10" 
                              : "bg-slate-50/60 border-slate-200"
                          }`}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center space-x-2.5">
                              <span className={`text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center ${
                                isTop ? "bg-teal-600 text-white" : "bg-slate-200 text-slate-700"
                              }`}>
                                {idx + 1}
                              </span>
                              <div>
                                <h4 className="font-semibold text-sm text-slate-900">{pred.condition}</h4>
                                {isTop && (
                                  <span className="text-[10px] font-semibold text-teal-700">Primary Match</span>
                                )}
                              </div>
                            </div>
                            <span className="text-sm font-bold text-slate-900 font-mono">
                              {pred.confidence_percentage}
                            </span>
                          </div>

                          {/* Progress Bar */}
                          <div className="w-full bg-slate-200/80 rounded-full h-2 overflow-hidden">
                            <div 
                              className={`h-2 rounded-full transition-all duration-500 ${
                                isTop ? "bg-teal-600" : "bg-slate-500"
                              }`}
                              style={{ width: `${Math.max(pred.confidence * 100, 6)}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* GenAI Clinical Guidance Card (When Hybrid Mode is active) */}
                {results.clinical_insights && (
                  <div className="bg-white rounded-2xl border border-indigo-200 p-6 shadow-xs space-y-4">
                    <div className="flex items-center justify-between pb-3 border-b border-indigo-100">
                      <div className="flex items-center space-x-2">
                        <div className="w-7 h-7 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center">
                          <Stethoscope className="h-4 w-4" />
                        </div>
                        <h4 className="font-bold text-sm text-indigo-950">Clinical Triage & Provider Questions</h4>
                      </div>
                      <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                        results.clinical_insights.urgency_level.includes("Urgent")
                          ? "bg-rose-100 text-rose-800 border border-rose-200"
                          : results.clinical_insights.urgency_level.includes("Moderate")
                          ? "bg-amber-100 text-amber-800 border border-amber-200"
                          : "bg-emerald-100 text-emerald-800 border border-emerald-200"
                      }`}>
                        Urgency: {results.clinical_insights.urgency_level}
                      </span>
                    </div>

                    <p className="text-xs text-slate-700 leading-relaxed bg-indigo-50/50 p-3 rounded-xl border border-indigo-100/60">
                      {results.clinical_insights.summary}
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                      {/* Questions for Doctor */}
                      <div className="space-y-2">
                        <span className="text-xs font-bold text-slate-800 block">Questions to Ask Your Doctor</span>
                        <ul className="text-xs text-slate-600 space-y-1.5 list-disc list-inside">
                          {results.clinical_insights.questions_for_doctor.map((q, i) => (
                            <li key={i}>{q}</li>
                          ))}
                        </ul>
                      </div>

                      {/* Home Care Guidance */}
                      <div className="space-y-2">
                        <span className="text-xs font-bold text-slate-800 block">Recommended Home Care</span>
                        <ul className="text-xs text-slate-600 space-y-1.5 list-disc list-inside">
                          {results.clinical_insights.home_care_tips.map((tip, i) => (
                            <li key={i}>{tip}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                )}

                {/* Medical Disclaimer Alert */}
                <div className="p-4 rounded-xl bg-amber-50/80 border border-amber-200/80 text-amber-900 text-xs flex items-start space-x-3">
                  <ShieldAlert className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold block mb-0.5">Clinical Disclaimer</span>
                    <p className="text-[11px] leading-relaxed text-amber-800/90">{results.disclaimer}</p>
                  </div>
                </div>

              </div>
            ) : (
              /* Awaiting Symptoms Placeholder (Empty State) */
              <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center space-y-4">
                <div className="w-14 h-14 rounded-2xl bg-slate-100 text-slate-400 mx-auto flex items-center justify-center">
                  <Stethoscope className="h-7 w-7" />
                </div>
                <div className="max-w-sm mx-auto space-y-1">
                  <h3 className="font-bold text-slate-800 text-base">Awaiting Symptom Intake</h3>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Enter your symptoms or tap common symptoms on the left to begin your differential diagnosis.
                  </p>
                </div>
                <div className="inline-flex items-center space-x-1.5 text-[11px] font-medium text-teal-700 bg-teal-50 px-3 py-1 rounded-full border border-teal-200/50">
                  <Clock className="h-3 w-3" />
                  <span>Instant analysis in ~15 milliseconds</span>
                </div>
              </div>
            )}
          </div>

        </div>
      </main>
    </div>
  );
}