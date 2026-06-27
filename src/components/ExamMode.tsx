"use client";

import { useState } from "react";
import type { UserData, AppView } from "@/app/page";
import NavBar from "./NavBar";
import { theorySections } from "@/lib/theory-data";

interface ExamModeProps {
  user: UserData;
  setView: (view: AppView) => void;
  token: string | null;
  refreshUser: () => Promise<void>;
}

interface ExamQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  sectionTitle: string;
}

export default function ExamMode({ user, setView, token, refreshUser }: ExamModeProps) {
  const [examStarted, setExamStarted] = useState(false);
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>([]);
  const [examFinished, setExamFinished] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Generate exam from all theory sections
  const examQuestions: ExamQuestion[] = theorySections.flatMap(section =>
    section.quiz.map(q => ({
      question: q.question,
      options: q.options,
      correctIndex: q.correctIndex,
      sectionTitle: section.title,
    }))
  );

  const totalQuestions = examQuestions.length;
  const minLevel = 3;

  const startExam = () => {
    setExamStarted(true);
    setCurrentQ(0);
    setAnswers(new Array(totalQuestions).fill(null));
    setExamFinished(false);
  };

  const selectAnswer = (idx: number) => {
    setAnswers(prev => {
      const next = [...prev];
      next[currentQ] = idx;
      return next;
    });
  };

  const finishExam = async () => {
    setExamFinished(true);
    setSubmitting(true);

    let correct = 0;
    for (let idx = 0; idx < answers.length; idx++) {
      if (answers[idx] === examQuestions[idx].correctIndex) correct++;
    }
    const score = Math.round((correct / totalQuestions) * 100);
    const passed = score >= 80;

    try {
      await fetch("/api/missions/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          missionId: "certification-exam",
          missionType: "exam",
          difficulty: "advanced",
          score,
          maxScore: 100,
          duration: 0,
          weatherCondition: null,
          errors: [],
          aiRecommendations: passed
            ? ["Congratulations! You've demonstrated comprehensive knowledge of UAS operations."]
            : ["Review the theory sections and try again. Focus on your weak areas."],
        }),
        credentials: "include",
      });
      await refreshUser();
    } catch {
      // ignore
    }
    setSubmitting(false);
  };

  if (examFinished) {
    let correct = 0;
    for (let idx = 0; idx < answers.length; idx++) {
      if (answers[idx] === examQuestions[idx].correctIndex) correct++;
    }
    const score = Math.round((correct / totalQuestions) * 100);
    const passed = score >= 80;

    return (
      <div className="min-h-screen">
        <NavBar user={user} currentView="exam" setView={setView} onLogout={() => setView("dashboard")} />
        <main className="max-w-2xl mx-auto px-4 py-16 text-center">
          <div className="glass-panel rounded-2xl p-12">
            <span className="text-7xl block mb-6">{passed ? "🎓" : "📋"}</span>
            <h2 className="text-3xl font-bold text-slate-100 mb-2">
              {passed ? "Certification Exam Passed!" : "Exam Complete"}
            </h2>
            <p className="text-6xl font-bold my-6">
              <span className={passed ? "text-success" : score >= 60 ? "text-warning" : "text-danger"}>
                {score}%
              </span>
            </p>
            <p className="text-slate-400 mb-2">{correct} of {totalQuestions} correct</p>
            <p className="text-sm text-slate-500 mb-4">Passing score: 80%</p>
            
            {passed ? (
              <div className="bg-success/10 border border-success/30 rounded-xl p-6 mb-6">
                <p className="text-success font-semibold">🎉 Congratulations!</p>
                <p className="text-sm text-slate-300 mt-2">You have successfully completed the NeuroPilot UAS Operator Certification. Your certificate has been issued.</p>
              </div>
            ) : (
              <div className="bg-warning/10 border border-warning/30 rounded-xl p-6 mb-6">
                <p className="text-warning font-semibold">Keep Learning!</p>
                <p className="text-sm text-slate-300 mt-2">Review the theory sections and complete more practice missions before retaking the exam.</p>
              </div>
            )}

            {/* Section breakdown */}
            <div className="text-left mb-6">
              <h4 className="text-sm font-semibold text-slate-400 mb-3">Section Breakdown</h4>
              {theorySections.map((section) => {
                const sectionQs = examQuestions.filter(q => q.sectionTitle === section.title);
                const startIdx = examQuestions.indexOf(sectionQs[0]);
                const sectionCorrect = sectionQs.reduce((acc, _, i) => {
                  const idx = startIdx + i;
                  return acc + (answers[idx] === examQuestions[idx].correctIndex ? 1 : 0);
                }, 0);
                const sectionPct = Math.round((sectionCorrect / sectionQs.length) * 100);
                return (
                  <div key={section.id} className="flex items-center justify-between bg-navy-800/30 rounded-lg p-3 mb-2">
                    <span className="text-sm text-slate-300">{section.icon} {section.title}</span>
                    <span className={`text-sm font-bold ${sectionPct >= 80 ? "text-success" : sectionPct >= 60 ? "text-warning" : "text-danger"}`}>
                      {sectionPct}%
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setView("theory")}
                className="flex-1 py-3 bg-navy-700/50 text-slate-300 border border-navy-600 rounded-lg hover:bg-navy-600/50 transition-all"
              >
                📖 Review Theory
              </button>
              <button
                onClick={() => { setExamFinished(false); setExamStarted(false); }}
                className="flex-1 py-3 bg-cyan-accent/10 text-cyan-accent border border-cyan-accent/30 rounded-lg hover:bg-cyan-accent/20 transition-all"
              >
                🔄 Retake Exam
              </button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (examStarted) {
    const q = examQuestions[currentQ];
    return (
      <div className="min-h-screen">
        <NavBar user={user} currentView="exam" setView={setView} onLogout={() => setView("dashboard")} />
        <main className="max-w-2xl mx-auto px-4 py-8">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs text-slate-500">{q.sectionTitle}</span>
            <span className="text-sm text-slate-400 font-mono">
              {currentQ + 1} / {totalQuestions}
            </span>
          </div>

          <div className="w-full h-1.5 bg-navy-700 rounded-full mb-8">
            <div className="h-full bg-gradient-to-r from-cyan-accent to-teal-accent rounded-full transition-all" style={{ width: `${((currentQ + 1) / totalQuestions) * 100}%` }} />
          </div>

          <div className="glass-panel rounded-2xl p-8">
            <h3 className="text-xl font-semibold text-slate-100 mb-6">{q.question}</h3>
            <div className="space-y-3">
              {q.options.map((opt, idx) => (
                <button
                  key={idx}
                  onClick={() => selectAnswer(idx)}
                  className={`w-full text-left glass-panel rounded-lg p-4 transition-all border ${
                    answers[currentQ] === idx
                      ? "border-cyan-accent/50 bg-cyan-accent/10 text-cyan-accent"
                      : "border-navy-600 hover:border-cyan-accent/30 text-slate-200"
                  }`}
                >
                  <span className="font-mono text-xs mr-3 opacity-60">{String.fromCharCode(65 + idx)}</span>
                  {opt}
                </button>
              ))}
            </div>

            <div className="flex gap-3 mt-8">
              <button
                onClick={() => setCurrentQ(c => Math.max(0, c - 1))}
                disabled={currentQ === 0}
                className="flex-1 py-3 bg-navy-700/50 text-slate-300 rounded-lg hover:bg-navy-600/50 transition-all disabled:opacity-30"
              >
                ← Previous
              </button>
              {currentQ + 1 >= totalQuestions ? (
                <button
                  onClick={finishExam}
                  disabled={answers.includes(null) || submitting}
                  className="flex-1 py-3 bg-gradient-to-r from-cyan-accent to-blue-accent text-navy-950 font-bold rounded-lg hover:shadow-lg transition-all disabled:opacity-50"
                >
                  Submit Exam
                </button>
              ) : (
                <button
                  onClick={() => setCurrentQ(c => c + 1)}
                  className="flex-1 py-3 bg-cyan-accent/10 text-cyan-accent border border-cyan-accent/30 rounded-lg hover:bg-cyan-accent/20 transition-all"
                >
                  Next →
                </button>
              )}
            </div>
          </div>

          {/* Question navigator */}
          <div className="mt-6 glass-panel rounded-xl p-4">
            <p className="text-xs text-slate-500 mb-3">Question Navigator</p>
            <div className="flex flex-wrap gap-2">
              {examQuestions.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrentQ(i)}
                  className={`w-8 h-8 rounded-md text-xs font-mono transition-all ${
                    i === currentQ
                      ? "bg-cyan-accent text-navy-950 font-bold"
                      : answers[i] !== null
                        ? "bg-cyan-accent/20 text-cyan-accent border border-cyan-accent/30"
                        : "bg-navy-800/50 text-slate-500 border border-navy-600"
                  }`}
                >
                  {i + 1}
                </button>
              ))}
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <NavBar user={user} currentView="exam" setView={setView} onLogout={() => setView("dashboard")} />
      <main className="max-w-2xl mx-auto px-4 py-16">
        <div className="glass-panel rounded-2xl p-8 text-center">
          <span className="text-6xl block mb-6">📝</span>
          <h2 className="text-3xl font-bold text-slate-100 mb-3">Certification Examination</h2>
          <p className="text-slate-400 mb-8 max-w-md mx-auto">
            Demonstrate your knowledge of UAS operations, regulations, and safety procedures.
            Score 80% or higher to receive your operator certificate.
          </p>

          <div className="grid grid-cols-3 gap-4 mb-8">
            <div className="bg-navy-800/50 rounded-lg p-3">
              <p className="text-xs text-slate-500">Questions</p>
              <p className="text-xl font-bold text-slate-200">{totalQuestions}</p>
            </div>
            <div className="bg-navy-800/50 rounded-lg p-3">
              <p className="text-xs text-slate-500">Passing Score</p>
              <p className="text-xl font-bold text-cyan-accent">80%</p>
            </div>
            <div className="bg-navy-800/50 rounded-lg p-3">
              <p className="text-xs text-slate-500">Min Level</p>
              <p className="text-xl font-bold text-teal-accent">{minLevel}</p>
            </div>
          </div>

          {user.level >= minLevel ? (
            <button
              onClick={startExam}
              className="px-10 py-4 bg-gradient-to-r from-cyan-accent to-blue-accent text-navy-950 font-bold rounded-xl text-lg hover:shadow-lg hover:shadow-cyan-accent/20 transition-all transform hover:scale-105"
            >
              🎓 Start Examination
            </button>
          ) : (
            <div className="bg-warning/10 border border-warning/30 rounded-xl p-6">
              <p className="text-warning font-semibold mb-2">Level {minLevel} Required</p>
              <p className="text-sm text-slate-400">Complete theory modules and practice missions to reach level {minLevel} before taking the exam.</p>
              <p className="text-sm text-slate-500 mt-2">Your current level: {user.level}</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
