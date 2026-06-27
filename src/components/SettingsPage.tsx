"use client";

import { useState } from "react";
import type { UserData, AppView } from "@/app/page";
import NavBar from "./NavBar";

interface SettingsPageProps {
  user: UserData;
  setView: (view: AppView) => void;
  onLogout: () => void;
}

export default function SettingsPage({ user, setView, onLogout }: SettingsPageProps) {
  const [controlScheme, setControlScheme] = useState("keyboard");
  const [graphicsQuality, setGraphicsQuality] = useState("high");
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [voiceInstructor, setVoiceInstructor] = useState(true);
  const [hudOpacity, setHudOpacity] = useState(80);
  const [units, setUnits] = useState("metric");
  const [aiDifficulty, setAiDifficulty] = useState("adaptive");

  return (
    <div className="min-h-screen">
      <NavBar user={user} currentView="settings" setView={setView} onLogout={onLogout} />
      <main className="max-w-3xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-slate-100 mb-2">⚙️ Settings</h1>
        <p className="text-slate-400 mb-8">Configure your simulator preferences</p>

        {/* Profile Section */}
        <div className="glass-panel rounded-2xl p-6 mb-6">
          <h2 className="text-lg font-semibold text-slate-100 mb-4">👤 Profile</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-slate-500 mb-1">Display Name</label>
              <div className="bg-navy-800/50 border border-navy-600 rounded-lg px-4 py-3 text-slate-300">{user.displayName}</div>
            </div>
            <div>
              <label className="block text-xs text-slate-500 mb-1">Email</label>
              <div className="bg-navy-800/50 border border-navy-600 rounded-lg px-4 py-3 text-slate-300">{user.email}</div>
            </div>
            <div>
              <label className="block text-xs text-slate-500 mb-1">Username</label>
              <div className="bg-navy-800/50 border border-navy-600 rounded-lg px-4 py-3 text-slate-300">@{user.username}</div>
            </div>
            <div>
              <label className="block text-xs text-slate-500 mb-1">Pilot Level</label>
              <div className="bg-navy-800/50 border border-navy-600 rounded-lg px-4 py-3 text-cyan-accent font-bold">Level {user.level}</div>
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="glass-panel rounded-2xl p-6 mb-6">
          <h2 className="text-lg font-semibold text-slate-100 mb-4">🎮 Controls</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-xs text-slate-500 mb-2 uppercase tracking-wider">Control Scheme</label>
              <div className="flex gap-2">
                {["keyboard", "gamepad", "touch"].map(scheme => (
                  <button
                    key={scheme}
                    onClick={() => setControlScheme(scheme)}
                    className={`px-4 py-2 rounded-lg text-sm capitalize transition-all ${
                      controlScheme === scheme
                        ? "bg-cyan-accent/10 text-cyan-accent border border-cyan-accent/30"
                        : "bg-navy-800/50 text-slate-400 border border-navy-600"
                    }`}
                  >
                    {scheme}
                  </button>
                ))}
              </div>
            </div>
            <div className="bg-navy-800/30 rounded-lg p-4">
              <p className="text-xs text-slate-500 mb-3 uppercase tracking-wider">Key Bindings</p>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="flex justify-between"><span className="text-slate-400">Forward</span><span className="text-cyan-accent font-mono">W</span></div>
                <div className="flex justify-between"><span className="text-slate-400">Backward</span><span className="text-cyan-accent font-mono">S</span></div>
                <div className="flex justify-between"><span className="text-slate-400">Yaw Left</span><span className="text-cyan-accent font-mono">A</span></div>
                <div className="flex justify-between"><span className="text-slate-400">Yaw Right</span><span className="text-cyan-accent font-mono">D</span></div>
                <div className="flex justify-between"><span className="text-slate-400">Throttle Up</span><span className="text-cyan-accent font-mono">Shift</span></div>
                <div className="flex justify-between"><span className="text-slate-400">Throttle Down</span><span className="text-cyan-accent font-mono">Ctrl</span></div>
                <div className="flex justify-between"><span className="text-slate-400">Arm/Takeoff</span><span className="text-cyan-accent font-mono">Space</span></div>
                <div className="flex justify-between"><span className="text-slate-400">Emergency</span><span className="text-cyan-accent font-mono">E</span></div>
              </div>
            </div>
          </div>
        </div>

        {/* Graphics */}
        <div className="glass-panel rounded-2xl p-6 mb-6">
          <h2 className="text-lg font-semibold text-slate-100 mb-4">🖥️ Graphics & Display</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-xs text-slate-500 mb-2 uppercase tracking-wider">Quality</label>
              <div className="flex gap-2">
                {["low", "medium", "high", "ultra"].map(q => (
                  <button
                    key={q}
                    onClick={() => setGraphicsQuality(q)}
                    className={`px-4 py-2 rounded-lg text-sm capitalize transition-all ${
                      graphicsQuality === q
                        ? "bg-cyan-accent/10 text-cyan-accent border border-cyan-accent/30"
                        : "bg-navy-800/50 text-slate-400 border border-navy-600"
                    }`}
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-xs text-slate-500 mb-2 uppercase tracking-wider">HUD Opacity: {hudOpacity}%</label>
              <input
                type="range"
                min="20"
                max="100"
                value={hudOpacity}
                onChange={e => setHudOpacity(Number(e.target.value))}
                className="w-full accent-cyan-500"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-500 mb-2 uppercase tracking-wider">Units</label>
              <div className="flex gap-2">
                {["metric", "imperial"].map(u => (
                  <button
                    key={u}
                    onClick={() => setUnits(u)}
                    className={`px-4 py-2 rounded-lg text-sm capitalize transition-all ${
                      units === u
                        ? "bg-cyan-accent/10 text-cyan-accent border border-cyan-accent/30"
                        : "bg-navy-800/50 text-slate-400 border border-navy-600"
                    }`}
                  >
                    {u}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* AI & Audio */}
        <div className="glass-panel rounded-2xl p-6 mb-6">
          <h2 className="text-lg font-semibold text-slate-100 mb-4">🤖 AI & Audio</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-200">Sound Effects</p>
                <p className="text-xs text-slate-500">Engine sounds, alerts, and notifications</p>
              </div>
              <button
                onClick={() => setSoundEnabled(!soundEnabled)}
                className={`w-12 h-6 rounded-full transition-all ${soundEnabled ? "bg-cyan-accent" : "bg-navy-600"}`}
              >
                <div className={`w-5 h-5 rounded-full bg-white transition-transform ${soundEnabled ? "translate-x-6" : "translate-x-0.5"}`} />
              </button>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-200">Voice Instructor</p>
                <p className="text-xs text-slate-500">AI voice guidance during flight</p>
              </div>
              <button
                onClick={() => setVoiceInstructor(!voiceInstructor)}
                className={`w-12 h-6 rounded-full transition-all ${voiceInstructor ? "bg-cyan-accent" : "bg-navy-600"}`}
              >
                <div className={`w-5 h-5 rounded-full bg-white transition-transform ${voiceInstructor ? "translate-x-6" : "translate-x-0.5"}`} />
              </button>
            </div>
            <div>
              <label className="block text-xs text-slate-500 mb-2 uppercase tracking-wider">AI Training Difficulty</label>
              <div className="flex gap-2">
                {["easy", "adaptive", "hard"].map(d => (
                  <button
                    key={d}
                    onClick={() => setAiDifficulty(d)}
                    className={`px-4 py-2 rounded-lg text-sm capitalize transition-all ${
                      aiDifficulty === d
                        ? "bg-teal-accent/10 text-teal-accent border border-teal-accent/30"
                        : "bg-navy-800/50 text-slate-400 border border-navy-600"
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Danger Zone */}
        <div className="glass-panel rounded-2xl p-6 border border-danger/20">
          <h2 className="text-lg font-semibold text-danger mb-4">⚠️ Account</h2>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-200">Sign Out</p>
              <p className="text-xs text-slate-500">Sign out from your account</p>
            </div>
            <button
              onClick={onLogout}
              className="px-6 py-2 bg-danger/10 text-danger border border-danger/30 rounded-lg hover:bg-danger/20 transition-all text-sm"
            >
              Sign Out
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
