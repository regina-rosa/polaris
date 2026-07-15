"use client";

import Link from "next/link";
import { getLevelInfo, useGameState } from "@/lib/gamification";

export default function XPBar() {
  const game = useGameState();
  const { level, xpIntoLevel, xpForLevel, progressPct } = getLevelInfo(game.xp);

  return (
    <Link
      href="/knowledge/progress"
      className="flex items-center gap-3 rounded-full border border-indigo-200 bg-white/70 px-4 py-2 shadow-sm transition hover:border-indigo-400"
    >
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-xs font-bold text-white">
        {level}
      </span>
      <div className="w-28">
        <div className="flex items-center justify-between text-[10px] font-semibold text-slate-500">
          <span>Level {level}</span>
          <span>
            {xpIntoLevel}/{xpForLevel} XP
          </span>
        </div>
        <div className="mt-1 h-1.5 rounded-full bg-indigo-100">
          <div
            className="h-full rounded-full bg-indigo-500 transition-all"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>
      {game.streakCount > 0 && (
        <span className="hidden items-center gap-1 rounded-full bg-orange-50 px-2 py-1 text-xs font-semibold text-orange-600 sm:flex">
          🔥 {game.streakCount}
        </span>
      )}
      <span className="hidden items-center gap-1 rounded-full bg-amber-50 px-2 py-1 text-xs font-semibold text-amber-600 sm:flex">
        🏅 {game.badges.length}
      </span>
    </Link>
  );
}
