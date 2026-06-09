import { useState, FormEvent } from "react";
import { Fingerprint, Lock, ShieldCheck, KeyRound, AlertCircle, User, Award, Calendar } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface BiometricCoverProps {
  pin: string;
  isLocked: boolean;
  onUnlock: () => void;
  onRegister: (name: string, age: number, pin: string) => void;
  setupMode: boolean;
  userName?: string;
}

export default function BiometricCover({
  pin,
  isLocked,
  onUnlock,
  onRegister,
  setupMode,
  userName,
}: BiometricCoverProps) {
  const [enteredPin, setEnteredPin] = useState("");
  const [isScanning, setIsScanning] = useState(false);
  const [scanSuccess, setScanSuccess] = useState(false);
  const [errorText, setErrorText] = useState("");
  
  // Registration Form Attributes
  const [regName, setRegName] = useState("");
  const [regAge, setRegAge] = useState(28);
  const [newPinValue, setNewPinValue] = useState("");
  const [confirmPinValue, setConfirmPinValue] = useState("");
  const [fingerprintEnrolled, setFingerprintEnrolled] = useState(false);
  const [isEnrollingFinger, setIsEnrollingFinger] = useState(false);

  const handleKeyPress = (num: string) => {
    setErrorText("");
    if (enteredPin.length < 4) {
      const updated = enteredPin + num;
      setEnteredPin(updated);
      if (updated === pin) {
        setScanSuccess(true);
        setTimeout(() => {
          onUnlock();
          setEnteredPin("");
          setScanSuccess(false);
        }, 800);
      } else if (updated.length === 4) {
        setTimeout(() => {
          setErrorText("Incorrect secure PIN code. Try again.");
          setEnteredPin("");
        }, 200);
      }
    }
  };

  const handleFingerprintScan = () => {
    if (isScanning || scanSuccess) return;
    setIsScanning(true);
    setErrorText("");
    
    // Simulate biometric matching delay
    setTimeout(() => {
      setIsScanning(false);
      setScanSuccess(true);
      setTimeout(() => {
        onUnlock();
        setScanSuccess(false);
      }, 700);
    }, 1200);
  };

  const enrollUserFingerprint = () => {
    if (isEnrollingFinger) return;
    setIsEnrollingFinger(true);
    setErrorText("");

    setTimeout(() => {
      setIsEnrollingFinger(false);
      setFingerprintEnrolled(true);
    }, 1500);
  };

  const handlePinSetup = (e: FormEvent) => {
    e.preventDefault();
    setErrorText("");

    if (!regName.trim()) {
      setErrorText("A clinical username/alias is required for registration.");
      return;
    }
    if (regName.trim().length < 3) {
      setErrorText("Username must be at least 3 characters long.");
      return;
    }
    if (newPinValue.length !== 4 || isNaN(Number(newPinValue))) {
      setErrorText("Passcode PIN must be exactly 4 numeric digits.");
      return;
    }
    if (newPinValue !== confirmPinValue) {
      setErrorText("PIN credentials do not match. Please verify.");
      return;
    }
    if (!fingerprintEnrolled) {
      setErrorText("Please tap the biometric scanner below to link physical credentials.");
      return;
    }

    onRegister(regName.trim(), Number(regAge), newPinValue);
    setNewPinValue("");
    setConfirmPinValue("");
    setRegName("");
    setFingerprintEnrolled(false);
  };

  if (!isLocked) return null;

  return (
    <div id="biometric-cover" className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-gray-950 px-4 select-none">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(59,130,246,0.06)_0%,transparent_70%)] animate-pulse" />
      
      <div className="relative w-full max-w-lg rounded-2xl border border-gray-800 bg-gray-900/90 p-6 sm:p-8 shadow-2xl backdrop-blur-xl">
        {setupMode ? (
          <div className="text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-indigo-500/10 text-indigo-400">
              <KeyRound className="h-7 w-7" />
            </div>
            <h2 className="text-xl font-bold font-sans text-gray-100 tracking-tight">Vigor Biosystem Verification Setup</h2>
            <p className="mt-1 text-xs text-gray-400 max-w-sm mx-auto">
              Please register your core credential profile to seed local encrypted storage. No data departs this machine.
            </p>

            <form onSubmit={handlePinSetup} className="mt-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-left text-xs font-semibold text-gray-400 mb-1 flex items-center gap-1">
                    <User className="h-3.5 w-3.5 text-indigo-400" />
                    Medical Username / Alias
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={20}
                    placeholder="e.g. Alexis Vance"
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    className="w-full rounded-lg border border-gray-800 bg-gray-950 px-3 py-2 text-xs text-indigo-200 placeholder-gray-600 focus:border-indigo-500 focus:ring-0"
                  />
                </div>

                <div>
                  <label className="block text-left text-xs font-semibold text-gray-400 mb-1 flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5 text-indigo-400" />
                    Age Profile (years)
                  </label>
                  <input
                    type="number"
                    required
                    min={12}
                    max={120}
                    value={regAge}
                    onChange={(e) => setRegAge(Number(e.target.value))}
                    className="w-full rounded-lg border border-gray-800 bg-gray-950 px-3 py-2 text-xs text-indigo-200 focus:border-indigo-500 focus:ring-0"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-left text-xs font-semibold text-gray-400 mb-1">Set Secure 4-Digit PIN</label>
                  <input
                    type="password"
                    placeholder="••••"
                    maxLength={4}
                    value={newPinValue}
                    onChange={(e) => setNewPinValue(e.target.value.replace(/\D/g, ""))}
                    className="w-full rounded-lg border border-gray-800 bg-gray-950 px-3 py-2 text-center text-lg tracking-[0.4em] text-white focus:border-indigo-500 focus:ring-0 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-left text-xs font-semibold text-gray-400 mb-1">Confirm Security PIN</label>
                  <input
                    type="password"
                    placeholder="••••"
                    maxLength={4}
                    value={confirmPinValue}
                    onChange={(e) => setConfirmPinValue(e.target.value.replace(/\D/g, ""))}
                    className="w-full rounded-lg border border-gray-800 bg-gray-950 px-3 py-2 text-center text-lg tracking-[0.4em] text-white focus:border-indigo-500 focus:ring-0 font-mono"
                  />
                </div>
              </div>

              {/* Biometric Scanning Enroll Widget */}
              <div className="p-3 bg-gray-950/70 border border-gray-850 rounded-xl flex flex-col items-center">
                <span className="text-[10px] uppercase font-mono font-bold text-gray-400 tracking-wider mb-2">Simulated Fingerprint Enrollment</span>
                <button
                  type="button"
                  onClick={enrollUserFingerprint}
                  className={`relative flex h-16 w-16 items-center justify-center rounded-xl border transition ${
                    fingerprintEnrolled 
                    ? "border-emerald-500 bg-emerald-500/10 text-emerald-400"
                    : isEnrollingFinger
                      ? "border-amber-500 bg-amber-500/15 text-amber-300 animate-pulse"
                      : "border-gray-850 hover:border-indigo-500 text-gray-500 hover:text-indigo-400 cursor-pointer"
                  }`}
                >
                  <Fingerprint className="h-9 w-9" />
                  {isEnrollingFinger && (
                    <span className="absolute bottom-1 text-[8px] font-mono font-bold bg-amber-500/20 text-amber-300 px-1 py-0.2 rounded">Enrolling</span>
                  )}
                  {fingerprintEnrolled && (
                    <span className="absolute -top-1.5 -right-1.5 bg-emerald-500 text-white rounded-full p-0.5 text-[8px] leading-none">✓</span>
                  )}
                </button>
                <p className="text-[10px] text-gray-500 mt-1.5 text-center leading-normal">
                  {fingerprintEnrolled 
                    ? "Biometric credentials successfully aligned to your profile lock." 
                    : isEnrollingFinger 
                      ? "Capturing biometric node ridges... hold still." 
                      : "Tap to simulate secure local fingerprint scanner scan"}
                </p>
              </div>

              {errorText && (
                <div className="flex items-center gap-1.5 text-xs text-red-400 justify-center">
                  <AlertCircle className="h-3.5 w-3.5" />
                  <span>{errorText}</span>
                </div>
              )}

              <button
                type="submit"
                className="w-full rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white py-2.5 text-sm font-semibold transition"
              >
                Assemble Secure Profile & Lock
              </button>
            </form>
          </div>
        ) : (
          <div className="text-center animate-[fadeIn_0.3s_ease-out]">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-indigo-500/10 text-indigo-400">
              {scanSuccess ? <ShieldCheck className="h-6 w-6" /> : <Lock className="h-5 w-5 text-gray-400" />}
            </div>
            
            <h2 className="text-lg font-bold font-sans text-gray-100">Secure Privacy Vault</h2>
            <p className="mt-0.5 text-xs text-gray-400 px-4">
              {userName ? (
                <span>Welcome back, <strong className="text-indigo-400 font-semibold">{userName}</strong>. Verify identity to decrypt your clinical biofeedback metrics.</span>
              ) : (
                <span>Vigor is protecting your physical biometric files. Authenticate to proceed.</span>
              )}
            </p>

            {/* Simulated Fingerprint Interaction Area */}
            <div className="mt-8 flex flex-col items-center">
              <button
                onClick={handleFingerprintScan}
                className={`group relative flex h-24 w-24 items-center justify-center rounded-2xl border transition-all duration-300 cursor-pointer ${
                  scanSuccess 
                  ? "border-emerald-500 bg-emerald-500/25 text-emerald-400 scale-95" 
                  : isScanning 
                    ? "border-amber-500 bg-amber-500/10 text-amber-400 ring-4 ring-amber-500/20" 
                    : "border-gray-800 bg-gray-950 text-gray-400 hover:border-indigo-500/50 hover:text-indigo-400"
                }`}
              >
                <Fingerprint className={`h-12 w-12 ${isScanning ? "animate-pulse" : "group-hover:scale-105 transition-transform text-indigo-400"}`} />
                {isScanning && (
                  <span className="absolute inset-x-2 bottom-2 h-1 bg-amber-500 rounded animate-[bounce_1.5s_infinite]" />
                )}
              </button>
              <span className="mt-2 text-xs text-gray-400">
                {scanSuccess ? "Identity Clear" : isScanning ? "Analyzing Core Ridge Pattern..." : "Tap Fingerprint to Simulate Biometric Login"}
              </span>
            </div>

            <div className="my-6 flex items-center justify-between gap-2 px-1">
              <div className="h-px flex-1 bg-gray-850" />
              <span className="text-[10px] uppercase tracking-wider text-gray-500 font-mono">OR ENTER SECURE PIN</span>
              <div className="h-px flex-1 bg-gray-850" />
            </div>

            {/* PIN Numeric Display Bubble Tracker */}
            <div className="flex justify-center gap-4 mb-4">
              {[0, 1, 2, 3].map((idx) => (
                <div
                  key={idx}
                  className={`h-3 w-3 rounded-full border transition-all duration-205 ${
                    enteredPin.length > idx
                      ? "border-indigo-400 bg-indigo-400 shadow-[0_0_8px_rgba(129,140,248,0.5)]"
                      : "border-gray-700 bg-transparent"
                  }`}
                />
              ))}
            </div>

            {errorText && (
              <div className="text-xs text-red-400 mb-3 font-medium flex items-center gap-1 justify-center">
                <AlertCircle className="h-3.5 w-3.5" />
                <span>{errorText}</span>
              </div>
            )}

            {/* 3x4 PIN Numeric Pad */}
            <div className="mx-auto grid w-56 grid-cols-3 gap-3">
              {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((num) => (
                <button
                  key={num}
                  onClick={() => handleKeyPress(num)}
                  className="flex h-12 w-12 items-center justify-center rounded-full border border-gray-850 bg-transparent text-gray-200 font-medium font-mono text-lg transition hover:bg-gray-800 hover:text-white cursor-pointer"
                >
                  {num}
                </button>
              ))}
              <button
                onClick={() => setEnteredPin("")}
                className="col-span-1 flex h-12 w-12 items-center justify-center rounded-full text-xs text-gray-500 hover:text-gray-300 transition cursor-pointer"
              >
                Clear
              </button>
              <button
                onClick={() => handleKeyPress("0")}
                className="flex h-12 w-12 items-center justify-center rounded-full border border-gray-850 bg-transparent text-gray-200 font-medium font-mono text-lg transition hover:bg-gray-800 hover:text-white cursor-pointer"
              >
                0
              </button>
              <button
                onClick={onUnlock}
                className="col-span-1 flex h-12 w-12 items-center justify-center rounded-full text-xs text-indigo-400 hover:text-indigo-300 font-medium transition cursor-pointer"
              >
                Skip
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

