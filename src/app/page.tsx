"use client";

import { useState, useEffect, useCallback } from "react";
import AuthScreen from "@/components/AuthScreen";
import Dashboard from "@/components/Dashboard";
import TheorySection from "@/components/TheorySection";
import PracticeMode from "@/components/PracticeMode";
import FlightSimulator from "@/components/FlightSimulator";
import StatsPage from "@/components/StatsPage";
import ExamMode from "@/components/ExamMode";
import SettingsPage from "@/components/SettingsPage";

export interface UserData {
  id: number;
  email: string;
  username: string;
  displayName: string;
  level: number;
  xp: number;
  totalFlightHours?: number;
  completedMissions?: number;
  certificateIssued?: boolean;
}

export type AppView = "dashboard" | "theory" | "practice" | "simulator" | "exam" | "stats" | "settings";

export default function Home() {
  const [user, setUser] = useState<UserData | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [view, setView] = useState<AppView>("dashboard");
  const [loading, setLoading] = useState(true);
  const [activeMissionId, setActiveMissionId] = useState<string | null>(null);

  const checkAuth = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", { credentials: "include" });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
      }
    } catch {
      // Not authenticated
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  const handleAuth = (userData: UserData, authToken: string) => {
    setUser(userData);
    setToken(authToken);
  };

  const handleLogout = () => {
    setUser(null);
    setToken(null);
    setView("dashboard");
    document.cookie = "neuropilot_token=; Max-Age=0; path=/";
  };

  const refreshUser = async () => {
    await checkAuth();
  };

  const startMission = (missionId: string) => {
    setActiveMissionId(missionId);
    setView("simulator");
  };

  if (loading) {
    return <LoadingScreen />;
  }

  if (!user) {
    return <AuthScreen onAuth={handleAuth} />;
  }

  return (
    <div className="min-h-screen neural-gradient grid-bg">
      {view === "dashboard" && (
        <Dashboard user={user} setView={setView} onLogout={handleLogout} />
      )}
      {view === "theory" && (
        <TheorySection user={user} setView={setView} token={token} refreshUser={refreshUser} />
      )}
      {view === "practice" && (
        <PracticeMode user={user} setView={setView} onStartMission={startMission} />
      )}
      {view === "simulator" && (
        <FlightSimulator
          user={user}
          missionId={activeMissionId}
          setView={setView}
          token={token}
          refreshUser={refreshUser}
        />
      )}
      {view === "exam" && (
        <ExamMode user={user} setView={setView} token={token} refreshUser={refreshUser} />
      )}
      {view === "stats" && (
        <StatsPage user={user} setView={setView} />
      )}
      {view === "settings" && (
        <SettingsPage user={user} setView={setView} onLogout={handleLogout} />
      )}
    </div>
  );
}

function LoadingScreen() {
  return (
    <div className="min-h-screen neural-gradient grid-bg flex items-center justify-center">
      <div className="text-center">
        <div className="relative w-24 h-24 mx-auto mb-6">
          <div className="absolute inset-0 border-2 border-cyan-accent/20 rounded-full" />
          <div className="absolute inset-0 border-2 border-transparent border-t-cyan-accent rounded-full animate-spin" />
          <div className="absolute inset-3 border-2 border-transparent border-b-teal-accent rounded-full animate-spin" style={{ animationDirection: "reverse", animationDuration: "1.5s" }} />
          <div className="absolute inset-6 border-2 border-transparent border-t-blue-accent rounded-full animate-spin" style={{ animationDuration: "2s" }} />
        </div>
        <h1 className="text-2xl font-bold text-cyan-accent glow-text-cyan">NeuroPilot</h1>
        <p className="text-slate-400 mt-2 text-sm">Initializing Systems...</p>
      </div>
    </div>
  );
}
