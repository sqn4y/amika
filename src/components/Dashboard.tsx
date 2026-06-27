"use client";

import type { UserData, AppView } from "@/app/page";
import NavBar from "./NavBar";
import Logo from "./Logo";

interface DashboardProps {
  user: UserData;
  setView: (view: AppView) => void;
  onLogout: () => void;
}

export default function Dashboard({ user, setView, onLogout }: DashboardProps) {
  const xpProgress = (user.xp % 100) / 100;

  const sections = [
    { view: "theory" as AppView, title: "Theory", desc: "UAS fundamentals, legislation & safety", icon: "📖", color: "from-blue-500/20 to-blue-600/10", borderColor: "border-blue-500/30" },
    { view: "practice" as AppView, title: "Practice", desc: "Flight simulator & training missions", icon: "🎮", color: "from-cyan-accent/20 to-teal-accent/10", borderColor: "border-cyan-accent/30" },
    { view: "exam" as AppView, title: "Exam", desc: "Certification examination", icon: "📝", color: "from-teal-accent/20 to-emerald-500/10", borderColor: "border-teal-accent/30" },
    { view: "stats" as AppView, title: "Statistics", desc: "Performance analytics & achievements", icon: "📊", color: "from-purple-500/20 to-purple-600/10", borderColor: "border-purple-500/30" },
    { view: "settings" as AppView, title: "Settings", desc: "Configure simulator preferences", icon: "⚙️", color: "from-slate-500/20 to-slate-600/10", borderColor: "border-slate-500/30" },
  ];

  return (
    <div className="min-h-screen">
      <NavBar user={user} currentView="dashboard" setView={setView} onLogout={onLogout} />

      <main className="max-w-6xl mx-auto px-4 py-8">
        {/* Hero Section */}
        <div className="relative glass-panel rounded-2xl p-8 md:p-12 mb-8 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-cyan-accent/5 via-transparent to-blue-accent/5" />
          <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-accent/5 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-blue-accent/5 rounded-full blur-3xl" />
          
          <div className="relative flex flex-col md:flex-row items-center gap-8">
            <div className="flex-shrink-0">
              <Logo size="large" />
            </div>
            <div className="flex-1 text-center md:text-left">
              <h2 className="text-3xl md:text-4xl font-bold text-slate-100 mb-2">
                Welcome back, <span className="text-cyan-accent">{user.displayName}</span>
              </h2>
              <p className="text-slate-400 mb-6 max-w-lg">
                Continue your journey to becoming a certified UAS operator. AI-powered training adapts to your skill level for optimal learning.
              </p>
              <button
                onClick={() => setView("practice")}
                className="px-8 py-3.5 bg-gradient-to-r from-cyan-accent to-blue-accent text-navy-950 font-bold rounded-xl text-lg hover:shadow-lg hover:shadow-cyan-accent/20 transition-all transform hover:scale-105 active:scale-95"
              >
                ▶ Start Training
              </button>
            </div>
            <div className="flex-shrink-0 hidden lg:block">
              <ProgressRing level={user.level} xpProgress={xpProgress} />
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <StatCard label="Pilot Level" value={`Level ${user.level}`} icon="🎖️" accent="cyan" />
          <StatCard label="Flight Hours" value={`${user.totalFlightHours?.toFixed(1) || "0.0"}h`} icon="⏱️" accent="teal" />
          <StatCard label="Missions" value={`${user.completedMissions || 0}`} icon="🎯" accent="blue" />
          <StatCard label="Certificate" value={user.certificateIssued ? "✅ Issued" : "Pending"} icon="📜" accent="purple" />
        </div>

        {/* Navigation Sections */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
          {sections.map((section) => (
            <button
              key={section.view}
              onClick={() => setView(section.view)}
              className={`glass-panel rounded-xl p-6 text-left hover:scale-[1.02] transition-all group border ${section.borderColor} hover:border-cyan-accent/40`}
            >
              <div className={`absolute inset-0 bg-gradient-to-br ${section.color} rounded-xl opacity-0 group-hover:opacity-100 transition-opacity`} />
              <div className="relative">
                <span className="text-3xl mb-3 block">{section.icon}</span>
                <h3 className="text-lg font-semibold text-slate-100 mb-1">{section.title}</h3>
                <p className="text-sm text-slate-400">{section.desc}</p>
              </div>
            </button>
          ))}
        </div>

        {/* AI Assistant Teaser */}
        <div className="glass-panel rounded-2xl p-6 border border-teal-accent/20">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-teal-accent/20 to-cyan-accent/20 border border-teal-accent/30 flex items-center justify-center text-2xl flex-shrink-0">
              🤖
            </div>
            <div>
              <h3 className="text-lg font-semibold text-slate-100 mb-1">AI Flight Instructor</h3>
              <p className="text-sm text-slate-400 mb-3">
                Your personalized AI instructor analyzes your piloting patterns, identifies areas for improvement,
                and generates custom training missions tailored to your skill level.
              </p>
              <div className="flex flex-wrap gap-2">
                <span className="px-3 py-1 bg-teal-accent/10 text-teal-accent text-xs rounded-full border border-teal-accent/20">Error Analysis</span>
                <span className="px-3 py-1 bg-cyan-accent/10 text-cyan-accent text-xs rounded-full border border-cyan-accent/20">Adaptive Learning</span>
                <span className="px-3 py-1 bg-blue-accent/10 text-blue-accent text-xs rounded-full border border-blue-accent/20">Voice Guidance</span>
                <span className="px-3 py-1 bg-purple-500/10 text-purple-400 text-xs rounded-full border border-purple-500/20">Accident Prevention</span>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function StatCard({ label, value, icon, accent }: { label: string; value: string; icon: string; accent: string }) {
  const colors: Record<string, string> = {
    cyan: "border-cyan-accent/20 text-cyan-accent",
    teal: "border-teal-accent/20 text-teal-accent",
    blue: "border-blue-accent/20 text-blue-accent",
    purple: "border-purple-500/20 text-purple-400",
  };

  return (
    <div className={`glass-panel rounded-xl p-4 border ${colors[accent]?.split(" ")[0]}`}>
      <div className="flex items-center gap-2 mb-2">
        <span className="text-lg">{icon}</span>
        <span className="text-xs text-slate-500 uppercase tracking-wider">{label}</span>
      </div>
      <p className={`text-xl font-bold ${colors[accent]?.split(" ")[1]}`}>{value}</p>
    </div>
  );
}

function ProgressRing({ level, xpProgress }: { level: number; xpProgress: number }) {
  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - xpProgress * circumference;

  return (
    <div className="relative w-32 h-32">
      <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
        <circle cx="60" cy="60" r={radius} fill="none" stroke="#1a2540" strokeWidth="8" />
        <circle
          cx="60"
          cy="60"
          r={radius}
          fill="none"
          stroke="url(#progressGrad)"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-all duration-1000"
        />
        <defs>
          <linearGradient id="progressGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#00d4ff" />
            <stop offset="100%" stopColor="#14b8a6" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-xs text-slate-500">LEVEL</span>
        <span className="text-2xl font-bold text-cyan-accent">{level}</span>
        <span className="text-xs text-slate-500">{Math.round(xpProgress * 100)}%</span>
      </div>
    </div>
  );
}
