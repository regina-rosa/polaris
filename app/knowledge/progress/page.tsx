"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import KnowledgeShell from "@/components/KnowledgeShell";
import {
  useGameState,
  getLevelInfo,
  BADGES,
  STORAGE_KEYS,
  KNOWLEDGE_MODULES,
  type BadgeId,
} from "@/lib/gamification";

// Totals documented in the README / Audit Toolkit footer.
const TOTAL_TOOLKIT_CONTROLS = 265; // ISO 27001 (114) + NIST CSF (108) + SOC 2 (43)
const TOTAL_INTERVIEW_QUESTIONS = 30;

function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export default function AchievementsPage() {
  const game = useGameState();
  const { level, xpIntoLevel, xpForLevel, progressPct } = getLevelInfo(game.xp);

  const [moduleProgress, setModuleProgress] = useState({
    toolkitChecked: 0,
    interviewKnown: 0,
    knowledgeDone: 0,
    simStep: 1,
  });

  useEffect(() => {
    const toolkit = readJSON<Record<string, boolean>>(STORAGE_KEYS.toolkit, {});
    const interview = readJSON<Record<string, boolean>>(STORAGE_KEYS.interviewKnown, {});
    const knowledge = readJSON<Record<string, boolean>>(STORAGE_KEYS.knowledgeComplete, {});
    const simStep = readJSON<number>(STORAGE_KEYS.simStep, 1);

    setModuleProgress({
      toolkitChecked: Object.values(toolkit).filter(Boolean).length,
      interviewKnown: Object.values(interview).filter(Boolean).length,
      knowledgeDone: KNOWLEDGE_MODULES.filter((m) => knowledge[m]).length,
      simStep,
    });
  }, [game.awarded]);

  const simReportGenerated = !!game.awarded["sim-report-generated"];

  const modules = [
    { title: "Audit Toolkit", href: "/audit-toolkit", value: moduleProgress.toolkitChecked, total: TOTAL_TOOLKIT_CONTROLS, icon: "📝" },
    { title: "Interview Lab", href: "/interview-lab", value: moduleProgress.interviewKnown, total: TOTAL_INTERVIEW_QUESTIONS, icon: "🎤" },
    { title: "Knowledge Hub", href: "/knowledge", value: moduleProgress.knowledgeDone, total: KNOWLEDGE_MODULES.length, icon: "📚" },
    { title: "Audit Simulation", href: "/audit-simulation", value: simReportGenerated ? 5 : moduleProgress.simStep, total: 5, icon: "🧪" },
  ];

  const badgeIds = Object.keys(BADGES) as BadgeId[];
  const earnedBadges = badgeIds.filter((id) => game.badges.includes(id));
  const lockedBadges = badgeIds.filter((id) => !game.badges.includes(id));

  return (
    <KnowledgeShell
      title="🏆 Achievements"
      subtitle="Your real progress across Polaris — XP, streaks, badges, and where you stand in each module."
      titleClassName="text-4xl"
    >
      {/* ── Level / XP / Streak header ── */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-[2rem] border border-indigo-200 bg-gradient-to-br from-indigo-600 to-blue-600 p-6 text-white shadow-sm">
          <p className="text-xs uppercase tracking-[0.26em] text-indigo-200 font-medium">Level</p>
          <h2 className="mt-3 text-5xl font-bold">{level}</h2>
          <div className="mt-4 h-2 rounded-full bg-white/20">
            <div className="h-full rounded-full bg-white transition-all" style={{ width: `${progressPct}%` }} />
          </div>
          <p className="mt-2 text-xs text-indigo-100">
            {xpIntoLevel}/{xpForLevel} XP to level {level + 1} · {game.xp} XP total
          </p>
        </div>

        <div className="rounded-[2rem] border border-blue-200 bg-white p-6 shadow-sm">
          <p className="text-xs uppercase tracking-[0.26em] text-slate-600 font-medium">Daily streak</p>
          <h2 className="mt-3 text-4xl font-bold text-orange-500">🔥 {game.streakCount}</h2>
          <p className="mt-2 text-sm text-slate-600">
            {game.streakCount > 0
              ? `${game.streakCount} day${game.streakCount === 1 ? "" : "s"} in a row — come back tomorrow`
              : "Complete anything on Polaris today to start a streak"}
          </p>
        </div>

        <div className="rounded-[2rem] border border-blue-200 bg-white p-6 shadow-sm">
          <p className="text-xs uppercase tracking-[0.26em] text-slate-600 font-medium">Badges earned</p>
          <h2 className="mt-3 text-4xl font-bold text-slate-800">
            {earnedBadges.length} / {badgeIds.length}
          </h2>
          <p className="mt-2 text-sm text-slate-600">Best Quiz Sprint streak: {game.quizBestStreak}</p>
        </div>
      </div>

      {/* ── Module progress ── */}
      <div className="mt-8">
        <h2 className="text-2xl font-bold text-slate-800 mb-6">Module progress</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          {modules.map((m) => {
            const pct = m.total === 0 ? 0 : Math.round((m.value / m.total) * 100);
            return (
              <Link
                key={m.title}
                href={m.href}
                className="block rounded-[2rem] border border-blue-200 bg-white p-6 shadow-sm transition-all hover:border-indigo-300 hover:shadow-md"
              >
                <div className="flex items-center justify-between">
                  <p className="font-semibold text-slate-800">
                    {m.icon} {m.title}
                  </p>
                  <span className="text-sm font-bold text-indigo-600">{pct}%</span>
                </div>
                <div className="mt-3 h-2 rounded-full bg-blue-100">
                  <div className="h-full rounded-full bg-indigo-500 transition-all" style={{ width: `${pct}%` }} />
                </div>
                <p className="mt-2 text-xs text-slate-400">
                  {m.value} / {m.total}
                </p>
              </Link>
            );
          })}
        </div>
      </div>

      {/* ── Badges ── */}
      <div className="mt-8 rounded-[2rem] border border-blue-200 bg-white p-6 shadow-sm">
        <h2 className="text-2xl font-bold text-slate-800 mb-6">Badges</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {earnedBadges.map((id) => (
            <div key={id} className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4">
              <span className="text-3xl">{BADGES[id].icon}</span>
              <div>
                <p className="text-sm font-semibold text-amber-800">{BADGES[id].label}</p>
                <p className="mt-0.5 text-xs text-amber-700">{BADGES[id].description}</p>
              </div>
            </div>
          ))}
          {lockedBadges.map((id) => (
            <div key={id} className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 opacity-60">
              <span className="text-3xl grayscale">{BADGES[id].icon}</span>
              <div>
                <p className="text-sm font-semibold text-slate-600">{BADGES[id].label}</p>
                <p className="mt-0.5 text-xs text-slate-400">{BADGES[id].description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </KnowledgeShell>
  );
}
