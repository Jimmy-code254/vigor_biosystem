import { useState, useEffect, FormEvent } from "react";
import { Heart, Activity, ActivityIcon, Plus, AlertCircle, RefreshCw } from "lucide-react";

interface TelemetryStats {
  bpm: number;
  sys: number;
  dia: number;
  spo2: number;
}

interface HeartTelemetryProps {
  privacyMaskOn: boolean;
  powerSaverMode: boolean;
  onLogTelemetryAlert: (msg: string, type: "info" | "alert") => void;
}

export default function HeartTelemetry({
  privacyMaskOn,
  powerSaverMode,
  onLogTelemetryAlert,
}: HeartTelemetryProps) {
  const [telemetry, setTelemetry] = useState<TelemetryStats>({
    bpm: 72,
    sys: 118,
    dia: 76,
    spo2: 99,
  });

  const [customBpm, setCustomBpm] = useState("");
  const [customBp, setCustomBp] = useState("");
  const [customO2, setCustomO2] = useState("");
  const [showLogModal, setShowLogModal] = useState(false);
  const [isScanning, setIsScanning] = useState(false);

  // Periodic drift simulating dynamic sensor feed
  useEffect(() => {
    if (powerSaverMode) return; // Prevent CPU calculations in ECO Saver

    const interval = setInterval(() => {
      setTelemetry((prev) => {
        // Safe natural random drift
        const bpmDrift = Math.random() > 0.5 ? 1 : -1;
        const newBpm = Math.max(50, Math.min(180, prev.bpm + (Math.random() > 0.7 ? bpmDrift : 0)));
        const spo2Drift = Math.random() > 0.85 ? (Math.random() > 0.5 ? 1 : -1) : 0;
        const newSpo2 = Math.max(95, Math.min(100, prev.spo2 + spo2Drift));

        return {
          ...prev,
          bpm: newBpm,
          spo2: newSpo2,
        };
      });
    }, 4000);

    return () => clearInterval(interval);
  }, [powerSaverMode]);

  const handleSimulateSync = () => {
    setIsScanning(true);
    setTimeout(() => {
      setIsScanning(false);
      const randomBpm = Math.floor(Math.random() * (95 - 65 + 1)) + 65;
      const randomSys = Math.floor(Math.random() * (132 - 110 + 1)) + 110;
      const randomDia = Math.floor(Math.random() * (85 - 72 + 1)) + 72;
      const randomOxygen = Math.floor(Math.random() * (100 - 97 + 1)) + 97;

      setTelemetry({
        bpm: randomBpm,
        sys: randomSys,
        dia: randomDia,
        spo2: randomOxygen,
      });

      onLogTelemetryAlert(`Integrated wearable patch synchronised. Real-time BPM baseline mapped to ${randomBpm}.`, "info");
    }, 1200);
  };

  const handleManualLogSubmit = (e: FormEvent) => {
    e.preventDefault();
    const parsedBpm = Number(customBpm);
    const splitBp = customBp.split("/");
    const parsedSys = Number(splitBp[0]);
    const parsedDia = Number(splitBp[1]);
    const parsedO2 = Number(customO2);

    if (isNaN(parsedBpm) || parsedBpm < 30 || parsedBpm > 220) {
      onLogTelemetryAlert("Incorrect input: Heart Rate must reside between 30 and 220 BPM.", "alert");
      return;
    }
    if (isNaN(parsedSys) || isNaN(parsedDia) || parsedSys < 50 || parsedDia < 30) {
      onLogTelemetryAlert("Incorrect Blood Pressure string. Must match format 'SYS/DIA' (e.g. 120/80).", "alert");
      return;
    }
    if (isNaN(parsedO2) || parsedO2 < 80 || parsedO2 > 100) {
      onLogTelemetryAlert("Oxygen Saturation SpO2 must fall between 80% and 100%.", "alert");
      return;
    }

    setTelemetry({
      bpm: parsedBpm,
      sys: parsedSys,
      dia: parsedDia,
      spo2: parsedO2,
    });

    onLogTelemetryAlert(`Physician clinical vitals mapped: HR ${parsedBpm} BPM | BP ${parsedSys}/${parsedDia} mmHg | SpO2 ${parsedO2}%.`, "info");
    
    // Reset form
    setCustomBpm("");
    setCustomBp("");
    setCustomO2("");
    setShowLogModal(false);
  };

  // Determine hazard level based on cardiac values
  const getBpmStatus = () => {
    if (telemetry.bpm > 100) return { text: "Tachycardia Alert", color: "text-red-400 border-red-500/20 bg-red-950/20" };
    if (telemetry.bpm < 55) return { text: "Bradycardia Baseline", color: "text-amber-400 border-amber-500/20 bg-amber-950/20" };
    return { text: "Normal Sinus Rhythm", color: "text-emerald-400 border-emerald-500/20 bg-emerald-950/20" };
  };

  const bpmStatus = getBpmStatus();

  return (
    <div id="vigor-vital-telemetry" className="rounded-xl border border-gray-800 bg-gray-900/20 p-5 backdrop-blur-sm space-y-4">
      <div className="flex items-center justify-between border-b border-gray-850 pb-3">
        <div>
          <h3 className="text-sm font-bold text-gray-200 flex items-center gap-1.5">
            <Activity className="h-4.5 w-4.5 text-rose-500 animate-[bounce_1.5s_infinite]" />
            Clinical Cardiovascular Telemetry
          </h3>
          <p className="text-xs text-gray-400 mt-0.5">Continuous pulse diagnostics and vascular pressure dynamics.</p>
        </div>

        <button
          onClick={handleSimulateSync}
          disabled={isScanning}
          className="bg-gray-950 hover:bg-gray-900 border border-gray-850 hover:border-gray-800 text-[10px] sm:text-xs font-mono px-2.5 py-1.5 rounded-lg text-gray-300 flex items-center gap-1.5 cursor-pointer disabled:opacity-55"
        >
          <RefreshCw className={`h-3 w-3 ${isScanning ? "animate-spin text-rose-400" : "text-gray-400"}`} />
          <span>{isScanning ? "Scanning Patch..." : "Sync Sensors"}</span>
        </button>
      </div>

      {/* Realtime ECG Path Animation */}
      <div className="relative h-14 bg-black/60 border border-gray-850 rounded-lg overflow-hidden flex items-center shrink-0">
        <div className="absolute left-3 top-2 text-[8px] font-mono tracking-widest text-gray-500 uppercase font-bold select-none">
          Live Biosimilar Electrocardiogram
        </div>
        
        {powerSaverMode ? (
          <div className="absolute inset-0 flex items-center justify-center text-xs font-mono text-gray-650">
            [ECG visualizer idle in OLED Power Saver Mode]
          </div>
        ) : (
          <svg className="w-full h-12 stroke-rose-500 fill-none" viewBox="0 0 400 50">
            {/* Real pulse path animation */}
            <path
              strokeWidth="2.5"
              strokeDasharray="600"
              strokeDashoffset="0"
              d="M 0 25 L 60 25 L 70 25 L 80 10 L 90 40 L 100 25 L 110 25 L 170 25 L 180 25 L 190 5 L 200 45 L 210 25 L 220 25 L 300 25 L 310 25 L 320 0 L 330 50 L 340 25 L 350 25 L 400 25"
            >
              <animate
                attributeName="stroke-dashoffset"
                values="600;0"
                dur={`${Math.max(0.6, 120 / telemetry.bpm)}s`}
                repeatCount="indefinite"
              />
            </path>
          </svg>
        )}
      </div>

      {/* Stats Readout */}
      <div className="grid grid-cols-3 gap-3">
        {/* BPM Card */}
        <div className="bg-gray-950/70 border border-gray-900 rounded-lg p-3 text-center relative group">
          <span className="block text-[9px] text-gray-500 font-mono uppercase tracking-wider font-bold">Heart Rate</span>
          <span className="text-2xl font-mono font-bold text-gray-100 flex items-center justify-center mt-1">
            {privacyMaskOn ? "•••" : telemetry.bpm} 
            <span className="text-xs text-rose-500 ml-0.5 font-bold animate-[pulse_1s_infinite]">BPM</span>
          </span>
          <span className={`mt-1.5 block text-[8px] border font-mono rounded px-1 max-w-full truncate ${bpmStatus.color}`}>
            {bpmStatus.text}
          </span>
        </div>

        {/* BP Card */}
        <div className="bg-gray-950/70 border border-gray-900 rounded-lg p-3 text-center">
          <span className="block text-[9px] text-gray-500 font-mono uppercase tracking-wider font-bold">Pressure</span>
          <span className="text-2xl font-mono font-bold text-gray-100 flex items-center justify-center mt-1">
            {privacyMaskOn ? "•••" : `${telemetry.sys}/${telemetry.dia}`}
            <span className="text-[10px] text-indigo-400 ml-1">BP</span>
          </span>
          <span className="mt-1.5 block text-[8px] font-mono text-gray-500 bg-gray-900 py-1 rounded">
            Target: &lt;120/80 mmHg
          </span>
        </div>

        {/* SpO2 Card */}
        <div className="bg-gray-950/70 border border-gray-900 rounded-lg p-3 text-center">
          <span className="block text-[9px] text-gray-500 font-mono uppercase tracking-wider font-bold">Oxygen SpO2</span>
          <span className="text-2xl font-mono font-bold text-emerald-400 flex items-center justify-center mt-1">
            {privacyMaskOn ? "•••" : telemetry.spo2}
            <span className="text-xs text-emerald-500/80 ml-0.5 font-bold">%</span>
          </span>
          <span className="mt-1.5 block text-[8px] font-mono text-emerald-500 bg-emerald-500/10 py-1 rounded font-bold">
            Optimal Saturation
          </span>
        </div>
      </div>

      {/* Manual Entry Form drawer */}
      <div className="pt-2">
        {showLogModal ? (
          <form onSubmit={handleManualLogSubmit} className="p-3 bg-gray-950 border border-gray-850 rounded-xl space-y-3 animate-[fadeIn_0.2s_ease-out]">
            <span className="block text-[10px] font-bold uppercase text-indigo-400 font-mono">Manual Telemetry Log Input</span>
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-[8px] text-gray-500 uppercase font-bold mb-0.5">BPM</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 72"
                  value={customBpm}
                  onChange={(e) => setCustomBpm(e.target.value)}
                  className="w-full bg-black border border-gray-800 rounded px-2 py-1 text-xs text-white focus:border-rose-500 font-mono"
                />
              </div>

              <div>
                <label className="block text-[8px] text-gray-500 uppercase font-bold mb-0.5">BP (SYS/DIA)</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 120/80"
                  value={customBp}
                  onChange={(e) => setCustomBp(e.target.value)}
                  className="w-full bg-black border border-gray-800 rounded px-2 py-1 text-xs text-white focus:border-indigo-500 font-mono"
                />
              </div>

              <div>
                <label className="block text-[8px] text-gray-500 uppercase font-bold mb-0.5">SpO2 (%)</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 99"
                  value={customO2}
                  onChange={(e) => setCustomO2(e.target.value)}
                  className="w-full bg-black border border-gray-800 rounded px-2 py-1 text-xs text-white focus:border-emerald-500 font-mono"
                />
              </div>
            </div>

            <div className="flex gap-2 justify-end pt-1">
              <button
                type="button"
                onClick={() => setShowLogModal(false)}
                className="text-gray-500 hover:text-gray-300 text-[10px] px-2 py-1 transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="bg-indigo-600 hover:bg-indigo-500 text-white text-[10px] px-3 py-1.5 rounded transition font-bold"
              >
                Log Medical Values
              </button>
            </div>
          </form>
        ) : (
          <button
            onClick={() => setShowLogModal(true)}
            className="w-full border border-dashed border-gray-850 hover:border-gray-700 p-2 text-center text-xs text-gray-450 hover:text-gray-300 rounded-lg transition py-2 cursor-pointer font-medium"
          >
            + Add Manual Biofeedback Vitals Log
          </button>
        )}
      </div>
    </div>
  );
}
