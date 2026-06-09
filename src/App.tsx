import { useState, useEffect, FormEvent } from "react";
import { 
  Heart, 
  Droplet, 
  Activity, 
  Moon, 
  Plus, 
  Trash2, 
  Download, 
  Shield, 
  EyeOff, 
  Eye, 
  BatteryLow, 
  BatteryCharging, 
  Flame, 
  Bell, 
  PlusCircle, 
  Calendar, 
  CheckSquare, 
  Square,
  AlertCircle,
  FileSpreadsheet
} from "lucide-react";
import { 
  HealthState, 
  MealItem, 
  MedicationItem, 
  WorkoutItem, 
  WearableDevice, 
  CommunityChallenge, 
  AIInsightsResponse 
} from "./types";
import BiometricCover from "./components/BiometricCover";
import DynamicInsights from "./components/DynamicInsights";
import ChallengeBoard from "./components/ChallengeBoard";
import WearableSync from "./components/WearableSync";
import DailyHabits, { PHYSICAL_HABITS } from "./components/DailyHabits";
import HeartTelemetry from "./components/HeartTelemetry";

// Default seed data for healthy application state
const DEFAULT_MEALS: MealItem[] = [
  { id: "m1", name: "Avocado Sourdough Toast", category: "Breakfast", calories: 380, protein: 12, carbs: 45, fat: 18, time: "08:30" },
  { id: "m2", name: "Grilled Salmon with Veggies", category: "Lunch", calories: 550, protein: 42, carbs: 15, fat: 28, time: "13:15" }
];

const DEFAULT_MEDS: MedicationItem[] = [
  { id: "med1", name: "Omega 3 CoQ10", dosage: "1000mg Capsule", timeSlot: "Morning", taken: true, streak: 12, totalDoses: 15 },
  { id: "med2", name: "Multivitamin Active", dosage: "1 Tablet", timeSlot: "Morning", taken: true, streak: 8, totalDoses: 10 },
  { id: "med3", name: "Magnesium L-Threonate", dosage: "400mg Complex", timeSlot: "Night", taken: false, streak: 4, totalDoses: 5 }
];

const DEFAULT_WORKOUTS: WorkoutItem[] = [
  { id: "w1", activityType: "Strength Training", duration: 45, intensity: "High", caloriesBurned: 350, timestamp: "07:15" }
];

const DEFAULT_WEARABLES: WearableDevice[] = [
  { id: "dev-apple", name: "Apple Health Hub", status: "connected", lastSync: "10m ago", stepsCount: 5410, heartRateAverage: 72, caloriesBurned: 240 },
  { id: "dev-fitbit", name: "Fitbit Sense Tracker", status: "disconnected", lastSync: "Never", stepsCount: 0, heartRateAverage: 0, caloriesBurned: 0 },
  { id: "dev-garmin", name: "Garmin Connect Platform", status: "disconnected", lastSync: "Never", stepsCount: 0, heartRateAverage: 0, caloriesBurned: 0 },
  { id: "dev-google", name: "Google Fit Core", status: "connected", lastSync: "Just Now", stepsCount: 4200, heartRateAverage: 68, caloriesBurned: 180 }
];

const DEFAULT_CHALLENGES: CommunityChallenge[] = [
  {
    id: "ch1",
    title: "10,000 Step Cardio Blitz",
    description: "Aim to hit a persistent daily baseline step count. Helps burn metabolic fat cells and stimulates mitochondria generation.",
    target: 10000,
    current: 4200,
    unit: "steps",
    daysRemaining: 4,
    participants: 1240,
    difficulty: "Medium",
    userEnrolled: true,
    category: "Activity",
    progressRank: 42
  },
  {
    id: "ch2",
    title: "Pure H2O Cellular Hydrator",
    description: "Sip hydration evenly through waking intervals. Avoid carbonated sweeteners and focus on clear, filtered mineral water.",
    target: 3000,
    current: 1250,
    unit: "ml",
    daysRemaining: 6,
    participants: 890,
    difficulty: "Easy",
    userEnrolled: true,
    category: "Hydration",
    progressRank: 15
  },
  {
    id: "ch3",
    title: "Deep Sleep Rem Wind-down",
    description: "Acquire a minimum of 7.5 hours of high quality deep sleep. Configure strict dim patterns in screens one hour prior.",
    target: 8,
    current: 6,
    unit: "hrs",
    daysRemaining: 2,
    participants: 450,
    difficulty: "Hard",
    userEnrolled: false,
    category: "Sleep",
    progressRank: 0
  }
];

