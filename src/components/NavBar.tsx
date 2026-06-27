"use client";

import type { UserData, AppView } from "@/app/page";
import Logo from "./Logo";

interface NavBarProps {
  user: UserData;
  currentView: AppView;
  setView: (view: AppView) => void;
  onLogout: () => void;
}

const navItems: { view: AppView; label: string; icon: string }[] = [
  { view: "dashboard", label: "Home", icon: "⌂" },
  { view: "theory", label: "Theory", icon: "📖" },
  { view: "practice", label: "Practice", icon: "🎮" },
  { view: "exam", label: "Exam", icon: "📝" },
  { view: "stats", label: "Statistics", icon: "📊" },
  { view: "settings", label: "Settings", icon: "⚙️" },
];

export default function NavBar({ user, currentView, setView, onLogout }: NavBarProps) {
  const xpProgress = (user.xp % 100) / 100;

  return (
    <nav className="glass-panel border-b border-cyan-accent/10 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 py-2 flex items-center justify-between">
        <button onClick={() => setView("dashboard")} className="flex items-center gap-3 hover:opacity-80 transition-opacity">
          <Logo size="small" />
        </button>

        <div className="hidden md:flex items-center gap-1">
          {navItems.map((item) => (
            <button
              key={item.view}
              onClick={() => setView(item.view)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                currentView === item.view
                  ? "bg-cyan-accent/10 text-cyan-accent border border-cyan-accent/30"
                  : "text-slate-400 hover:text-slate-200 hover:bg-navy-700/50"
              }`}
            >
              <span className="mr-1.5">{item.icon}</span>
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden sm:flex items-center gap-3">
            <div className="text-right">
              <p className="text-xs text-slate-400">{user.displayName}</p>
              <div className="flex items-center gap-2">
                <span className="text-xs text-cyan-accent font-mono">LVL {user.level}</span>
                <div className="w-16 h-1.5 bg-navy-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-cyan-accent to-teal-accent rounded-full transition-all"
                    style={{ width: `${xpProgress * 100}%` }}
                  />
                </div>
              </div>
            </div>
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-cyan-accent/20 to-blue-accent/20 border border-cyan-accent/30 flex items-center justify-center text-sm font-bold text-cyan-accent">
              {user.displayName.charAt(0).toUpperCase()}
            </div>
          </div>
          <button
            onClick={onLogout}
            className="text-xs text-slate-500 hover:text-danger transition-colors px-2 py-1"
            title="Sign Out"
          >
            ⏻
          </button>
        </div>
      </div>

      {/* Mobile nav */}
      <div className="md:hidden flex overflow-x-auto gap-1 px-4 pb-2 scrollbar-hide">
        {navItems.map((item) => (
          <button
            key={item.view}
            onClick={() => setView(item.view)}
            className={`flex-shrink-0 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
              currentView === item.view
                ? "bg-cyan-accent/10 text-cyan-accent border border-cyan-accent/30"
                : "text-slate-400"
            }`}
          >
            {item.icon}
          </button>
        ))}
      </div>
    </nav>
  );
}
