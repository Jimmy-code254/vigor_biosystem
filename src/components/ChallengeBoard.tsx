import { useState } from "react";
import { Users, Trophy, ChevronRight, Activity, Award, Flame, Zap, CheckCircle } from "lucide-react";
import { CommunityChallenge, LeaderboardUser } from "../types";

interface ChallengeBoardProps {
  challenges: CommunityChallenge[];
  onToggleEnroll: (challengeId: string) => void;
  onContribute: (challengeId: string, amount: number) => void;
  streakDays: number;
}

export default function ChallengeBoard({
  challenges,
  onToggleEnroll,
  onContribute,
  streakDays,
}: ChallengeBoardProps) {
  const [selectedCategory, setSelectedCategory] = useState<"All" | "Activity" | "Hydration" | "Sleep" | "Nutrition">("All");
  
  // High-fidelity local static leaderboard data mimicking virtual global participants
  const [leaderboard, setLeaderboard] = useState<LeaderboardUser[]>([
    { rank: 1, name: "Dominic (Garmin Sync)", score: 9800, streak: 18 },
    { rank: 2, name: "Sarah K. (Apple Ring)", score: 9240, streak: 12 },
    { rank: 3, name: "Marcus Wellness", score: 8710, streak: 14 },
    { rank: 4, name: "You (Local Tracker)", score: 7120, streak: streakDays, isCurrentUser: true },
    { rank: 5, name: "Elenor Swift", score: 6850, streak: 8 },
    { rank: 6, name: "Chef Vitality", score: 5900, streak: 5 },
  ]);

  const [incrementAmount, setIncrementAmount] = useState<number>(1000);

  const filteredChallenges = selectedCategory === "All"
    ? challenges
    : challenges.filter(c => c.category === selectedCategory);

  const handleManualContribute = (challenge: CommunityChallenge) => {
    let amt = incrementAmount;
    if (challenge.unit === "ml") amt = 250; // glass of water
    else if (challenge.unit === "hrs") amt = 1; // 1 hr sleep
    else if (challenge.unit === "cal") amt = 200; // calories logged
    
    onContribute(challenge.id, amt);

    // Dynamic leaderboard update simulation
    if (challenge.userEnrolled) {
      setLeaderboard(prev => {
        return prev.map(u => {
          if (u.isCurrentUser) {
            const addedScore = challenge.category === "Activity" ? Math.round(amt / 10) : 50;
            return { ...u, score: u.score + addedScore, streak: streakDays };
          }
          return u;
        }).sort((a,b) => b.score - a.score).map((u, i) => ({ ...u, rank: i + 1 }));
      });
    }
  };

  return (
    <div id="challenge-board" className="grid grid-cols-1 xl:grid-cols-3 gap-6">
      
      {/* Dynamic Challenges Column */}
      <div className="xl:col-span-2 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-lg font-bold text-gray-100 flex items-center gap-2">
              <Trophy className="h-5 w-5 text-amber-500" />
              Community Challenge Leagues
            </h3>
            <p className="text-xs text-gray-400 mt-0.5">
              Sync force with worldwide users and trigger active streak multipliers.
            </p>
          </div>

          <div className="flex flex-wrap gap-1 bg-gray-950 p-1 rounded-lg border border-gray-800">
            {(["All", "Activity", "Hydration", "Sleep", "Nutrition"] as const).map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-2.5 py-1 text-xs rounded-md font-medium transition cursor-pointer ${
                  selectedCategory === cat
                    ? "bg-gray-800 text-white"
                    : "text-gray-400 hover:text-gray-200"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredChallenges.map(challenge => {
            const percentage = Math.min(100, Math.round((challenge.current / challenge.target) * 100));
            return (
              <div
                key={challenge.id}
                className={`rounded-xl border p-5 flex flex-col justify-between transition h-[250px] ${
                  challenge.userEnrolled
                    ? "border-amber-500/30 bg-amber-950/5"
                    : "border-gray-800 bg-gray-900/20 hover:border-gray-800"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className={`inline-flex px-1.5 py-0.5 rounded text-[10px] uppercase font-mono tracking-wider ${
                      challenge.difficulty === "Easy"
                        ? "bg-emerald-500/10 text-emerald-400"
                        : challenge.difficulty === "Medium"
                          ? "bg-amber-500/10 text-amber-400"
                          : "bg-red-500/10 text-red-500"
                    }`}>
                      {challenge.difficulty} • {challenge.category}
                    </span>
                    <span className="text-xs font-mono text-gray-500">
                      {challenge.daysRemaining}d left
                    </span>
                  </div>

                  <h4 className="text-sm font-bold text-gray-100 mt-2">{challenge.title}</h4>
                  <p className="text-xs text-gray-400 mt-1 line-clamp-2">{challenge.description}</p>
                </div>

                <div className="mt-4">
                  {/* Progress Indicator */}
                  <div className="flex justify-between text-xs font-mono text-gray-400 mb-1">
                    <span>
                      {challenge.current.toLocaleString()} / {challenge.target.toLocaleString()} {challenge.unit}
                    </span>
                    <span className="text-amber-400">{percentage}%</span>
                  </div>
                  
                  <div className="w-full bg-gray-950 rounded-full h-1.5 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-350 ${
                        challenge.current >= challenge.target
                          ? "bg-emerald-400"
                          : "bg-amber-500"
                      }`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>

                  {/* Actions inside individual card */}
                  <div className="mt-4 flex items-center justify-between gap-3 pt-3 border-t border-gray-800/80">
                    <button
                      onClick={() => onToggleEnroll(challenge.id)}
                      className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                        challenge.userEnrolled
                          ? "bg-amber-500/15 text-amber-400 border border-amber-500/20 hover:bg-amber-500/25"
                          : "bg-gray-800 hover:bg-gray-700 text-gray-200"
                      }`}
                    >
                      {challenge.userEnrolled ? "Joined (Leave)" : "Enroll Challenge"}
                    </button>

                    {challenge.userEnrolled && (
                      <button
                        onClick={() => handleManualContribute(challenge)}
                        className="p-1 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition cursor-pointer"
                        title={`Increment effort target (${challenge.unit})`}
                      >
                        + Log Goal
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}

          {filteredChallenges.length === 0 && (
            <div className="col-span-full py-12 text-center text-gray-500 text-xs">
              No custom fitness leagues loaded in the {selectedCategory} sector.
            </div>
          )}
        </div>
      </div>

      {/* Leaderboard Competitor List Column */}
      <div className="rounded-xl border border-gray-800 bg-gray-950/80 p-5">
        <div className="flex items-center gap-2 mb-4 border-b border-gray-800 pb-3">
          <Award className="h-4 w-4 text-emerald-400" />
          <div>
            <h4 className="font-bold text-sm text-gray-200">Global Leaderboard</h4>
            <span className="text-[10px] text-gray-500 uppercase tracking-wider font-mono">League Level: Champion</span>
          </div>
        </div>

        <div className="space-y-3">
          {leaderboard.map(user => (
            <div
              key={user.rank}
              className={`flex items-center justify-between p-3 rounded-lg border transition ${
                user.isCurrentUser
                  ? "bg-amber-500/10 border-amber-500/30 text-amber-400 font-semibold"
                  : "bg-gray-900/30 border-gray-800 text-gray-400"
              }`}
            >
              <div className="flex items-center gap-3">
                <span className={`h-6 w-6 rounded-full flex items-center justify-center text-xs font-mono font-bold ${
                  user.rank === 1 
                    ? "bg-amber-500/20 text-amber-400" 
                    : user.rank === 2 
                      ? "bg-gray-300/20 text-gray-300" 
                      : user.rank === 3 
                        ? "bg-amber-700/20 text-orange-400" 
                        : "bg-gray-950 text-gray-500"
                }`}>
                  {user.rank}
                </span>

                <div>
                  <span className={`text-xs block ${user.isCurrentUser ? "text-amber-400" : "text-gray-300"}`}>
                    {user.name}
                  </span>
                  
                  <span className="text-[10px] text-gray-500 flex items-center gap-1 font-mono">
                    <Flame className="h-3 w-3 text-orange-400" />
                    {user.streak}d active streak
                  </span>
                </div>
              </div>

              <div className="text-right">
                <span className="text-xs font-mono font-bold text-gray-200">
                  {user.score.toLocaleString()}
                </span>
                <span className="block text-[9px] text-gray-500 font-mono">pts Earned</span>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-5 p-3.5 rounded-lg bg-gray-900/60 border border-gray-800 text-[11px] text-gray-400 leading-relaxed font-sans">
          <span className="font-bold text-amber-500 block mb-1">🔥 Active Streak Multipliers:</span>
          Your localized {streakDays}-day streak applies a <span className="text-emerald-400 select-none">1.5x score factor</span> to all tracked step outputs logged over the community challenge pipeline. Do not neglect daily checkout habits!
        </div>
      </div>

    </div>
  );
}