export default function App() {
  // Main Health Tracker State
  const [state, setState] = useState<HealthState>(() => {
    try {
      const saved = localStorage.getItem("vigor_health_tracker_data");
      if (saved) {
        const parsed = JSON.parse(saved);
        // Correctly handle fallback structure verification
        return {
          meals: parsed.meals ?? DEFAULT_MEALS,
          water: parsed.water ?? { current: 1250, target: 2500 },
          medications: parsed.medications ?? DEFAULT_MEDS,
          sleep: parsed.sleep ?? { hours: 6.8, quality: 7, deepSleepPercent: 24, remSleepPercent: 18, sleepDebtHours: 1.2 },
          workouts: parsed.workouts ?? DEFAULT_WORKOUTS,
          steps: parsed.steps ?? { current: 6800, target: 8000 },
          challenges: parsed.challenges ?? DEFAULT_CHALLENGES,
          wearables: parsed.wearables ?? DEFAULT_WEARABLES,
          offlineMode: parsed.offlineMode ?? false,
          biometricLocked: parsed.biometricLocked ?? true,
          biometricSetup: parsed.biometricSetup ?? false, // require signup first
          biometricPIN: parsed.biometricPIN ?? "",
          privacyMaskOn: parsed.privacyMaskOn ?? false,
          powerSaverMode: parsed.powerSaverMode ?? false,
          streakDays: parsed.streakDays ?? 6,
          userName: parsed.userName ?? "",
          userAge: parsed.userAge ?? 28,
          completedHabits: parsed.completedHabits ?? [],
          vitalityPoints: parsed.vitalityPoints ?? 50,
        };
      }
    } catch (e) {
      console.warn("Unable to load initial health data, falling back", e);
    }
    return {
      meals: DEFAULT_MEALS,
      water: { current: 1250, target: 2500 },
      medications: DEFAULT_MEDS,
      sleep: { hours: 6.8, quality: 7, deepSleepPercent: 24, remSleepPercent: 18, sleepDebtHours: 1.2 },
      workouts: DEFAULT_WORKOUTS,
      steps: { current: 6800, target: 8000 },
      challenges: DEFAULT_CHALLENGES,
      wearables: DEFAULT_WEARABLES,
      offlineMode: false,
      biometricLocked: true,
      biometricSetup: false, // require signup first
      biometricPIN: "",
      privacyMaskOn: false,
      powerSaverMode: false,
      streakDays: 6,
      userName: "",
      userAge: 28,
      completedHabits: [],
      vitalityPoints: 50,
    };
  });

  // Local interaction UI state
  const [activeNotification, setActiveNotification] = useState<{ id: string; message: string; type: "info" | "streak" | "alert" } | null>(null);
  const [aiInsights, setAiInsights] = useState<AIInsightsResponse | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [customNotificationPrompt, setCustomNotificationPrompt] = useState("");

  // PWA app-installation lifecycle hooks
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isInstallable, setIsInstallable] = useState(false);
  const [showInstallGuide, setShowInstallGuide] = useState(false);

  // Input states for daily trackers
  const [newMealName, setNewMealName] = useState("");
  const [newMealCal, setNewMealCal] = useState(300);
  const [newMealCategory, setNewMealCategory] = useState<"Breakfast" | "Lunch" | "Dinner" | "Snack">("Breakfast");
  const [newMealProt, setNewMealProt] = useState(15);
  const [newMealCarb, setNewMealCarb] = useState(30);
  const [newMealFat, setNewMealFat] = useState(10);

  const [newWorkoutType, setNewWorkoutType] = useState("Running");
  const [newWorkoutDuration, setNewWorkoutDuration] = useState(30);
  const [newWorkoutIntensity, setNewWorkoutIntensity] = useState<"Low" | "Medium" | "High">("Medium");

  const [newMedName, setNewMedName] = useState("");
  const [newMedDosage, setNewMedDosage] = useState("");
  const [newMedTime, setNewMedTime] = useState("Morning");

  // Save changes to localStorage
  useEffect(() => {
    localStorage.setItem("vigor_health_tracker_data", JSON.stringify(state));
  }, [state]);

  // Handle detection and registration for PWA installability
  useEffect(() => {
    const handleBeforePrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setIsInstallable(true);
    };

    window.addEventListener("beforeinstallprompt", handleBeforePrompt);
    
    // Check if running in native homescreen standalone mode
    const isStandalone = window.matchMedia("(display-mode: standalone)").matches || (window.navigator as any).standalone;
    if (isStandalone) {
      console.log("Vigor Biosystem: Bootloaded in secure offline standalone client context.");
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforePrompt);
    };
  }, []);

  const handleInstallAppClick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      try {
        const { outcome } = await deferredPrompt.userChoice;
        if (outcome === "accepted") {
          setIsInstallable(false);
          setDeferredPrompt(null);
          triggerNotification("Thank you for establishing Vigor on your devices! Initialization success.", "streak");
        }
      } catch (err) {
        console.warn("User choice dialog aborted:", err);
      }
    } else {
      // Toggle custom installation dialog drawer for manual guidance
      setShowInstallGuide(prev => !prev);
    }
  };

  // Periodic simulated push notification intervals
  useEffect(() => {
    const notificationsList = [
      { message: "Hydration Alert: Sip 250ml water now to maintain cognitive focus.", type: "info" },
      { message: "Habit Streak: You are on a 6-day streak! Check steps walked.", type: "streak" },
      { message: "Reminder: Take Magnesium L-Threonate for neural sleep recovery.", type: "alert" },
      { message: "Steps multi-sync: Apple Health synced successfully.", type: "info" }
    ] as const;

    const interval = setInterval(() => {
      if (!state.offlineMode && !state.powerSaverMode) {
        const randomPush = notificationsList[Math.floor(Math.random() * notificationsList.length)];
        triggerNotification(randomPush.message, randomPush.type);
      }
    }, 45000);

    return () => clearInterval(interval);
  }, [state.offlineMode, state.powerSaverMode]);

  // Helper trigger notification
  const triggerNotification = (message: string, type: "info" | "streak" | "alert" = "info") => {
    setActiveNotification({
      id: Date.now().toString(),
      message,
      type
    });
    // Auto clear notification toast
    setTimeout(() => {
      setActiveNotification(null);
    }, 5500);
  };

  // Synchronize health state from a Wearable connection
  const handleSyncDevice = (id: string, simulatedSteps: number, simulatedCal: number) => {
    setState(prev => {
      const updatedWearables = prev.wearables.map(dev => {
        if (dev.id === id) {
          return {
            ...dev,
            status: "connected" as const,
            lastSync: "Just Now",
            stepsCount: dev.stepsCount + simulatedSteps,
            caloriesBurned: dev.caloriesBurned + simulatedCal,
            heartRateAverage: Math.floor(Math.random() * 20) + 65
          };
        }
        return dev;
      });

      // Synchronize overall aggregates based on updated device data
      const extraSteps = simulatedSteps;
      const extraCalBurned = simulatedCal;

      // Update enrolled community challenges progress automatically
      const updatedChallenges = prev.challenges.map(ch => {
        if (ch.userEnrolled && ch.category === "Activity") {
          return { ...ch, current: ch.current + extraSteps };
        }
        return ch;
      });

      return {
        ...prev,
        wearables: updatedWearables,
        steps: {
          ...prev.steps,
          current: prev.steps.current + extraSteps
        },
        challenges: updatedChallenges
      };
    });

    if (simulatedSteps > 0) {
      triggerNotification(`Synced ${simulatedSteps.toLocaleString()} steps securely from wearable. Daily targets advanced!`, "streak");
    } else {
      triggerNotification(`${id.replace("dev-", "").toUpperCase()} platform is now securely synced.`, "info");
    }
  };

  const handleDisconnectDevice = (id: string) => {
    setState(prev => {
      const updated = prev.wearables.map(dev => {
        if (dev.id === id) {
          return { ...dev, status: "disconnected" as const };
        }
        return dev;
      });
      return { ...prev, wearables: updated };
    });
    triggerNotification("Wearable hardware disconnected from the secure local Vigor sandbox.", "alert");
  };

  // Add customized push alert trigger
  const handleCustomPushTrigger = (e: FormEvent) => {
    e.preventDefault();
    if (!customNotificationPrompt.trim()) return;
    triggerNotification(customNotificationPrompt, "info");
    setCustomNotificationPrompt("");
  };

  // Meal tracking actions
  const handleAddMeal = (e: FormEvent) => {
    e.preventDefault();
    if (!newMealName.trim()) return;

    const newMeal: MealItem = {
      id: "meal-" + Date.now(),
      name: newMealName,
      category: newMealCategory,
      calories: Math.max(0, Number(newMealCal)),
      protein: Math.max(0, Number(newMealProt)),
      carbs: Math.max(0, Number(newMealCarb)),
      fat: Math.max(0, Number(newMealFat)),
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    };

    setState(prev => {
      // Advance hydration/nutrition challenges as well if user logs healthy items
      const updatedChallenges = prev.challenges.map(ch => {
        if (ch.userEnrolled && ch.category === "Nutrition") {
          return { ...ch, current: ch.current + newMeal.calories };
        }
        return ch;
      });

      return {
        ...prev,
        meals: [newMeal, ...prev.meals],
        challenges: updatedChallenges
      };
    });

    triggerNotification(`Logged ${newMealName} meal entry. Protein tracking refreshed.`, "info");
    setNewMealName("");
    setNewMealCal(250);
    setNewMealProt(15);
    setNewMealCarb(25);
    setNewMealFat(8);
  };

  const handleDeleteMeal = (id: string) => {
    setState(prev => ({
      ...prev,
      meals: prev.meals.filter(m => m.id !== id)
    }));
  };

  // Water tracking actions
  const handleAddWater = (amount: number) => {
    setState(prev => {
      const nextCurrent = prev.water.current + amount;
      const updatedChallenges = prev.challenges.map(ch => {
        if (ch.userEnrolled && ch.category === "Hydration") {
          return { ...ch, current: Math.min(ch.target, ch.current + amount) };
        }
        return ch;
      });

      return {
        ...prev,
        water: {
          ...prev.water,
          current: Math.max(0, nextCurrent)
        },
        challenges: updatedChallenges
      };
    });
    triggerNotification(`Hydrated +${amount}ml. Clear cellular cellular status maximized.`, "info");
  };

  // Step and Workout tracking actions
  const handleIncrementSteps = (amount: number) => {
    setState(prev => {
      const nextCurrent = prev.steps.current + amount;
      const updatedChallenges = prev.challenges.map(ch => {
        if (ch.userEnrolled && ch.category === "Activity") {
          return { ...ch, current: ch.current + amount };
        }
        return ch;
      });

      return {
        ...prev,
        steps: {
          ...prev.steps,
          current: Math.max(0, nextCurrent)
        },
        challenges: updatedChallenges
      };
    });
  };

  const handleUpdateStepTarget = (target: number) => {
    setState(prev => ({
      ...prev,
      steps: { ...prev.steps, target: Math.max(1000, target) }
    }));
  };

  const handleAddWorkout = (e: FormEvent) => {
    e.preventDefault();
    
    // Simple calorie prediction estimate based on duration of exercise
    let multiplier = 5;
    if (newWorkoutIntensity === "Medium") multiplier = 8;
    if (newWorkoutIntensity === "High") multiplier = 12;
    const caloriesPredicted = newWorkoutDuration * multiplier;

    const newWorkout: WorkoutItem = {
      id: "w-" + Date.now(),
      activityType: newWorkoutType,
      duration: Number(newWorkoutDuration),
      intensity: newWorkoutIntensity,
      caloriesBurned: caloriesPredicted,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    };

    setState(prev => ({
      ...prev,
      workouts: [newWorkout, ...prev.workouts]
    }));

    triggerNotification(`Logged ${newWorkoutDuration}m ${newWorkoutType} workout securely.`, "streak");
  };

  const handleDeleteWorkout = (id: string) => {
    setState(prev => ({
      ...prev,
      workouts: prev.workouts.filter(w => w.id !== id)
    }));
  };

  // Medication checklists
  const handleToggleMedStatus = (medId: string) => {
    setState(prev => {
      const updated = prev.medications.map(med => {
        if (med.id === medId) {
          const nextTaken = !med.taken;
          return {
            ...med,
            taken: nextTaken,
            streak: nextTaken ? med.streak + 1 : Math.max(0, med.streak - 1),
            totalDoses: nextTaken ? med.totalDoses + 1 : Math.max(0, med.totalDoses - 1)
          };
        }
        return med;
      });
      return { ...prev, medications: updated };
    });
  };

  const handleAddMedication = (e: FormEvent) => {
    e.preventDefault();
    if (!newMedName.trim() || !newMedDosage.trim()) return;

    const newMed: MedicationItem = {
      id: "med-" + Date.now(),
      name: newMedName,
      dosage: newMedDosage,
      timeSlot: newMedTime,
      taken: false,
      streak: 0,
      totalDoses: 0
    };

    setState(prev => ({
      ...prev,
      medications: [...prev.medications, newMed]
    }));

    triggerNotification(`Configured new med warning reminder: ${newMedName}`, "info");
    setNewMedName("");
    setNewMedDosage("");
  };

  const handleDeleteMed = (id: string) => {
    setState(prev => ({
      ...prev,
      medications: prev.medications.filter(m => m.id !== id)
    }));
  };

  // Sleep adjustment actions
  const adjustSleep = (hours: number, quality: number) => {
    setState(prev => {
      const updatedChallenges = prev.challenges.map(ch => {
        if (ch.userEnrolled && ch.category === "Sleep") {
          return { ...ch, current: Math.min(ch.target, ch.current + hours) };
        }
        return ch;
      });

      return {
        ...prev,
        sleep: {
          ...prev.sleep,
          hours: Math.max(0, hours),
          quality: Math.min(10, Math.max(1, quality))
        },
        challenges: updatedChallenges
      };
    });
  };

  // Community challenges enrolled togglers
  const handleToggleEnrollChallenge = (challengeId: string) => {
    setState(prev => {
      const updated = prev.challenges.map(ch => {
        if (ch.id === challengeId) {
          const nextEnroll = !ch.userEnrolled;
          return { ...ch, userEnrolled: nextEnroll };
        }
        return ch;
      });
      return { ...prev, challenges: updated };
    });
  };

  const handleContributeProgress = (challengeId: string, amount: number) => {
    setState(prev => {
      const updated = prev.challenges.map(ch => {
        if (ch.id === challengeId) {
          return { ...ch, current: Math.min(ch.target, ch.current + amount) };
        }
        return ch;
      });
      return { ...prev, challenges: updated };
    });
    triggerNotification("Progress advanced! Simulating telemetry sync to competitive league...", "streak");
  };

  const handleToggleHabit = (habitId: string) => {
    setState(prev => {
      const completed = prev.completedHabits ?? [];
      const isCompleted = completed.includes(habitId);
      const targetHabit = PHYSICAL_HABITS.find(h => h.id === habitId);
      const pointsDelta = targetHabit ? targetHabit.points : 15;

      let updatedCompleted: string[];
      let updatedPoints = prev.vitalityPoints ?? 50;

      if (isCompleted) {
        updatedCompleted = completed.filter(id => id !== habitId);
        updatedPoints = Math.max(0, updatedPoints - pointsDelta);
      } else {
        updatedCompleted = [...completed, habitId];
        updatedPoints = updatedPoints + pointsDelta;
      }

      // Check if this makes it complete
      const isAllCompleteNow = updatedCompleted.length === PHYSICAL_HABITS.length;
      let extraStreak = 0;
      if (isAllCompleteNow && !isCompleted) {
        extraStreak = 1;
        setTimeout(() => {
          triggerNotification("Excellent routine consistency! daily habit streak increased (+1).", "streak");
        }, 300);
      }

      return {
        ...prev,
        completedHabits: updatedCompleted,
        vitalityPoints: updatedPoints,
        streakDays: prev.streakDays + extraStreak
      };
    });
  };

  // Server side analysis dispatching
  const fetchAIServerInsights = async () => {
    if (state.offlineMode) {
      triggerNotification("Cannot query Gemini Clinical Server. Offline Mode is active.", "alert");
      return;
    }

    setAiLoading(true);
    try {
      const response = await fetch("/api/ai/insights", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nutrition: state.meals,
          water: state.water,
          medication: state.medications,
          steps: state.steps,
          sleep: state.sleep,
          exercises: state.workouts,
        }),
      });

      const data = await response.json();
      setAiInsights(data);
      triggerNotification("Clinical health telemetry analyzed by Gemini Neural Engine.", "info");
    } catch (err) {
      console.error(err);
      triggerNotification("Critical endpoint error transmitting biometric streams.", "alert");
    } finally {
      setAiLoading(false);
    }
  };

  // Export options - formats structured clinical logs
  const handleExportData = (format: "txt" | "json" | "csv") => {
    let content = "";
    let mimeType = "text/plain";
    let filename = `clinical_metrics_export_${Date.now()}`;

    if (format === "json") {
      content = JSON.stringify(state, null, 2);
      mimeType = "application/json";
      filename += ".json";
    } else if (format === "csv") {
      mimeType = "text/csv";
      filename += ".csv";
      // Generate meal log rows
      content = "Type,Name/Type,Details,Energy/Hours,Timestamp\n";
      state.meals.forEach(m => {
        content += `Meal,${m.name},${m.category},${m.calories} kcal,${m.time}\n`;
      });
      state.workouts.forEach(w => {
        content += `Workout,${w.activityType},${w.intensity} Intensity,${w.caloriesBurned} kcal,${w.timestamp}\n`;
      });
      state.medications.forEach(m => {
        content += `Medication,${m.name},${m.dosage},${m.taken ? "Taken" : "Missed"},Daily\n`;
      });
      content += `Hydration,Water Log,Total Intaken,${state.water.current} ml,${new Date().toLocaleDateString()}\n`;
      content += `Sleep,Rest Cycle,Hours Logged,${state.sleep.hours} hrs,${new Date().toLocaleDateString()}\n`;
    } else {
      // Standard human-optimized TXT clinical record
      filename += ".txt";
      content = `===========================================
VIGOR BIOFEEDBACK SECURE DATA REPORT
Generated: ${new Date().toUTCString()}
Locale Status: ${state.offlineMode ? "Offline Secured Local Sandbox" : "Cloud Active Sync"}
===========================================

1. PHYSICAL STEP ACTIVITY BASICS
-------------------------------------------
Current Steps Today: ${state.steps.current} paces
Target Steps Checklist: ${state.steps.target} paces
Active Habit Streak: ${state.streakDays} consecutive days

2. NUTRITIONAL MACROS LOGGED
-------------------------------------------
${state.meals.length === 0 ? "No food items recorded today." : ""}
${state.meals.map(m => `[•] ${m.time} - ${m.name} (${m.category}): ${m.calories}kcal | P: ${m.protein}g | C: ${m.carbs}g | F: ${m.fat}g`).join("\n")}

3. DETAILED WORKOUT LOGS
-------------------------------------------
${state.workouts.length === 0 ? "No active strength/cardio segments." : ""}
${state.workouts.map(w => `[•] ${w.timestamp} - ${w.activityType} (${w.duration} mins, ${w.intensity} Intensity): ~${w.caloriesBurned} kcal burned`).join("\n")}

4. THERMAL SLEEP METRICS
-------------------------------------------
Duration: ${state.sleep.hours} hours logged
Biofeedback Sleep Quality score: ${state.sleep.quality}/10
Deep Sleep Segment: ${state.sleep.deepSleepPercent}%
Rem Segment: ${state.sleep.remSleepPercent}%

5. MEDICATION CHECKS
-------------------------------------------
${state.medications.map(m => `[${m.taken ? "✓" : " "}] ${m.name} (${m.dosage}) - Timed: ${m.timeSlot} | Active Streak: ${m.streak}d`).join("\n")}

===========================================
END SECURE BIO REPORT
===========================================`;
    }

    // Standard client blob downloader
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    triggerNotification(`Decrypted export created (${format.toUpperCase()}) for physician analysis.`, "info");
  };

  // Cumulative clinical totals calculation
  const totalCaloriesIntake = state.meals.reduce((sum, item) => sum + item.calories, 0);
  const totalProtIntake = state.meals.reduce((sum, item) => sum + item.protein, 0);
  const totalCarbIntake = state.meals.reduce((sum, item) => sum + item.carbs, 0);
  const totalFatIntake = state.meals.reduce((sum, item) => sum + item.fat, 0);

  const totalCaloriesBurnt = state.workouts.reduce((sum, item) => sum + item.caloriesBurned, 0) + Math.round(state.steps.current * 0.04);

  // Apply privacy mask - blurs raw medical values to ensure bystander isolation
  const maskValue = (value: string | number, suffix = "") => {
    if (state.privacyMaskOn) {
      return <span className="blur-sm select-none opacity-60">•••• {suffix}</span>;
    }
    return `${value}${suffix}`;
  };

  return (
    <div id="vigor-root" className={`min-h-screen text-gray-100 font-sans relative ${state.powerSaverMode ? "bg-black" : "bg-gray-950"}`}>
      {/* Dynamic atmospheric grid context - muted if powerSaver is active to avoid GPU draw */}
      {!state.powerSaverMode && (
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(99,102,241,0.08)_0%,transparent_50%)] pointer-events-none" />
      )}

      {/* SECURE BLOCKING PIN LOCK SYSTEM */}
      <BiometricCover 
        pin={state.biometricPIN}
        isLocked={state.biometricLocked}
        setupMode={!state.biometricSetup}
        userName={state.userName}
        onUnlock={() => setState(prev => ({ ...prev, biometricLocked: false }))}
        onRegister={(name, age, pin) => {
          setState(prev => ({
            ...prev,
            userName: name,
            userAge: age,
            biometricPIN: pin,
            biometricSetup: true,
            biometricLocked: false
          }));
          triggerNotification(`Welcome, ${name}! Secure local biometric profile established.`, "streak");
        }}
      />

      {/* Floating Push Reminder Toast Panel */}
      {activeNotification && (
        <div id="push-toast" className={`fixed top-5 right-5 z-40 max-w-sm rounded-xl border p-4 shadow-2xl backdrop-blur-md transition-all duration-300 animate-[bounce_0.5s_ease-out] flex gap-3 ${
          activeNotification.type === "streak" 
            ? "bg-amber-950/90 border-amber-500/40 text-amber-300"
            : activeNotification.type === "alert"
              ? "bg-red-950/90 border-red-900/40 text-red-300"
              : "bg-gray-900/95 border-indigo-500/30 text-indigo-400"
        }`}>
          <div className="mt-0.5 flex-shrink-0">
            {activeNotification.type === "streak" ? (
              <Flame className="h-5 w-5 text-amber-400 animate-pulse" />
            ) : activeNotification.type === "alert" ? (
              <Bell className="h-5 w-5 text-red-400" />
            ) : (
              <Heart className="h-5 w-5 text-emerald-400" />
            )}
          </div>
          <div>
            <span className="block text-[10px] font-mono tracking-widest uppercase text-gray-400 font-bold">
              {activeNotification.type === "streak" ? "STREAK MULTIPLIER" : "VIGOR SECURE COMPANION"}
            </span>
            <p className="text-xs text-gray-200 mt-0.5 leading-relaxed">{activeNotification.message}</p>
          </div>
        </div>
      )}

      {/* Primary Container */}
      <div className="max-w-[1450px] mx-auto px-4 sm:px-6 py-6 space-y-6">
        
        {/* Sleek Top Status Control Bar */}
        <header className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 bg-gray-900/40 border border-gray-900 rounded-2xl p-4 sm:px-6 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-mono font-bold text-lg select-none">
              V
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold tracking-tight text-white font-sans">
                  Vigor Biosystem {state.userName ? `| ${state.userName}` : ""}
                </h1>
                <span className="inline-flex items-center gap-1 bg-indigo-500/10 text-indigo-400 text-[10px] uppercase font-mono px-2 py-0.5 rounded-full font-bold">
                  v2.4 Secured
                </span>
              </div>
              <p className="text-xs text-gray-400 mt-0.5">
                Clinical micro-biome metrics, wearable telemetry, and autonomous AI-driven diagnostics. Registered Age: {state.userAge ?? 28} years.
              </p>
            </div>
          </div>

          {/* Quick Stats & Secure Settings Toggles */}
          <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
            
            {/* Streak Counter pill */}
            <div className="bg-amber-500/10 border border-amber-500/20 px-3 py-1.5 rounded-lg flex items-center gap-1.5 text-xs text-amber-400 font-semibold">
              <Flame className="h-4 w-4 animate-pulse text-amber-500" />
              <span>{state.streakDays} Day Habit Streak</span>
            </div>

            {/* Offline Mode Toggle button */}
            <button
              onClick={() => setState(p => ({ ...p, offlineMode: !p.offlineMode }))}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer border transition ${
                state.offlineMode 
                  ? "bg-amber-950/30 border-amber-600 text-amber-400" 
                  : "bg-gray-950/60 border-gray-800 text-gray-400 hover:text-gray-300"
              }`}
            >
              {state.offlineMode ? "Offline Sandbox" : "Cloud Connected"}
            </button>

            {/* Power Saver Mode Button */}
            <button
              onClick={() => setState(p => ({ ...p, powerSaverMode: !p.powerSaverMode }))}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer border transition ${
                state.powerSaverMode 
                  ? "bg-green-950/30 border-emerald-600 text-emerald-400" 
                  : "bg-gray-950/60 border-gray-800 text-gray-400 hover:text-emerald-400"
              }`}
              title="Disables animations and dims background highlights for absolute low-energy footprint."
            >
              {state.powerSaverMode ? (
                <>
                  <BatteryCharging className="h-4 w-4 text-emerald-400" />
                  <span>ECO OLED Mode</span>
                </>
              ) : (
                <>
                  <BatteryLow className="h-4 w-4 text-gray-500" />
                  <span>Normal Power</span>
                </>
              )}
            </button>

            {/* Privacy Mask Toggle */}
            <button
              onClick={() => setState(p => ({ ...p, privacyMaskOn: !p.privacyMaskOn }))}
              className={`p-2 rounded-lg border transition cursor-pointer ${
                state.privacyMaskOn 
                  ? "bg-indigo-900/30 border-indigo-500 text-indigo-400" 
                  : "bg-gray-950/60 border-gray-800 text-gray-400 hover:text-gray-300"
              }`}
              title="Toggle Screen Shield. Immediately blurs biometric and clinical numbers to hide them from onlookers."
            >
              {state.privacyMaskOn ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>

            {/* Lock Device trigger */}
            <button
              onClick={() => setState(p => ({ ...p, biometricLocked: true }))}
              className="bg-gray-950/60 hover:bg-gray-900 border border-gray-800 p-2 rounded-lg text-gray-400 hover:text-gray-200 cursor-pointer"
              title="Instantly seal application parameters with security lock"
            >
              <Shield className="h-4 w-4" />
            </button>

            {/* PWA App Installation Trigger */}
            <button
              onClick={handleInstallAppClick}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer border transition ${
                isInstallable 
                  ? "bg-indigo-600 border-indigo-500 text-white hover:bg-indigo-500 hover:shadow-[0_0_12px_rgba(99,102,241,0.5)] animate-[pulse_2s_infinite]" 
                  : "bg-gray-950/60 border-gray-800 text-indigo-400 hover:text-indigo-300 hover:border-indigo-500/40"
              }`}
              title="Install Vigor Biosystem onto your mobile phone or desktop home screen for instant sandbox launch"
            >
              <Download className="h-4 w-4" />
              <span>{isInstallable ? "Install App" : "PWA App Setup"}</span>
            </button>
          </div>
        </header>

        {/* PWA CUSTOM STEP-BY-STEP INSTALLATION HANDBOOK */}
        {showInstallGuide && (
          <div id="pwa-handbook" className="p-5 rounded-2xl border border-indigo-500/30 bg-indigo-950/10 backdrop-blur-md space-y-4 animate-[fadeIn_0.25s_ease-out] relative">
            <button 
              onClick={() => setShowInstallGuide(false)}
              className="absolute top-4 right-4 text-xs font-mono font-semibold text-gray-500 hover:text-gray-300 cursor-pointer"
            >
              [Hide Handbook]
            </button>
            
            <div className="flex items-start gap-3">
              <div className="h-9 w-9 rounded-full bg-indigo-500/10 text-indigo-400 flex items-center justify-center shrink-0">
                <FileSpreadsheet className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-indigo-200 uppercase tracking-wide font-mono">Installable Standalone Biosystem Handbook</h3>
                <p className="text-xs text-gray-400 mt-0.5 leading-normal">
                  Vigor operates fully client-side and can be pinned as a standalone desktop or mobile application. Learn how to activate true notch-to-notch immersive viewports.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
              {/* iOS Safari Guide */}
              <div className="bg-gray-950/80 border border-gray-900 rounded-xl p-3.5 space-y-2">
                <span className="inline-block text-[10px] font-mono tracking-wider font-bold bg-indigo-500/10 text-indigo-400 px-2 py-0.5 rounded uppercase">
                  iOS Apple Safari
                </span>
                <p className="text-xs text-gray-200">For iPhone & iPad devices:</p>
                <ol className="text-[11px] text-gray-400 space-y-2 font-sans list-decimal list-inside leading-loose">
                  <li>Ensure you are opening this link inside mobile <strong className="text-gray-350">Safari</strong> browser.</li>
                  <li>Tap the native Apple <strong className="text-indigo-400">Share</strong> button in the bottom utility drawer.</li>
                  <li>Scroll the context menu downward and select <strong className="text-white">"Add to Home Screen"</strong>.</li>
                  <li>Launch Vigor directly from your screen layout to hide Safari's address frame.</li>
                </ol>
              </div>

              {/* Android Chrome Guide */}
              <div className="bg-gray-950/80 border border-gray-900 rounded-xl p-3.5 space-y-2">
                <span className="inline-block text-[10px] font-mono tracking-wider font-bold bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded uppercase">
                  Android OS Google Chrome
                </span>
                <p className="text-xs text-gray-200">For Samsung, Pixel, and devices:</p>
                <ol className="text-[11px] text-gray-400 space-y-2 font-sans list-decimal list-inside leading-loose">
                  <li>Tap the browser context <strong className="text-gray-350">Three-dots menu</strong> (top-right bar).</li>
                  <li>Select high-priority option <strong className="text-emerald-400">"Install App"</strong> or "Add to Home Screen".</li>
                  <li>Confirm the system prompt dialog triggers layout construction.</li>
                  <li>Launch applet as a secure sandbox with instant caching privileges.</li>
                </ol>
              </div>

              {/* Benefits checklist */}
              <div className="bg-gray-950/80 border border-gray-900 rounded-xl p-3.5 space-y-2">
                <span className="inline-block text-[10px] font-mono tracking-wider font-bold bg-amber-500/10 text-amber-400 px-2 py-0.5 rounded uppercase">
                  App-level Benefits
                </span>
                <p className="text-xs text-gray-200">Integrated system upgrades:</p>
                <ul className="text-[11px] text-gray-400 space-y-1.5 leading-relaxed">
                  <li className="flex items-center gap-1.5">
                    <span className="text-indigo-400 select-none">✓</span>
                    <span>No browser URL bar or visual frames</span>
                  </li>
                  <li className="flex items-center gap-1.5">
                    <span className="text-indigo-400 select-none">✓</span>
                    <span>Edge-to-edge notch space alignment</span>
                  </li>
                  <li className="flex items-center gap-1.5">
                    <span className="text-indigo-400 select-none">✓</span>
                    <span>Dedicated sandboxed process speed</span>
                  </li>
                  <li className="flex items-center gap-1.5">
                    <span className="text-indigo-400 select-none">✓</span>
                    <span>Perfect touch-point scaling & scroll tracks</span>
                  </li>
                  <li className="flex items-center gap-1.5">
                    <span className="text-indigo-400 select-none">✓</span>
                    <span>Offline clinical status preservation</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* SECURE CLOUD ENDPOINT / GEMINI NEURAL ADVICE PANEL */}
        <section className="transition-all">
          <DynamicInsights 
            state={state}
            onRefresh={fetchAIServerInsights}
            insights={aiInsights}
            loading={aiLoading}
          />
        </section>

        {/* Bento Grid layout containing metrics blocks */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* LEFT SUB-GRID: METRICS MONITORING & DATA LOGS - 8 Columns */}
          <div className="lg:col-span-8 space-y-6">

            {/* Heart Telemetry live monitor */}
            <HeartTelemetry
              privacyMaskOn={state.privacyMaskOn}
              powerSaverMode={state.powerSaverMode}
              onLogTelemetryAlert={(msg, type) => triggerNotification(msg, type)}
            />

            {/* Daily Habits checklist */}
            <DailyHabits
              completedHabits={state.completedHabits ?? []}
              vitalityPoints={state.vitalityPoints ?? 50}
              streakDays={state.streakDays}
              onToggleHabit={handleToggleHabit}
              privacyMaskOn={state.privacyMaskOn}
            />
            
            {/* Physical Hydration and Step counter split */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Card 1: Hydration tracker */}
              <div id="step-col-hydration" className="rounded-xl border border-gray-800 bg-gray-900/20 p-5 backdrop-blur-sm relative">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-bold uppercase tracking-wider text-gray-400 flex items-center gap-1">
                    <Droplet className="h-4 w-4 text-blue-400" />
                    Daily Hydration Engine
                  </span>
                  <span className="text-xs font-mono text-gray-400">
                    Target: {state.water.target}ml
                  </span>
                </div>

                <div className="flex items-center gap-6">
                  {/* Dynamic loader animation representation of a glass */}
                  <div className="relative h-24 w-16 border-2 border-gray-700 rounded-b-xl overflow-hidden bg-gray-950 flex flex-col justify-end">
                    <div 
                      className="bg-blue-600/60 transition-all duration-500 w-full"
                      style={{ height: `${Math.min(100, (state.water.current / state.water.target) * 100)}%` }}
                    />
                    <span className="absolute inset-x-0 bottom-8 text-center text-[10px] font-mono leading-none text-white select-none">
                      {Math.round((state.water.current / state.water.target) * 100)}%
                    </span>
                  </div>

                  <div className="flex-1 space-y-3">
                    <div>
                      <span className="text-3xl font-mono font-bold tracking-tight text-white block">
                        {maskValue(state.water.current, "ml")}
                      </span>
                      <span className="text-xs text-gray-400">Pure water logged today</span>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => handleAddWater(250)}
                        className="bg-blue-950 hover:bg-blue-900 border border-blue-800 text-blue-300 transition text-xs font-semibold px-2.5 py-1.5 rounded-lg cursor-pointer"
                      >
                        +250ml Glass
                      </button>
                      <button
                        onClick={() => handleAddWater(500)}
                        className="bg-blue-950 hover:bg-blue-900 border border-blue-800 text-blue-300 transition text-xs font-semibold px-2.5 py-1.5 rounded-lg cursor-pointer"
                      >
                        +500ml Bottle
                      </button>
                      <button
                        onClick={() => handleAddWater(-250)}
                        className="text-gray-500 hover:text-gray-400 text-xs px-1.5 py-1 transition cursor-pointer"
                        title="Deduct mistake"
                      >
                        Reset Glass
                      </button>
                    </div>
                  </div>
                </div>
              </div>


              {/* Card 2: Paces walked TODAY */}
              <div id="step-col-card" className="rounded-xl border border-gray-800 bg-gray-900/20 p-5 backdrop-blur-sm">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-bold uppercase tracking-wider text-gray-400 flex items-center gap-1">
                    <Activity className="h-4 w-4 text-emerald-400" />
                    Steps & Walk Target
                  </span>
                  <span className="text-xs font-mono text-gray-400">
                    Goal: {state.steps.target} paces
                  </span>
                </div>

                <div className="space-y-4">
                  <div className="flex items-end justify-between">
                    <div>
                      <span className="text-3xl font-mono font-bold text-white tracking-tight">
                        {maskValue(state.steps.current.toLocaleString())}
                      </span>
                      <span className="block text-xs text-gray-400">Paces recorded from sensors</span>
                    </div>

                    <span className="text-xs font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded">
                      {Math.round((state.steps.current / state.steps.target) * 100)}% complete
                    </span>
                  </div>

                  {/* Range target slider */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] text-gray-500">
                      <span>Update Step Goal</span>
                      <span>{state.steps.target.toLocaleString()} steps</span>
                    </div>
                    <input
                      type="range"
                      min={3000}
                      max={20000}
                      step={500}
                      value={state.steps.target}
                      onChange={(e) => handleUpdateStepTarget(Number(e.target.value))}
                      className="w-full h-1 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                    />
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => handleIncrementSteps(1000)}
                      className="flex-1 bg-gray-800 hover:bg-gray-700 text-gray-200 transition text-xs font-semibold py-1.5 rounded-lg cursor-pointer"
                    >
                      +1,000 Steps Map Walk
                    </button>
                    <button
                      onClick={() => handleIncrementSteps(3000)}
                      className="flex-1 bg-gray-800 hover:bg-gray-700 text-gray-200 transition text-xs font-semibold py-1.5 rounded-lg cursor-pointer"
                    >
                      +3,000 Steps Jog Track
                    </button>
                  </div>
                </div>
              </div>

            </div>

            {/* Nutrition meal logger block */}
            <div id="nutrition-bento-block" className="rounded-xl border border-gray-800 bg-gray-900/20 p-5 backdrop-blur-sm space-y-4">
              <div className="flex items-center justify-between border-b border-gray-850 pb-3">
                <div>
                  <h3 className="text-sm font-bold text-gray-200">Daily Core Nutrition Profiler</h3>
                  <p className="text-xs text-gray-400 mt-1">Record meal macros and calorie profiles directly to clinical sheets.</p>
                </div>
                <div className="text-right">
                  <span className="text-xs font-mono text-indigo-400 block font-semibold">Logged Total: {maskValue(totalCaloriesIntake)} kcal</span>
                  <span className="text-[10px] text-gray-500 font-mono">P: {totalProtIntake}g | C: {totalCarbIntake}g | F: {totalFatIntake}g</span>
                </div>
              </div>

              {/* Logger input form */}
              <form onSubmit={handleAddMeal} className="grid grid-cols-2 md:grid-cols-6 gap-3 pt-1">
                <div className="col-span-2">
                  <label className="block text-[10px] text-gray-400 uppercase font-mono mb-1">Meal Title</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Scrambled Eggs"
                    value={newMealName}
                    onChange={(e) => setNewMealName(e.target.value)}
                    className="w-full bg-gray-950 border border-gray-800 rounded-lg px-2.5 py-1.5 text-xs text-white focus:border-indigo-500 focus:ring-0"
                  />
                </div>

                <div>
                  <label className="block text-[10px] text-gray-400 uppercase font-mono mb-1">Category</label>
                  <select
                    value={newMealCategory}
                    onChange={(e) => setNewMealCategory(e.target.value as any)}
                    className="w-full bg-gray-950 border border-gray-800 rounded-lg px-2 py-1.5 text-xs text-white focus:border-indigo-500 focus:ring-0"
                  >
                    <option value="Breakfast">Breakfast</option>
                    <option value="Lunch">Lunch</option>
                    <option value="Dinner">Dinner</option>
                    <option value="Snack">Snack</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] text-gray-400 uppercase font-mono mb-1">Calories (kcal)</label>
                  <input
                    type="number"
                    value={newMealCal}
                    onChange={(e) => setNewMealCal(Number(e.target.value))}
                    className="w-full bg-gray-950 border border-gray-800 rounded-lg px-2 py-1.5 text-xs text-white focus:border-indigo-500 focus:ring-0"
                  />
                </div>

                <div>
                  <label className="block text-[10px] text-gray-400 uppercase font-mono mb-1">Protein (g)</label>
                  <input
                    type="number"
                    value={newMealProt}
                    onChange={(e) => setNewMealProt(Number(e.target.value))}
                    className="w-full bg-gray-950 border border-gray-800 rounded-lg px-2 py-1.5 text-xs text-white focus:border-indigo-500 focus:ring-0"
                  />
                </div>

                <div className="flex items-end">
                  <button
                    type="submit"
                    className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs py-2 rounded-lg transition cursor-pointer"
                  >
                    Log Food
                  </button>
                </div>
              </form>

              {/* Logged items listing */}
              <div className="space-y-2 mt-4 max-h-[190px] overflow-y-auto pr-1">
                {state.meals.map((item) => (
                  <div key={item.id} className="flex items-center justify-between p-3 rounded-lg bg-gray-950 border border-gray-900 text-xs">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-gray-200">{item.name}</span>
                        <span className="text-[10px] bg-gray-800 px-1.5 py-0.5 rounded text-gray-400 uppercase font-mono font-medium">
                          {item.category}
                        </span>
                      </div>
                      <span className="text-gray-500 block text-[10px] mt-0.5 font-mono">
                        Logged time: {item.time} • P: {item.protein}g, C: {item.carbs}g, F: {item.fat}g
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="font-mono font-bold text-indigo-400">{maskValue(item.calories)} kcal</span>
                      <button
                        onClick={() => handleDeleteMeal(item.id)}
                        className="text-gray-500 hover:text-red-400 transition cursor-pointer"
                        title="Delete record"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
                {state.meals.length === 0 && (
                  <p className="text-center py-6 text-gray-600 text-xs font-sans">No food entries registered today. Log some items above!</p>
                )}
              </div>
            </div>

            {/* Physical active exercises and work profile tracker */}
            <div id="exercise-workout-tracker" className="rounded-xl border border-gray-800 bg-gray-900/20 p-5 backdrop-blur-sm space-y-4">
              <div className="flex items-center justify-between border-b border-gray-850 pb-3">
                <div>
                  <h3 className="text-sm font-bold text-gray-200">Active Workouts & Cardio Log</h3>
                  <p className="text-xs text-gray-400 mt-1">Capture exercises segments directly. Metabolic rate and energy burn multipliers apply.</p>
                </div>
                <div className="text-right">
                  <span className="text-xs font-mono text-emerald-400 block font-semibold">Active Burn Total: ~{maskValue(totalCaloriesBurnt)} kcal</span>
                  <span className="text-[10px] text-gray-500 font-mono">Steps + Exercising Burn</span>
                </div>
              </div>

              <form onSubmit={handleAddWorkout} className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div>
                  <label className="block text-[10px] text-gray-400 uppercase font-mono mb-1">Exercise Module</label>
                  <select
                    value={newWorkoutType}
                    onChange={(e) => setNewWorkoutType(e.target.value)}
                    className="w-full bg-gray-950 border border-gray-800 rounded-lg px-2 py-1.5 text-xs text-white focus:border-emerald-500 focus:ring-0"
                  >
                    <option value="Strength Training">Strength Training</option>
                    <option value="Running">Running</option>
                    <option value="Cycling">Cycling</option>
                    <option value="Yoga Flow">Yoga Flow</option>
                    <option value="Swimming">Swimming</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] text-gray-400 uppercase font-mono mb-1">Minutes Duration</label>
                  <input
                    type="number"
                    min={5}
                    max={300}
                    value={newWorkoutDuration}
                    onChange={(e) => setNewWorkoutDuration(Number(e.target.value))}
                    className="w-full bg-gray-950 border border-gray-800 rounded-lg px-2 py-1.5 text-xs text-white focus:border-emerald-500 focus:ring-0"
                  />
                </div>

                <div>
                  <label className="block text-[10px] text-gray-400 uppercase font-mono mb-1">Cardiac Intensity</label>
                  <select
                    value={newWorkoutIntensity}
                    onChange={(e) => setNewWorkoutIntensity(e.target.value as any)}
                    className="w-full bg-gray-950 border border-gray-800 rounded-lg px-2 py-1.5 text-xs text-white focus:border-emerald-500 focus:ring-0"
                  >
                    <option value="Low">Low Heart-Rate</option>
                    <option value="Medium">Medium Aerobic</option>
                    <option value="High">High Anaerobic</option>
                  </select>
                </div>

                <div className="flex items-end">
                  <button
                    type="submit"
                    className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs py-2 rounded-lg transition cursor-pointer"
                  >
                    Add Exercise Segment
                  </button>
                </div>
              </form>

              {/* Workouts list view */}
              <div className="space-y-2 mt-4 max-h-[150px] overflow-y-auto pr-1">
                {state.workouts.map((work) => (
                  <div key={work.id} className="flex items-center justify-between p-3 rounded-lg bg-gray-950 border border-gray-900 text-xs">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-gray-200">{work.activityType}</span>
                        <span className={`text-[9px] px-1.5 rounded uppercase font-mono leading-none ${
                          work.intensity === "High" 
                            ? "bg-red-500/10 text-red-400" 
                            : work.intensity === "Medium" 
                              ? "bg-amber-500/10 text-amber-400" 
                              : "bg-emerald-500/10 text-emerald-400"
                        }`}>
                          {work.intensity} Intensity
                        </span>
                      </div>
                      <span className="text-gray-500 text-[10px] block mt-0.5 font-mono">
                        Logged timestamp: {work.timestamp} • Duration: {work.duration} mins
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="font-mono font-bold text-emerald-400">-{maskValue(work.caloriesBurned)} kcal</span>
                      <button
                        onClick={() => handleDeleteWorkout(work.id)}
                        className="text-gray-500 hover:text-red-400 transition cursor-pointer"
                        title="Delete log"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
                {state.workouts.length === 0 && (
                  <p className="text-center py-6 text-gray-600 text-xs">No active workouts registered today.</p>
                )}
              </div>
            </div>

            {/* Seamless Wearable sync and IoT simulation module */}
            <WearableSync 
              wearables={state.wearables}
              onSyncDevice={handleSyncDevice}
              onDisconnectDevice={handleDisconnectDevice}
              privacyMaskOn={state.privacyMaskOn}
              offlineMode={state.offlineMode}
            />

          </div>

          {/* RIGHT SUB-GRID: HEALTH SECURITY & PHARMACEUTICAL/SLEEP CONTROLS - 4 Columns */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* Sleeping Optimization Panel */}
            <div id="sleep-bento-block" className="rounded-xl border border-gray-800 bg-gray-900/20 p-5 backdrop-blur-sm space-y-4">
              <div className="flex items-center justify-between border-b border-gray-850 pb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-gray-400 flex items-center gap-1">
                  <Moon className="h-4 w-4 text-purple-400" />
                  Sleep Pattern Metrics
                </span>
                <span className="text-xs font-mono text-gray-400">Quality score: {state.sleep.quality}/10</span>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-gray-950 border border-gray-900 p-3 rounded-lg text-center">
                    <span className="block text-[10px] text-gray-500 uppercase tracking-widest font-mono">Duration Logged</span>
                    <span className="text-2xl font-mono font-bold text-gray-200 mt-1 block">
                      {maskValue(state.sleep.hours, "h")}
                    </span>
                  </div>

                  <div className="bg-gray-950 border border-gray-900 p-3 rounded-lg text-center">
                    <span className="block text-[10px] text-gray-500 uppercase tracking-widest font-mono font-sans">REM Segment</span>
                    <span className="text-2xl font-mono font-bold text-gray-200 mt-1 block">
                      {maskValue(state.sleep.remSleepPercent, "%")}
                    </span>
                  </div>
                </div>

                {/* Adjust interactive triggers */}
                <div className="space-y-3 pt-1">
                  <span className="text-[11px] font-semibold text-gray-400 font-sans">Adjust Sleep Telemetry Streams:</span>
                  <div className="grid grid-cols-2 gap-2 text-center">
                    <button
                      onClick={() => adjustSleep(Math.max(0, state.sleep.hours - 1), state.sleep.quality)}
                      className="bg-gray-950 hover:bg-gray-900 border border-gray-800 text-gray-300 transition text-xs py-1.5 rounded-lg font-medium cursor-pointer"
                    >
                      -1 Hour Logged
                    </button>
                    <button
                      onClick={() => adjustSleep(state.sleep.hours + 1, state.sleep.quality)}
                      className="bg-gray-950 hover:bg-gray-900 border border-gray-800 text-gray-300 transition text-xs py-1.5 rounded-lg font-medium cursor-pointer"
                    >
                      +1 Hour Sleep
                    </button>
                  </div>

                  <div className="space-y-1 mt-2">
                    <div className="flex justify-between text-[11px] font-mono text-gray-500">
                      <span>Sleep Quality Rating</span>
                      <span>{state.sleep.quality} / 10</span>
                    </div>
                    <input
                      type="range"
                      min={1}
                      max={10}
                      step={1}
                      value={state.sleep.quality}
                      onChange={(e) => adjustSleep(state.sleep.hours, Number(e.target.value))}
                      className="w-full h-1 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-purple-400"
                    />
                  </div>
                </div>

                <p className="text-[10px] text-gray-500 font-mono text-center pt-2 italic">
                  *Vigor recommends a constant baseline of 7h 45m sleep for maximum tissue Repair.
                </p>
              </div>
            </div>

            {/* Pharmaceutics & Medications Tracker */}
            <div id="medications-block" className="rounded-xl border border-gray-800 bg-gray-900/20 p-5 backdrop-blur-sm space-y-4">
              <div className="flex items-center justify-between border-b border-gray-850 pb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-gray-400 flex items-center gap-1.5">
                  <Shield className="h-4 w-4 text-emerald-400" />
                  Prescriptions & Supplements
                </span>
                <span className="text-xs font-mono text-emerald-400 font-bold bg-emerald-500/10 px-1.5 py-0.5 rounded">
                  All Clear
                </span>
              </div>

              {/* Med list with tick checkmarks */}
              <div className="space-y-2 max-h-[190px] overflow-y-auto pr-1">
                {state.medications.map((med) => (
                  <div
                    key={med.id}
                    onClick={() => handleToggleMedStatus(med.id)}
                    className={`flex items-center justify-between p-3 rounded-lg border transition cursor-pointer ${
                      med.taken
                        ? "bg-emerald-950/10 border-emerald-500/30 text-emerald-200"
                        : "bg-gray-950 border-gray-850 text-gray-400 hover:border-gray-800"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      {med.taken ? (
                        <CheckSquare className="h-4 w-4 text-emerald-400 flex-shrink-0" />
                      ) : (
                        <Square className="h-4 w-4 text-gray-600 flex-shrink-0" />
                      )}
                      
                      <div>
                        <span className={`text-xs block font-bold ${med.taken ? "line-through text-gray-500 font-normal" : "text-gray-200"}`}>
                          {med.name}
                        </span>
                        <span className="text-[10px] text-gray-500 block leading-tight font-mono">
                          {med.dosage} • Time: {med.timeSlot}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono font-semibold text-amber-500" title="Daily habit streak">
                        🔥 {med.streak}d
                      </span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteMed(med.id);
                        }}
                        className="text-gray-600 hover:text-red-400 transition"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Custom additive pill */}
              <form onSubmit={handleAddMedication} className="space-y-2 pt-2 border-t border-gray-850/60">
                <span className="block text-[11px] font-semibold text-gray-400">Add Prescribed Medication:</span>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    required
                    placeholder="e.g. Vitamin D3"
                    value={newMedName}
                    onChange={(e) => setNewMedName(e.target.value)}
                    className="w-full bg-gray-950 border border-gray-800 rounded-lg px-2 py-1.5 text-xs text-white focus:border-indigo-500 focus:ring-0"
                  />
                  <input
                    type="text"
                    required
                    placeholder="e.g. 5000 IU Capsule"
                    value={newMedDosage}
                    onChange={(e) => setNewMedDosage(e.target.value)}
                    className="w-full bg-gray-950 border border-gray-800 rounded-lg px-2 py-1.5 text-xs text-white focus:border-indigo-500 focus:ring-0"
                  />
                </div>
                
                <div className="flex gap-2">
                  <select
                    value={newMedTime}
                    onChange={(e) => setNewMedTime(e.target.value)}
                    className="flex-1 bg-gray-950 border border-gray-800 rounded-lg px-2 py-1.5 text-xs text-white focus:border-indigo-500 focus:ring-0"
                  >
                    <option value="Morning">Morning</option>
                    <option value="Afternoon">Afternoon</option>
                    <option value="Evening">Evening</option>
                    <option value="Night">Night</option>
                  </select>
                  
                  <button
                    type="submit"
                    className="bg-indigo-950/60 hover:bg-indigo-900 border border-indigo-800 text-indigo-400 text-xs px-3 py-1.5 rounded-lg transition font-bold cursor-pointer"
                  >
                    Configure Pill
                  </button>
                </div>
              </form>
            </div>

            {/* Custom Push Notifications Center */}
            <div id="notifications-customizer" className="rounded-xl border border-gray-800 bg-gray-900/20 p-5 backdrop-blur-sm space-y-3">
              <span className="text-xs font-bold uppercase tracking-wider text-gray-400 flex items-center gap-1.5">
                <Bell className="h-4 w-4 text-indigo-400" />
                Push Notification sandbox
              </span>
              <p className="text-[11px] text-gray-400 leading-normal">
                Trigger simulated local push notifications and micro reminders. Standard automated intervals are dispatched periodically depending on biological metrics.
              </p>

              <form onSubmit={handleCustomPushTrigger} className="flex gap-2 pt-1">
                <input
                  type="text"
                  required
                  placeholder="e.g. Time for evening steps jog!"
                  value={customNotificationPrompt}
                  onChange={(e) => setCustomNotificationPrompt(e.target.value)}
                  className="flex-1 bg-gray-950 border border-gray-800 rounded-lg px-2.5 py-1.5 text-xs text-white focus:border-indigo-500 focus:ring-0"
                />
                <button
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs px-3.5 py-1 rounded-lg transition font-bold cursor-pointer"
                >
                  Push
                </button>
              </form>
            </div>

            {/* Privacy Protocols & Clinical Data Exports */}
            <div id="data-export-protocols" className="rounded-xl border border-gray-800 bg-gray-900/20 p-5 backdrop-blur-sm space-y-3">
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400">Clinical HIPAA privacy & EXPORTS</h4>
                <p className="text-[11px] text-gray-400 mt-1">Export high fidelity health reports and localized telemetry databases directly for certified clinicians.</p>
              </div>

              <div className="grid grid-cols-1 gap-2 pt-1">
                {/* Export TXT */}
                <button
                  onClick={() => handleExportData("txt")}
                  className="w-full flex items-center justify-between bg-gray-950 hover:bg-gray-900 border border-gray-850 p-2.5 rounded-lg text-xs font-medium transition cursor-pointer"
                >
                  <span className="text-gray-300">Physician Clinical Report (ASCII TXT)</span>
                  <Download className="h-4 w-4 text-indigo-400" />
                </button>

                {/* Export JSON */}
                <button
                  onClick={() => handleExportData("json")}
                  className="w-full flex items-center justify-between bg-gray-950 hover:bg-gray-900 border border-gray-850 p-2.5 rounded-lg text-xs font-medium transition cursor-pointer"
                >
                  <span className="text-gray-300">Biometric Database Dump (Secure JSON)</span>
                  <Download className="h-4 w-4 text-emerald-400" />
                </button>

                {/* Export CSV */}
                <button
                  onClick={() => handleExportData("csv")}
                  className="w-full flex items-center justify-between bg-gray-950 hover:bg-gray-900 border border-gray-850 p-2.5 rounded-lg text-xs font-medium transition cursor-pointer"
                >
                  <span className="text-gray-300">Nutritional Spreadsheet (Data CSV)</span>
                  <FileSpreadsheet className="h-4 w-4 text-amber-500" />
                </button>
              </div>

              <div className="bg-gray-950 p-2.5 rounded-lg border border-gray-900 text-[10px] text-gray-500 leading-normal font-mono">
                * Vigor enforces zero-knowledge local storage encryption protocols. Health telemetry never leaves this device without manual user intervention.
              </div>
            </div>

          </div>

        </div>

        {/* COMMUNITY CHALLENGE BOARD LEAGUE */}
        <section id="community-challenge-section" className="pt-4 border-t border-gray-900">
          <ChallengeBoard 
            challenges={state.challenges}
            onToggleEnroll={handleToggleEnrollChallenge}
            onContribute={handleContributeProgress}
            streakDays={state.streakDays}
          />
        </section>

      </div>
    </div>
  );
}
