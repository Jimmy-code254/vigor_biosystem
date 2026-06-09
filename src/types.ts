export interface MealItem {
  id: string;
  name: string;
  category: "Breakfast" | "Lunch" | "Dinner" | "Snack";
  calories: number;
  protein: number; // in grams
  carbs: number; // in grams
  fat: number; // in grams
  time: string;
}

export interface WaterTracker {
  current: number; // in ml
  target: number; // in ml
}

export interface MedicationItem {
  id: string;
  name: string;
  dosage: string;
  timeSlot: string; // "Morning", "Afternoon", "Evening", "Night"
  taken: boolean;
  streak: number; // Days in a row
  totalDoses: number;
}

export interface SleepStats {
  hours: number;
  quality: number; // 1-10
  deepSleepPercent: number; // e.g. 25%
  remSleepPercent: number; // e.g. 20%
  sleepDebtHours: number;
}

export interface WorkoutItem {
  id: string;
  activityType: string; // "Running", "Strength Training", "Yoga", "Swimming", "Cycling"
  duration: number; // minutes
  intensity: "Low" | "Medium" | "High";
  caloriesBurned: number;
  timestamp: string;
}

export interface WearableDevice {
  id: string;
  name: string; // "Apple Health", "Fitbit", "Garmin Connect", "Google Fit"
  status: "connected" | "disconnected";
  lastSync: string;
  stepsCount: number;
  heartRateAverage: number;
  caloriesBurned: number;
}

export interface CommunityChallenge {
  id: string;
  title: string;
  description: string;
  target: number;
  current: number;
  unit: string;
  daysRemaining: number;
  participants: number;
  difficulty: "Easy" | "Medium" | "Hard";
  userEnrolled: boolean;
  category: "Activity" | "Hydration" | "Sleep" | "Nutrition";
  progressRank: number; // Leaderboard position
}

export interface LeaderboardUser {
  rank: number;
  name: string;
  score: number;
  streak: number;
  isCurrentUser?: boolean;
}

export interface HealthState {
  meals: MealItem[];
  water: WaterTracker;
  medications: MedicationItem[];
  sleep: SleepStats;
  workouts: WorkoutItem[];
  steps: {
    current: number;
    target: number;
  };
  challenges: CommunityChallenge[];
  wearables: WearableDevice[];
  offlineMode: boolean;
  biometricLocked: boolean;
  biometricSetup: boolean;
  biometricPIN: string;
  privacyMaskOn: boolean;
  powerSaverMode: boolean;
  streakDays: number;
  userName?: string;
  userAge?: number;
  completedHabits?: string[];
  vitalityPoints?: number;
}

export interface AIInsightsResponse {
  summary: string;
  positiveHighlights: string[];
  criticalAlerts: string[];
  actionablePlan: string[];
  ecoScoreAdvice: string;
  mocked?: boolean;
}
