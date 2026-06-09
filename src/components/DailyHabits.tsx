import { Sun, Tv, Activity, Compass, Award, Shield, CheckCircle2, Flame, Heart } from "lucide-react";

interface DailyHabitsProps {
  completedHabits: string[];
  vitalityPoints: number;
  streakDays: number;
  onToggleHabit: (habitId: string) => void;
  privacyMaskOn: boolean;
}

export interface HabitDef {
  id: string;
  name: string;
  desc: string;
  points: number;
  category: string;
}

export const PHYSICAL_HABITS: HabitDef[] = [
  {
    id: "hbt-sun",
    name: "Morning Circadian Light Align",
    desc: "Expose eyes to 15m of direct morning sunlight to anchor hormone release and deep melatonin intervals.",
    points: 15,
    category: "Biological Clock",
  },
  {
    id: "hbt-blue",
    name: "Blue-Light Terminal Blackout",
    desc: "Shut down active screens and blue-light radiation emitted by devices 1 hour prior to pillow contact.",
    points: 20,
    category: "Neural Protection",
  },
  {
    id: "hbt-stretch",
    name: "Myofascial Tissue Stretch",
    desc: "Mobilize joints and deep core muscles for 10 minutes to release cellular tension and oxygenate lymph systems.",
    points: 10,
    category: "Physical Fitness",
  },
  {
    id: "hbt-gut",
    name: "Zero Artificial Sweeteners",
    desc: "Avoid refined additives to preserve beneficial gut micro-biomes, glycogen loops, and clean vascular flow.",
    points: 25,
    category: "Dietary Health",
  },
  {
    id: "hbt-breathe",
    name: "Box Breathing Interval (5m)",
    desc: "Run 4-count cycles (Inhale, Hold, Exhale, Hold) to recalibrate cortisol levels and quiet the vagus nerve.",
    points: 10,
    category: "Vascular Reset",
  },
];

export default function DailyHabits({
  completedHabits = [],
  vitalityPoints = 0,
  streakDays = 0,
  onToggleHabit,
  privacyMaskOn,
}: DailyHabitsProps) {
  const completionRate = Math.round((completedHabits.length / PHYSICAL_HABITS.length) * 105); // premium multiplier score
  const isAllComplete = completedHabits.length === PHYSICAL_HABITS.length;

  const getHabitIcon = (id: string) => {
    switch (id) {
      case "hbt-sun":
        return <Sun className="h-5 w-5 text-amber-400" />;
      case "hbt-blue":
        return <Tv className="h-5 w-5 text-indigo-400" />;
      case "hbt-stretch":
        return <Activity className="h-5 w-5 text-emerald-400" />;
      case "hbt-gut":
        return <Compass className="h-5 w-5 text-rose-400" />;
      case "hbt-breathe":
        return <Heart className="h-5 w-5 text-transparent stroke-indigo-400 fill-indigo-950/40" />;
      default:
        return <CheckCircle2 className="h-5 w-5 text-gray-400" />;
    }
  };

  return (
    <div id="vigor-habits-panel" className="rounded-xl border border-gray-800 bg-gray-900/20 p-5 backdrop-blur-sm space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-gray-850 pb-3 gap-3">
        <div>
          <h3 className="text-sm font-bold text-gray-200 flex items-center gap-1.5">
            <Award className="h-4.5 w-4.5 text-indigo-400 animate-pulse" />
            Clinical Bio-Habits & Vitality Builder
          </h3>
          <p className="text-xs text-gray-400 mt-0.5">Integrate physical and metabolic self-regulation checkpoints to advance streak scores.</p>
        </div>

        {/* Dashboard Points Pill */}
        <div className="flex items-center gap-2 text-right self-start sm:self-center">
          <div className="bg-indigo-950/60 border border-indigo-700/30 px-3 py-1.5 rounded-lg">
            <span className="block text-[9px] uppercase tracking-wider text-indigo-400 font-bold font-mono">VITALITY POINTS</span>
            <span className="text-sm font-mono font-bold text-white block">
              {privacyMaskOn ? "•••• pt" : `+${vitalityPoints} XP`}
            </span>
          </div>

          <div className="bg-emerald-950/60 border border-emerald-700/30 px-3 py-1.5 rounded-lg">
            <span className="block text-[9px] uppercase tracking-wider text-emerald-400 font-bold font-mono">HABIT SCORE</span>
            <span className="text-sm font-mono font-bold text-emerald-400 block">
              {completedHabits.length} / {PHYSICAL_HABITS.length}
            </span>
          </div>
        </div>
      </div>

      {/* Completion Alert Bar */}
      {isAllComplete && (
        <div className="bg-indigo-600/10 border border-indigo-500/30 p-2.5 rounded-lg text-xs text-indigo-300 flex items-center gap-2 animate-[pulse_2s_infinite]">
          <CheckCircle2 className="h-4.5 w-4.5 text-indigo-400" />
          <span>All biological habit vectors completed today! Vitality status maximized (+25 Overachiever Multiplier).</span>
        </div>
      )}

      {/* Habits Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {PHYSICAL_HABITS.map((habit) => {
          const isDone = completedHabits.includes(habit.id);
          return (
            <div
              key={habit.id}
              onClick={() => onToggleHabit(habit.id)}
              className={`flex items-start gap-3 p-3 rounded-lg border transition cursor-pointer ${
                isDone 
                  ? "bg-indigo-950/10 border-indigo-500/30 text-indigo-200" 
                  : "bg-gray-950 border-gray-850 hover:bg-gray-900/40 text-gray-300"
              }`}
            >
              <div className="mt-0.5 flex-shrink-0">
                {getHabitIcon(habit.id)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-1">
                  <span className={`text-xs font-bold truncate block ${isDone ? "line-through text-gray-500 font-normal" : "text-gray-200"}`}>
                    {habit.name}
                  </span>
                  <span className="text-[9px] font-mono font-semibold text-indigo-400 flex-shrink-0">
                    +{habit.points} XP
                  </span>
                </div>
                <p className={`text-[10px] mt-0.5 leading-normal ${isDone ? "text-gray-600" : "text-gray-400"}`}>
                  {habit.desc}
                </p>
                <span className="mt-1.5 inline-block text-[9px] font-mono tracking-widest uppercase text-gray-500 bg-gray-900 px-1.5 py-0.5 rounded font-bold">
                  {habit.category}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
