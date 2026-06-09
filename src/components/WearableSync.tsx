import { useState } from "react";
import { Cpu, Smartphone, RefreshCw, CheckCircle, Wifi, WifiOff, AlertCircle } from "lucide-react";
import { WearableDevice, HealthState } from "../types";

interface WearableSyncProps {
  wearables: WearableDevice[];
  onSyncDevice: (id: string, simulatedSteps: number, simulatedCal: number) => void;
  onDisconnectDevice: (id: string) => void;
  privacyMaskOn: boolean;
  offlineMode: boolean;
}

export default function WearableSync({
  wearables,
  onSyncDevice,
  onDisconnectDevice,
  privacyMaskOn,
  offlineMode,
}: WearableSyncProps) {
  const [syncingId, setSyncingId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const simulateSync = (device: WearableDevice) => {
    if (offlineMode) {
      setErrorMessage("Devices cannot sync over cloud channels in Offline Mode. Deactivate Offline Mode to synchronize.");
      setTimeout(() => setErrorMessage(null), 3500);
      return;
    }

    setSyncingId(device.id);
    setErrorMessage(null);

    // Simulate standard fitness sync duration
    setTimeout(() => {
      // Create random healthy telemetry drift
      const addedSteps = Math.floor(Math.random() * 2500) + 1200;
      const addedCalories = Math.floor(addedSteps * 0.04) + 50; 
      
      onSyncDevice(device.id, addedSteps, addedCalories);
      setSyncingId(null);
    }, 1200);
  };

  const maskValue = (value: string | number) => {
    return privacyMaskOn ? "••••" : value;
  };

  return (
    <div id="wearable-sync" className="rounded-xl border border-gray-800 bg-gray-900/30 p-5 backdrop-blur-md">
      <div className="flex items-center justify-between border-b border-gray-800 pb-3 mb-4">
        <div>
          <h3 className="text-sm font-bold text-gray-200 flex items-center gap-1.5">
            <Cpu className="h-4 w-4 text-emerald-400" />
            Seamless Wearable Integrations
          </h3>
          <p className="text-[11px] text-gray-400 mt-0.5">
            Simulate secure IoT data feeds and health platforms pipeline activity.
          </p>
        </div>

        <div className="flex items-center gap-1 text-[10px] uppercase font-mono font-bold">
          {offlineMode ? (
            <span className="text-amber-500 flex items-center gap-1 bg-amber-500/10 px-2 py-0.5 rounded">
              <WifiOff className="h-3 w-3" /> Offline Mode
            </span>
          ) : (
            <span className="text-emerald-400 flex items-center gap-1 bg-emerald-500/10 px-2 py-0.5 rounded animate-pulse">
              <Wifi className="h-3 w-3" /> Live Sync Active
            </span>
          )}
        </div>
      </div>

      {errorMessage && (
        <div className="mb-4 flex items-start gap-2 rounded-lg bg-amber-500/10 border border-amber-500/20 p-3 text-xs text-amber-300">
          <AlertCircle className="h-4 w-4 flex-shrink-0 mt-0.5 text-amber-400" />
          <span>{errorMessage}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {wearables.map((device) => {
          const isConnected = device.status === "connected";
          const isCurrentSyncing = syncingId === device.id;

          return (
            <div
              key={device.id}
              className={`rounded-lg border p-3.5 flex flex-col justify-between transition ${
                isConnected
                  ? "bg-gray-900/60 border-emerald-500/30"
                  : "bg-gray-950/40 border-gray-800/80 hover:border-gray-800"
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-gray-200 flex items-center gap-1.5">
                    <Smartphone className={`h-4 w-4 ${isConnected ? "text-emerald-400" : "text-gray-500"}`} />
                    {device.name}
                  </span>
                  
                  <span className={`inline-flex px-1.5 py-0.5 rounded text-[9px] uppercase font-mono leading-none ${
                    isConnected
                      ? "bg-emerald-500/15 text-emerald-400"
                      : "bg-gray-800 text-gray-500"
                  }`}>
                    {isConnected ? "Linked" : "Disconnected"}
                  </span>
                </div>

                {isConnected && (
                  <div className="mt-3.5 grid grid-cols-3 gap-2 border-t border-gray-800/40 pt-3 text-left">
                    <div>
                      <span className="block text-[9px] text-gray-500 uppercase font-mono">Steps logged</span>
                      <span className="text-xs font-mono font-semibold text-gray-200">
                        {maskValue(device.stepsCount.toLocaleString())}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[9px] text-gray-500 uppercase font-mono">Active burn</span>
                      <span className="text-xs font-mono font-semibold text-gray-200">
                        {maskValue(device.caloriesBurned)} kcal
                      </span>
                    </div>
                    <div>
                      <span className="block text-[9px] text-gray-500 uppercase font-mono">Avg Pulse</span>
                      <span className="text-xs font-mono font-semibold text-gray-200">
                        {maskValue(device.heartRateAverage)} bpm
                      </span>
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-4 flex items-center justify-between gap-2 text-xs border-t border-gray-800/40 pt-2.5">
                <span className="text-[10px] text-gray-500 font-mono">
                  {isConnected ? `Sync ${device.lastSync}` : "No link"}
                </span>

                <div className="flex items-center gap-2">
                  {isConnected ? (
                    <>
                      <button
                        onClick={() => simulateSync(device)}
                        disabled={isCurrentSyncing}
                        className="flex items-center gap-1 bg-gray-800 hover:bg-gray-700 text-gray-200 transition px-2.5 py-1 rounded text-[11px] font-medium disabled:opacity-40 cursor-pointer"
                        title="Simulate Bluetooth sync trigger"
                      >
                        <RefreshCw className={`h-3 w-3 ${isCurrentSyncing ? "animate-spin text-emerald-400" : ""}`} />
                        {isCurrentSyncing ? "Refreshing" : "Sync"}
                      </button>
                      <button
                        onClick={() => onDisconnectDevice(device.id)}
                        className="text-red-400 hover:text-red-300 transition text-[11px] font-semibold cursor-pointer"
                      >
                        Unlink
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={() => onSyncDevice(device.id, 0, 0)}
                      className="bg-emerald-600 hover:bg-emerald-500 text-white transition px-2.5 py-1 rounded text-[11px] font-medium cursor-pointer"
                    >
                      Connect Sync
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
