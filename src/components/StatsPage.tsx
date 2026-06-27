"use client";

import { useState, useEffect } from "react";
import type { UserData, AppView } from "@/app/page";
import NavBar from "./NavBar";

interface StatsData {
  user: {
    displayName: string;
    level: number;
    xp: number;
    totalFlightHours: number;
    completedMissions: number;
    certificateIssued: boolean;
  };
  missions: Array<{
    id: number;
    missionId: string;
    missionType: string;
    difficulty: string;
    score: number;
    maxScore: number;
    duration: number;
    weatherCondition: string | null;
    completedAt: string;
  }>;
  achievements: Array<{
    achievementId: string;
    title: string;
    description: string;
    icon: string;
    unlockedAt: string;
  }>;
  theoryProgress: Array<{
    sectionId: string;
    completed: boolean;
    score: number | null;
  }>;
  avgScore: number;
  xpToNextLevel: number;
}

interface StatsPageProps {
  user: UserData;
  setView: (view: AppView) => void;
}

export default function StatsPage({ user, setView }: StatsPageProps) {
  const [stats, setStats] = useState<StatsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await fetch("/api/stats", { credentials: "include" });
        if (res.ok) {
          const data = await res.json();
          setStats(data);
        }
      } catch {
        // ignore
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const xpProgress = (user.xp % 100) / 100;

  const allAchievements = [
    { id: "first_flight", title: "First Flight", description: "Complete your first training mission", icon: "🛫" },
    { id: "veteran", title: "Veteran Pilot", description: "Complete 10 training missions", icon: "🎖️" },
    { id: "perfect_score", title: "Perfect Score", description: "Achieve a perfect score on a mission", icon: "⭐" },
    { id: "level_5", title: "Advanced Operator", description: "Reach level 5", icon: "🏆" },
    { id: "night_ops", title: "Night Hawk", description: "Complete a night operation", icon: "🌙" },
    { id: "emergency_master", title: "Emergency Master", description: "Handle 5 emergency scenarios", icon: "🚨" },
    { id: "theory_complete", title: "Scholar", description: "Complete all theory modules", icon: "📚" },
    { id: "certified", title: "Certified Operator", description: "Pass the certification exam", icon: "📜" },
  ];

  return (
    <div className="min-h-screen">
      <NavBar user={user} currentView="stats" setView={setView} onLogout={() => setView("dashboard")} />
      <main className="max-w-6xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-slate-100 mb-2">📊 Training Statistics</h1>
        <p className="text-slate-400 mb-8">Your performance analytics and achievements</p>

        {loading ? (
          <div className="text-center py-20">
            <div className="w-12 h-12 border-2 border-cyan-accent/20 border-t-cyan-accent rounded-full animate-spin mx-auto" />
            <p className="text-slate-400 mt-4">Loading statistics...</p>
          </div>
        ) : (
          <>
            {/* Overview Cards */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
              <div className="glass-panel rounded-xl p-4 border border-cyan-accent/20">
                <p className="text-xs text-slate-500 mb-1">Level</p>
                <p className="text-3xl font-bold text-cyan-accent">{stats?.user.level || user.level}</p>
                <div className="w-full h-1.5 bg-navy-700 rounded-full mt-2">
                  <div className="h-full bg-gradient-to-r from-cyan-accent to-teal-accent rounded-full" style={{ width: `${xpProgress * 100}%` }} />
                </div>
                <p className="text-[10px] text-slate-500 mt-1">{stats?.xpToNextLevel || 0} XP to next</p>
              </div>
              <div className="glass-panel rounded-xl p-4 border border-teal-accent/20">
                <p className="text-xs text-slate-500 mb-1">Total XP</p>
                <p className="text-3xl font-bold text-teal-accent">{stats?.user.xp || user.xp}</p>
              </div>
              <div className="glass-panel rounded-xl p-4 border border-blue-accent/20">
                <p className="text-xs text-slate-500 mb-1">Flight Hours</p>
                <p className="text-3xl font-bold text-blue-accent">{(stats?.user.totalFlightHours || 0).toFixed(1)}</p>
              </div>
              <div className="glass-panel rounded-xl p-4 border border-purple-500/20">
                <p className="text-xs text-slate-500 mb-1">Missions</p>
                <p className="text-3xl font-bold text-purple-400">{stats?.user.completedMissions || 0}</p>
              </div>
              <div className="glass-panel rounded-xl p-4 border border-warning/20">
                <p className="text-xs text-slate-500 mb-1">Avg Score</p>
                <p className="text-3xl font-bold text-warning">{stats?.avgScore || 0}%</p>
              </div>
            </div>

            {/* Achievements */}
            <div className="glass-panel rounded-2xl p-6 mb-8">
              <h2 className="text-xl font-bold text-slate-100 mb-4">🏆 Achievements</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                {allAchievements.map(achievement => {
                  const unlocked = stats?.achievements.find(a => a.achievementId === achievement.id);
                  return (
                    <div
                      key={achievement.id}
                      className={`rounded-xl p-4 border transition-all ${
                        unlocked
                          ? "bg-cyan-accent/5 border-cyan-accent/30"
                          : "bg-navy-800/30 border-navy-600 opacity-40"
                      }`}
                    >
                      <span className={`text-3xl block mb-2 ${unlocked ? "" : "grayscale"}`}>{achievement.icon}</span>
                      <h4 className="text-sm font-semibold text-slate-200">{achievement.title}</h4>
                      <p className="text-xs text-slate-400">{achievement.description}</p>
                      {unlocked && (
                        <p className="text-[10px] text-cyan-accent mt-2">
                          Unlocked {new Date(unlocked.unlockedAt).toLocaleDateString()}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Recent Missions */}
            <div className="glass-panel rounded-2xl p-6 mb-8">
              <h2 className="text-xl font-bold text-slate-100 mb-4">📋 Recent Missions</h2>
              {stats?.missions && stats.missions.length > 0 ? (
                <div className="space-y-2">
                  {stats.missions.map((m) => (
                    <div key={m.id} className="flex items-center gap-4 bg-navy-800/30 rounded-lg p-3">
                      <div className="flex-1">
                        <p className="text-sm text-slate-200 font-medium">{m.missionId}</p>
                        <p className="text-xs text-slate-500">{m.missionType} • {m.difficulty} {m.weatherCondition ? `• ${m.weatherCondition}` : ""}</p>
                      </div>
                      <div className="text-right">
                        <p className={`text-lg font-bold ${m.score / m.maxScore >= 0.8 ? "text-success" : m.score / m.maxScore >= 0.5 ? "text-warning" : "text-danger"}`}>
                          {m.score}/{m.maxScore}
                        </p>
                        <p className="text-xs text-slate-500">
                          {Math.floor(m.duration / 60)}m {Math.floor(m.duration % 60)}s
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-slate-500 text-center py-8">No missions completed yet. Start practicing!</p>
              )}
            </div>

            {/* Theory Progress */}
            <div className="glass-panel rounded-2xl p-6 mb-8">
              <h2 className="text-xl font-bold text-slate-100 mb-4">📖 Theory Progress</h2>
              {stats?.theoryProgress && stats.theoryProgress.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  {stats.theoryProgress.map(tp => (
                    <div key={tp.sectionId} className="bg-navy-800/30 rounded-lg p-3 flex items-center justify-between">
                      <span className="text-sm text-slate-300">{tp.sectionId.replace(/-/g, " ")}</span>
                      <span className={`text-sm font-bold ${tp.completed ? "text-success" : "text-slate-500"}`}>
                        {tp.score ?? 0}%
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-slate-500 text-center py-4">No theory modules completed yet.</p>
              )}
            </div>

            {/* Certificate */}
            {stats?.user.certificateIssued && (
              <div className="glass-panel rounded-2xl p-8 border border-cyan-accent/30 text-center bg-gradient-to-br from-cyan-accent/5 to-teal-accent/5">
                <span className="text-6xl block mb-4">📜</span>
                <h2 className="text-2xl font-bold text-cyan-accent mb-2">Certificate of Completion</h2>
                <p className="text-slate-400">UAS Operator Training — NeuroPilot Academy</p>
                <p className="text-slate-300 mt-4 text-lg">{stats.user.displayName}</p>
                <p className="text-xs text-slate-500 mt-2">Certified UAS Operator • Level {stats.user.level}</p>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
