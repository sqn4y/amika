"use client";

import { useState, useEffect } from "react";
import type { UserData, AppView } from "@/app/page";
import NavBar from "./NavBar";
import { theorySections, type QuizQuestion } from "@/lib/theory-data";

interface TheorySectionProps {
  user: UserData;
  setView: (view: AppView) => void;
  token: string | null;
  refreshUser: () => Promise<void>;
}

interface ProgressMap {
  [sectionId: string]: { completed: boolean; score: number };
}

export default function TheorySection({ user, setView, token, refreshUser }: TheorySectionProps) {
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const [showQuiz, setShowQuiz] = useState(false);
  const [progress, setProgress] = useState<ProgressMap>({});

  useEffect(() => {
    fetchProgress();
  }, []);

  const fetchProgress = async () => {
    try {
      const res = await fetch("/api/theory/progress", { credentials: "include" });
      if (res.ok) {
        const data = await res.json();
        const map: ProgressMap = {};
        for (const p of data.progress) {
          map[p.sectionId] = { completed: p.completed, score: p.score || 0 };
        }
        setProgress(map);
      }
    } catch {
      // ignore
    }
  };

  const section = theorySections.find(s => s.id === activeSection);

  if (section && showQuiz) {
    return (
      <div className="min-h-screen">
        <NavBar user={user} currentView="theory" setView={setView} onLogout={() => setView("dashboard")} />
        <QuizView
          section={section}
          onComplete={async (score) => {
            await fetch("/api/theory/progress", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ sectionId: section.id, score, completed: score >= 60 }),
              credentials: "include",
            });
            await refreshUser();
            await fetchProgress();
            setShowQuiz(false);
            setActiveSection(null);
          }}
          onBack={() => setShowQuiz(false)}
        />
      </div>
    );
  }

  if (section) {
    return (
      <div className="min-h-screen">
        <NavBar user={user} currentView="theory" setView={setView} onLogout={() => setView("dashboard")} />
        <main className="max-w-4xl mx-auto px-4 py-8">
          <button
            onClick={() => setActiveSection(null)}
            className="text-sm text-cyan-accent hover:text-cyan-accent/80 mb-6 flex items-center gap-2"
          >
            ← Back to Sections
          </button>
          <div className="glass-panel rounded-2xl p-8 mb-6">
            <div className="flex items-center gap-4 mb-6">
              <span className="text-4xl">{section.icon}</span>
              <div>
                <h2 className="text-2xl font-bold text-slate-100">{section.title}</h2>
                <p className="text-slate-400">{section.description}</p>
              </div>
            </div>
            <div className="space-y-6">
              {section.content.map((paragraph, i) => (
                <div key={i} className="pl-4 border-l-2 border-cyan-accent/20">
                  <p className="text-slate-300 leading-relaxed">{paragraph}</p>
                </div>
              ))}
            </div>
          </div>
          <button
            onClick={() => setShowQuiz(true)}
            className="w-full py-4 bg-gradient-to-r from-cyan-accent/80 to-blue-accent/80 hover:from-cyan-accent hover:to-blue-accent text-navy-950 font-bold rounded-xl text-lg transition-all transform hover:scale-[1.02]"
          >
            📝 Take Quiz ({section.quiz.length} questions)
          </button>
        </main>
      </div>
    );
  }

  const completedCount = Object.values(progress).filter(p => p.completed).length;
  const totalSections = theorySections.length;
  const overallProgress = totalSections > 0 ? Math.round((completedCount / totalSections) * 100) : 0;

  return (
    <div className="min-h-screen">
      <NavBar user={user} currentView="theory" setView={setView} onLogout={() => setView("dashboard")} />
      <main className="max-w-5xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-100 mb-2">📖 Theory Modules</h1>
            <p className="text-slate-400">Master the fundamentals of UAS operations</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-slate-500 uppercase tracking-wider">Overall Progress</p>
            <p className="text-2xl font-bold text-cyan-accent">{overallProgress}%</p>
            <div className="w-32 h-2 bg-navy-700 rounded-full mt-1">
              <div className="h-full bg-gradient-to-r from-cyan-accent to-teal-accent rounded-full transition-all" style={{ width: `${overallProgress}%` }} />
            </div>
          </div>
        </div>

        <div className="grid gap-4">
          {theorySections.map((sec, idx) => {
            const p = progress[sec.id];
            return (
              <button
                key={sec.id}
                onClick={() => setActiveSection(sec.id)}
                className="glass-panel rounded-xl p-6 text-left hover:border-cyan-accent/30 transition-all group"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-navy-700/50 flex items-center justify-center text-2xl flex-shrink-0 group-hover:bg-cyan-accent/10 transition-colors">
                    {sec.icon}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs text-slate-500 font-mono">MODULE {idx + 1}</span>
                      {p?.completed && <span className="text-xs text-success bg-success/10 px-2 py-0.5 rounded-full">✓ Completed</span>}
                    </div>
                    <h3 className="text-lg font-semibold text-slate-100">{sec.title}</h3>
                    <p className="text-sm text-slate-400">{sec.description}</p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    {p?.score ? (
                      <div>
                        <p className="text-sm text-slate-500">Score</p>
                        <p className={`text-xl font-bold ${p.score >= 80 ? "text-success" : p.score >= 60 ? "text-warning" : "text-danger"}`}>
                          {p.score}%
                        </p>
                      </div>
                    ) : (
                      <span className="text-cyan-accent text-sm">Start →</span>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </main>
    </div>
  );
}

function QuizView({ section, onComplete, onBack }: {
  section: { title: string; quiz: QuizQuestion[] };
  onComplete: (score: number) => Promise<void>;
  onBack: () => void;
}) {
  const [currentQ, setCurrentQ] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [answered, setAnswered] = useState(false);
  const [correct, setCorrect] = useState(0);
  const [finished, setFinished] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const q = section.quiz[currentQ];

  const handleAnswer = (idx: number) => {
    if (answered) return;
    setSelected(idx);
    setAnswered(true);
    if (idx === q.correctIndex) setCorrect(c => c + 1);
  };

  const nextQuestion = async () => {
    if (currentQ + 1 >= section.quiz.length) {
      setFinished(true);
      const score = Math.round(((correct + (selected === q?.correctIndex ? 0 : 0)) / section.quiz.length) * 100);
      // correct count already includes this question if right
      const finalScore = Math.round((correct / section.quiz.length) * 100);
      setSubmitting(true);
      await onComplete(finalScore);
      setSubmitting(false);
    } else {
      setCurrentQ(c => c + 1);
      setSelected(null);
      setAnswered(false);
    }
  };

  if (finished) {
    const finalScore = Math.round((correct / section.quiz.length) * 100);
    return (
      <main className="max-w-2xl mx-auto px-4 py-16 text-center">
        <div className="glass-panel rounded-2xl p-12">
          <span className="text-6xl block mb-4">{finalScore >= 80 ? "🏆" : finalScore >= 60 ? "✅" : "📚"}</span>
          <h2 className="text-3xl font-bold text-slate-100 mb-2">Quiz Complete!</h2>
          <p className="text-5xl font-bold my-6">
            <span className={finalScore >= 80 ? "text-success" : finalScore >= 60 ? "text-warning" : "text-danger"}>
              {finalScore}%
            </span>
          </p>
          <p className="text-slate-400 mb-2">{correct} of {section.quiz.length} correct</p>
          <p className="text-sm text-slate-500 mb-8">
            {finalScore >= 80 ? "Excellent! You've mastered this section." : finalScore >= 60 ? "Good job! You passed. Review materials for a higher score." : "Keep studying! You need 60% to pass."}
          </p>
          <button
            onClick={onBack}
            disabled={submitting}
            className="px-8 py-3 bg-cyan-accent/10 text-cyan-accent border border-cyan-accent/30 rounded-lg hover:bg-cyan-accent/20 transition-all"
          >
            Back to Theory
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="max-w-2xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <button onClick={onBack} className="text-sm text-cyan-accent hover:text-cyan-accent/80">← Back</button>
        <span className="text-sm text-slate-400">Question {currentQ + 1} of {section.quiz.length}</span>
      </div>
      <div className="w-full h-1.5 bg-navy-700 rounded-full mb-8">
        <div className="h-full bg-gradient-to-r from-cyan-accent to-teal-accent rounded-full transition-all" style={{ width: `${((currentQ + 1) / section.quiz.length) * 100}%` }} />
      </div>
      <div className="glass-panel rounded-2xl p-8">
        <h3 className="text-xl font-semibold text-slate-100 mb-6">{q.question}</h3>
        <div className="space-y-3">
          {q.options.map((opt, idx) => {
            let cls = "glass-panel rounded-lg p-4 text-left w-full transition-all border ";
            if (answered) {
              if (idx === q.correctIndex) cls += "border-success/50 bg-success/10 text-success";
              else if (idx === selected) cls += "border-danger/50 bg-danger/10 text-danger";
              else cls += "border-navy-600 text-slate-500";
            } else {
              cls += "border-navy-600 hover:border-cyan-accent/40 text-slate-200 cursor-pointer hover:bg-navy-700/50";
            }
            return (
              <button key={idx} onClick={() => handleAnswer(idx)} className={cls} disabled={answered}>
                <span className="font-mono text-xs mr-3 opacity-60">{String.fromCharCode(65 + idx)}</span>
                {opt}
              </button>
            );
          })}
        </div>
        {answered && (
          <div className="mt-6">
            <div className="bg-navy-800/50 rounded-lg p-4 mb-4 border border-cyan-accent/10">
              <p className="text-sm text-cyan-accent font-semibold mb-1">💡 Explanation</p>
              <p className="text-sm text-slate-300">{q.explanation}</p>
            </div>
            <button onClick={nextQuestion} className="w-full py-3 bg-cyan-accent/10 text-cyan-accent border border-cyan-accent/30 rounded-lg hover:bg-cyan-accent/20 transition-all font-medium">
              {currentQ + 1 >= section.quiz.length ? "Finish Quiz" : "Next Question →"}
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
