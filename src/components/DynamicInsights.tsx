import { useState } from "react";
import { Sparkles, Brain, AlertTriangle, CheckCircle2, ChevronRight, RefreshCw, Zap, Moon } from "lucide-react";
import { HealthState, AIInsightsResponse } from "../types";

interface DynamicInsightsProps {
  state: HealthState;
  onRefresh: () => Promise<void>;
  insights: AIInsightsResponse | null;
  loading: boolean;
}

export default function DynamicInsights({
  state,
  onRefresh,
  insights,
  loading,
}: DynamicInsightsProps) {
  const [ecoViewMode, setEcoViewMode] = useState(false);

  const calculateOverallEcoScore = () => {
    // Return a rating 0-100 indicating resource management / wellness baseline
    let score = 50;
    
    // Hydration check
    const hydrationPct = state.water.current / state.water.target;
    score += Math.min(20, hydrationPct * 15);
    
    // Sleeping check (Ideal sleep is 7-9 hours)
    const sleepHours = state.sleep.hours;
    if (sleepHours >= 7 && sleepHours <= 9) score += 20;
    else if (sleepHours > 5) score += 10;

    // Steps check
    const stepPct = state.steps.current / state.steps.target;
    score += Math.min(20, stepPct * 15);

    // Meds trigger
    const totalMeds = state.medications.length;
    if (totalMeds > 0) {
      const completedMeds = state.medications.filter(m => m.taken).length;
      score += (completedMeds / totalMeds) * 20;
    } else {
      score += 20;
    }
    
    return Math.min(100, Math.round(score));
  };

  const score = calculateOverallEcoScore();

  return (
    <div id="dynamic-insights" className="rounded-2xl border border-gray-800 bg-gray-900/40 p-6 backdrop-blur-md">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-800 pb-5 mb-5">
        <div>
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-indigo-400" />
            <h2 className="text-lg font-bold font-sans text-gray-100">Gemini Neural AI Insights</h2>
          </div>
          <p className="text-xs text-gray-400 mt-0.5">
            Real-time server-side predictive analysis correlating multi-stream biome metrics.
          </p>
        </div>

        {/* Neural processing states */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setEcoViewMode(!ecoViewMode)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium font-mono cursor-pointer transition ${
              ecoViewMode 
                ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400" 
                : "bg-gray-950 border-gray-800 text-gray-400 hover:text-gray-300"
            }`}
            title="Toggle Human Battery (Eco) Optimization mode"
          >
            <Zap className={`h-3.5 w-3.5 ${ecoViewMode ? "animate-pulse" : ""}`} />
            {ecoViewMode ? "Human Eco Mode Active" : "Normal Power"}
          </button>

          <button
            onClick={onRefresh}
            disabled={loading}
            className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs px-3 py-1.5 rounded-lg transition disabled:opacity-40 cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            Analyze Logs
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Ecological Biome Rating Card (Eco Score / Body battery) */}
        <div className="lg:col-span-1 rounded-xl border border-gray-800 bg-gray-950/80 p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-xs font-mono text-gray-400 mb-2">
              <span>BIOME Stamina CAPABILITY</span>
              <span>{score}% Efficient</span>
            </div>
            
            <div className="flex items-end gap-3 mt-4">
              <span className="text-5xl font-mono font-bold tracking-tight text-white">{score}</span>
              <div className="mb-1">
                <span className={`inline-flex px-1.5 py-0.5 rounded text-[10px] font-mono leading-none ${
                  score >= 80 
                    ? "bg-emerald-500/10 text-emerald-400" 
                    : score >= 60 
                      ? "bg-amber-500/10 text-amber-400" 
                      : "bg-red-500/10 text-red-400"
                }`}>
                  {score >= 80 ? "Optimal Base" : score >= 60 ? "Moderate Load" : "High Strain / Low Power"}
                </span>
                <span className="block text-[10px] text-gray-500 mt-1">physiological capacity</span>
              </div>
            </div>

            {/* Custom Interactive Battery visual */}
            <div className="w-full bg-gray-800 rounded-full h-2.5 mt-5 overflow-hidden">
              <div 
                className={`h-full rounded-full transition-all duration-500 ${
                  score >= 80 
                    ? "bg-emerald-500" 
                    : score >= 60 
                      ? "bg-amber-500" 
                      : "bg-red-500 animate-pulse"
                }`}
                style={{ width: `${score}%` }}
              />
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 text-center">
              <div className="bg-gray-900/50 p-2.5 rounded-lg border border-gray-800/80">
                <span className="text-[10px] text-gray-400 block uppercase tracking-wider">Sleep quality</span>
                <span className="text-sm font-semibold text-gray-200">{state.sleep.quality}/10</span>
              </div>
              <div className="bg-gray-900/50 p-2.5 rounded-lg border border-gray-800/80">
                <span className="text-[10px] text-gray-400 block uppercase tracking-wider font-sans">Hydration Target</span>
                <span className="text-sm font-semibold text-gray-200">{Math.round((state.water.current / state.water.target) * 100)}%</span>
              </div>
            </div>
          </div>

          <div className="mt-5 text-[11px] text-gray-400 leading-relaxed border-t border-gray-800/60 pt-3">
            <span className="font-semibold text-indigo-400">Biome Advice:</span> {
              ecoViewMode 
                ? "Physical energy drain is set to minimal operations. Focus purely on deep thermal wind-downs, continuous sip hydration, and low heart rate movements."
                : "Active operations verified. Ensure nutrition profile matches daily active calorie burn offsets immediately."
            }
          </div>
        </div>

        {/* Dynamic Insight Response container */}
        <div className="lg:col-span-2 space-y-4">
          {loading ? (
            <div className="h-full flex flex-col items-center justify-center py-10 text-center">
              <RefreshCw className="h-8 w-8 text-indigo-500 animate-spin mb-3" />
              <p className="text-sm font-medium text-gray-300">Synchronizing physical records with neural parser...</p>
              <p className="text-xs text-gray-500 mt-1">Requesting localized advice from Gemini medical model</p>
            </div>
          ) : insights ? (
            <div className="space-y-4 font-sans text-sm">
              
              {/* Summary and Highlights */}
              <div className="rounded-xl bg-gray-950/40 border border-gray-800 p-5">
                <div className="flex items-start gap-2.5">
                  <Brain className="h-5 w-5 text-indigo-400 mt-0.5 flex-shrink-0" />
                  <div>
                    <h4 className="font-semibold text-gray-200">Clinical Correlative Summary</h4>
                    <p className="mt-1 text-gray-300 text-xs leading-relaxed">{insights.summary}</p>
                  </div>
                </div>

                {insights.positiveHighlights.length > 0 && (
                  <div className="mt-4 pt-3 border-t border-gray-800/60">
                    <span className="text-xs font-semibold text-emerald-400 uppercase tracking-widest block mb-2">Verified Accomplishments</span>
                    <ul className="space-y-1 text-xs text-gray-400">
                      {insights.positiveHighlights.map((hl, k) => (
                        <li key={k} className="flex items-start gap-1.5">
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 mt-0.5 flex-shrink-0" />
                          <span>{hl}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Alert & Action blocks */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* Critical Concerns / Warnings */}
                <div className="rounded-xl bg-red-950/20 border border-red-900/30 p-4">
                  <div className="flex items-center gap-1.5 text-red-400 mb-2.5">
                    <AlertTriangle className="h-4 w-4" />
                    <span className="font-bold text-xs uppercase tracking-wider">Alerts & Wear Indicators</span>
                  </div>
                  {insights.criticalAlerts.length > 0 ? (
                    <ul className="space-y-1.5 text-xs text-red-300/90 list-inside list-disc">
                      {insights.criticalAlerts.map((alt, i) => (
                        <li key={i}>{alt}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-xs text-gray-400">Biological levels within healthy parameters. No critical issues reported.</p>
                  )}
                </div>

                {/* Personalized actionable adjustments */}
                <div className="rounded-xl bg-indigo-950/10 border border-indigo-900/30 p-4">
                  <div className="flex items-center gap-1.5 text-indigo-400 mb-2.5">
                    <Zap className="h-4 w-4" />
                    <span className="font-bold text-xs uppercase tracking-wider">Actionable Target Adjustments</span>
                  </div>
                  <ul className="space-y-1.5 text-xs text-indigo-200/90">
                    {insights.actionablePlan.map((plan, i) => (
                      <li key={i} className="flex items-start gap-1.5">
                        <ChevronRight className="h-3.5 w-3.5 text-indigo-500 mt-0.5 flex-shrink-0" />
                        <span>{plan}</span>
                      </li>
                    ))}
                  </ul>
                </div>

              </div>

              {/* Physical Power Optimizer / Eco score Advice block */}
              <div className="rounded-xl bg-emerald-950/10 border border-emerald-900/30 p-4">
                <div className="flex items-center gap-1.5 text-emerald-400 mb-1.5">
                  <Moon className="h-4 w-4" />
                  <span className="font-bold text-xs uppercase tracking-wider">Optimized Energy Consumption Strategy</span>
                </div>
                <p className="text-xs text-gray-300 leading-relaxed font-sans">{insights.ecoScoreAdvice}</p>
              </div>

            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center py-12 text-center border border-dashed border-gray-800 rounded-xl bg-gray-950/30">
              <Sparkles className="h-10 w-10 text-indigo-500/40 mb-3 animate-pulse" />
              <p className="text-sm font-medium text-gray-400">No telemetry log analysis created today.</p>
              <p className="text-xs text-gray-500 mt-1 max-w-xs">
                Log meals, water daily milestones, and exercises, then tab "Analyze Logs" to sync with Gemini.
              </p>
              <button
                onClick={onRefresh}
                className="mt-4 inline-flex items-center gap-1.5 bg-indigo-950/60 border border-indigo-800 hover:bg-indigo-900 text-indigo-400 font-semibold text-xs px-3.5 py-1.5 rounded-lg transition cursor-pointer"
              >
                Trigger Machine Analytics
              </button>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
