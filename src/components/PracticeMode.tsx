"use client";

import { useState } from "react";
import type { UserData, AppView } from "@/app/page";
import NavBar from "./NavBar";
import { missions, weatherConditions, generateAIMission, type Mission } from "@/lib/missions-data";

interface PracticeModeProps {
  user: UserData;
  setView: (view: AppView) => void;
  onStartMission: (missionId: string) => void;
}

export default function PracticeMode({ user, setView, onStartMission }: PracticeModeProps) {
  const [filter, setFilter] = useState<string>("all");
  const [selectedMission, setSelectedMission] = useState<Mission | null>(null);

  const availableMissions = missions.filter(m => m.requiredLevel <= user.level);
  const lockedMissions = missions.filter(m => m.requiredLevel > user.level);

  const filteredMissions = filter === "all"
    ? availableMissions
    : availableMissions.filter(m => m.type === filter);

  const aiMission = generateAIMission(user.level, []);

  const difficultyColors: Record<string, string> = {
    beginner: "text-success bg-success/10 border-success/20",
    intermediate: "text-blue-accent bg-blue-accent/10 border-blue-accent/20",
    advanced: "text-warning bg-warning/10 border-warning/20",
    expert: "text-danger bg-danger/10 border-danger/20",
  };

  const typeLabels: Record<string, string> = {
    takeoff_landing: "Takeoff & Landing",
    navigation: "Navigation",
    hover: "Hovering",
    search: "Search & Rescue",
    photography: "Aerial Photography",
    emergency: "Emergency",
  };

  if (selectedMission) {
    return (
      <div className="min-h-screen">
        <NavBar user={user} currentView="practice" setView={setView} onLogout={() => setView("dashboard")} />
        <main className="max-w-3xl mx-auto px-4 py-8">
          <button onClick={() => setSelectedMission(null)} className="text-sm text-cyan-accent hover:text-cyan-accent/80 mb-6 flex items-center gap-2">
            ← Back to Missions
          </button>

          <div className="glass-panel rounded-2xl p-8 mb-6">
            <div className="flex items-start gap-4 mb-6">
              <span className="text-5xl">{selectedMission.icon}</span>
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h2 className="text-2xl font-bold text-slate-100">{selectedMission.title}</h2>
                  <span className={`px-3 py-0.5 text-xs rounded-full border ${difficultyColors[selectedMission.difficulty]}`}>
                    {selectedMission.difficulty.toUpperCase()}
                  </span>
                </div>
                <p className="text-slate-400">{selectedMission.description}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
              <div className="bg-navy-800/50 rounded-lg p-3">
                <p className="text-xs text-slate-500">Type</p>
                <p className="text-sm text-slate-200">{typeLabels[selectedMission.type]}</p>
              </div>
              <div className="bg-navy-800/50 rounded-lg p-3">
                <p className="text-xs text-slate-500">Duration</p>
                <p className="text-sm text-slate-200">{Math.floor(selectedMission.duration / 60)}:{String(selectedMission.duration % 60).padStart(2, "0")}</p>
              </div>
              <div className="bg-navy-800/50 rounded-lg p-3">
                <p className="text-xs text-slate-500">XP Reward</p>
                <p className="text-sm text-cyan-accent">+{selectedMission.xpReward} XP</p>
              </div>
              <div className="bg-navy-800/50 rounded-lg p-3">
                <p className="text-xs text-slate-500">Min Level</p>
                <p className="text-sm text-slate-200">Level {selectedMission.requiredLevel}</p>
              </div>
            </div>

            <div className="mb-6">
              <h3 className="text-sm font-semibold text-slate-300 mb-3 uppercase tracking-wider">Mission Objectives</h3>
              <div className="space-y-2">
                {selectedMission.objectives.map((obj, i) => (
                  <div key={i} className="flex items-center gap-3 text-sm">
                    <span className="w-6 h-6 rounded-full bg-cyan-accent/10 border border-cyan-accent/30 flex items-center justify-center text-xs text-cyan-accent">{i + 1}</span>
                    <span className="text-slate-300">{obj}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mb-6">
              <h3 className="text-sm font-semibold text-slate-300 mb-3 uppercase tracking-wider">Weather Conditions</h3>
              <div className="flex flex-wrap gap-2">
                {selectedMission.weatherOptions.map(w => (
                  <span key={w} className="px-3 py-1.5 bg-navy-800/50 border border-navy-600 rounded-lg text-sm text-slate-300">
                    {weatherConditions[w]?.icon} {weatherConditions[w]?.name || w}
                  </span>
                ))}
              </div>
            </div>

            <button
              onClick={() => onStartMission(selectedMission.id)}
              className="w-full py-4 bg-gradient-to-r from-cyan-accent to-blue-accent text-navy-950 font-bold rounded-xl text-lg hover:shadow-lg hover:shadow-cyan-accent/20 transition-all transform hover:scale-[1.02] active:scale-95"
            >
              🚀 Launch Mission
            </button>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <NavBar user={user} currentView="practice" setView={setView} onLogout={() => setView("dashboard")} />
      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-slate-100 mb-2">🎮 Practice Mode</h1>
            <p className="text-slate-400">Select a training mission or let AI generate one for you</p>
          </div>
          <button
            onClick={() => onStartMission("free-flight")}
            className="px-6 py-3 bg-navy-700/50 border border-cyan-accent/30 text-cyan-accent rounded-lg hover:bg-cyan-accent/10 transition-all"
          >
            🕹️ Free Flight
          </button>
        </div>

        {/* AI Generated Mission */}
        <div className="glass-panel rounded-xl p-6 mb-6 border border-teal-accent/20 bg-gradient-to-r from-teal-accent/5 to-transparent">
          <div className="flex items-center gap-4">
            <span className="text-4xl">🤖</span>
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-slate-100">AI Recommended Mission</h3>
              <p className="text-sm text-slate-400">{aiMission.description}</p>
            </div>
            <button
              onClick={() => setSelectedMission(aiMission)}
              className="px-6 py-2.5 bg-teal-accent/10 text-teal-accent border border-teal-accent/30 rounded-lg hover:bg-teal-accent/20 transition-all"
            >
              View Mission
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-2 mb-6">
          {[
            { key: "all", label: "All Missions" },
            { key: "takeoff_landing", label: "🛫 Takeoff & Landing" },
            { key: "hover", label: "🎯 Hovering" },
            { key: "navigation", label: "🧭 Navigation" },
            { key: "search", label: "🔍 Search" },
            { key: "photography", label: "📸 Photography" },
            { key: "emergency", label: "🚨 Emergency" },
          ].map(f => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={`px-4 py-2 rounded-lg text-sm transition-all ${
                filter === f.key
                  ? "bg-cyan-accent/10 text-cyan-accent border border-cyan-accent/30"
                  : "bg-navy-800/50 text-slate-400 border border-navy-600 hover:border-slate-500"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Missions Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
          {filteredMissions.map(mission => (
            <button
              key={mission.id}
              onClick={() => setSelectedMission(mission)}
              className="glass-panel rounded-xl p-5 text-left hover:border-cyan-accent/30 transition-all group"
            >
              <div className="flex items-center gap-3 mb-3">
                <span className="text-2xl">{mission.icon}</span>
                <span className={`px-2 py-0.5 text-xs rounded-full border ${difficultyColors[mission.difficulty]}`}>
                  {mission.difficulty}
                </span>
              </div>
              <h3 className="font-semibold text-slate-100 mb-1">{mission.title}</h3>
              <p className="text-xs text-slate-400 mb-3 line-clamp-2">{mission.description}</p>
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>⏱ {Math.floor(mission.duration / 60)}m</span>
                <span className="text-cyan-accent">+{mission.xpReward} XP</span>
              </div>
            </button>
          ))}
        </div>

        {/* Locked Missions */}
        {lockedMissions.length > 0 && (
          <>
            <h3 className="text-lg font-semibold text-slate-400 mb-4">🔒 Locked Missions</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {lockedMissions.map(mission => (
                <div key={mission.id} className="glass-panel rounded-xl p-5 opacity-50 border border-navy-600">
                  <div className="flex items-center gap-3 mb-3">
                    <span className="text-2xl grayscale">{mission.icon}</span>
                    <span className="px-2 py-0.5 text-xs rounded-full border border-navy-600 text-slate-500">
                      Level {mission.requiredLevel} required
                    </span>
                  </div>
                  <h3 className="font-semibold text-slate-400 mb-1">{mission.title}</h3>
                  <p className="text-xs text-slate-500">{mission.description}</p>
                </div>
              ))}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
