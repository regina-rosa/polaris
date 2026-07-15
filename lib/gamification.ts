"use client";

import { useSyncExternalStore } from "react";

// ─── STORAGE KEYS ───────────────────────────────────────────────────────────
// Shared keys so every page and the Achievements dashboard agree on where
// per-module progress lives.

export const STORAGE_KEYS = {
  gameState: "polaris-gamestate",
  toolkit: "polaris-toolkit-state",
  interviewKnown: "polaris-interview-known",
  simStep: "polaris-sim-step",
  simRisks: "polaris-sim-risks",
  simControls: "polaris-sim-controls",
  simNotes: "polaris-sim-notes",
  simEvidence: "polaris-sim-evidence",
  simReportGenerated: "polaris-sim-report-generated",
  knowledgeComplete: "polaris-knowledge-complete",
} as const;

// ─── BADGES ─────────────────────────────────────────────────────────────────

export type BadgeId =
  | "first-steps"
  | "toolkit-iso27001-master"
  | "toolkit-nist-csf-master"
  | "toolkit-soc2-master"
  | "toolkit-completionist"
  | "audit-sim-graduate"
  | "knowledge-graduate"
  | "interview-ready"
  | "quiz-sharpshooter"
  | "streak-3"
  | "streak-7"
  | "streak-30"
  | "level-5"
  | "level-10";

export const BADGES: Record<BadgeId, { label: string; icon: string; description: string }> = {
  "first-steps": { icon: "🌱", label: "First Steps", description: "Earned your first XP on Polaris." },
  "toolkit-iso27001-master": { icon: "🔐", label: "ISO 27001 Master", description: "Checked all 114 ISO 27001 controls in the Audit Toolkit." },
  "toolkit-nist-csf-master": { icon: "🛡️", label: "NIST CSF Master", description: "Checked all 108 NIST CSF subcategories in the Audit Toolkit." },
  "toolkit-soc2-master": { icon: "📋", label: "SOC 2 Master", description: "Checked all 43 SOC 2 criteria in the Audit Toolkit." },
  "toolkit-completionist": { icon: "🏅", label: "Toolkit Completionist", description: "Completed all three framework checklists." },
  "audit-sim-graduate": { icon: "🎓", label: "Audit Graduate", description: "Generated a full audit report in Audit Simulation." },
  "knowledge-graduate": { icon: "📚", label: "Knowledge Graduate", description: "Completed all 4 Knowledge Hub modules." },
  "interview-ready": { icon: "🎤", label: "Interview Ready", description: "Marked every Interview Lab question as known." },
  "quiz-sharpshooter": { icon: "🎯", label: "Quiz Sharpshooter", description: "Hit a 10-question streak in Quiz Sprint." },
  "streak-3": { icon: "🔥", label: "3-Day Streak", description: "Studied on Polaris 3 days in a row." },
  "streak-7": { icon: "🔥", label: "7-Day Streak", description: "Studied on Polaris 7 days in a row." },
  "streak-30": { icon: "🔥", label: "30-Day Streak", description: "Studied on Polaris 30 days in a row." },
  "level-5": { icon: "⭐", label: "Level 5", description: "Reached level 5." },
  "level-10": { icon: "🌟", label: "Level 10", description: "Reached level 10." },
};

// ─── CORE STATE ─────────────────────────────────────────────────────────────

type GameState = {
  xp: number;
  awarded: Record<string, number>;
  badges: BadgeId[];
  streakCount: number;
  lastActiveDate: string | null;
  quizBestStreak: number;
};

const DEFAULT_STATE: GameState = {
  xp: 0,
  awarded: {},
  badges: [],
  streakCount: 0,
  lastActiveDate: null,
  quizBestStreak: 0,
};

let state: GameState = DEFAULT_STATE;
let hydrated = false;
const listeners = new Set<() => void>();

function today(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function daysBetween(a: string, b: string): number {
  return Math.round((new Date(b).getTime() - new Date(a).getTime()) / 86_400_000);
}

function load(): GameState {
  if (typeof window === "undefined") return DEFAULT_STATE;
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.gameState);
    if (!raw) return DEFAULT_STATE;
    return { ...DEFAULT_STATE, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_STATE;
  }
}

function persist() {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEYS.gameState, JSON.stringify(state));
}

function emit() {
  for (const l of listeners) l();
}

function ensureHydrated() {
  if (!hydrated && typeof window !== "undefined") {
    state = load();
    hydrated = true;
  }
}

function withBadge(s: GameState, id: BadgeId): GameState {
  if (s.badges.includes(id)) return s;
  return { ...s, badges: [...s.badges, id] };
}

function applyStreak(s: GameState): GameState {
  const t = today();
  if (s.lastActiveDate === t) return s;

  let next = { ...s };
  if (s.lastActiveDate) {
    const diff = daysBetween(s.lastActiveDate, t);
    next.streakCount = diff === 1 ? s.streakCount + 1 : 1;
  } else {
    next.streakCount = 1;
  }
  next.lastActiveDate = t;

  if (next.streakCount >= 3) next = withBadge(next, "streak-3");
  if (next.streakCount >= 7) next = withBadge(next, "streak-7");
  if (next.streakCount >= 30) next = withBadge(next, "streak-30");
  return next;
}

function applyLevelBadges(s: GameState): GameState {
  let next = s;
  const { level } = getLevelInfo(s.xp);
  if (level >= 5) next = withBadge(next, "level-5");
  if (level >= 10) next = withBadge(next, "level-10");
  return next;
}

// ─── LEVEL CURVE ────────────────────────────────────────────────────────────
// Cumulative XP required to reach level L: 50 * L * (L - 1)

export function getLevelInfo(xp: number) {
  let level = 1;
  while (50 * (level + 1) * level <= xp) level++;
  const currentFloor = 50 * level * (level - 1);
  const nextFloor = 50 * (level + 1) * level;
  const xpIntoLevel = xp - currentFloor;
  const xpForLevel = nextFloor - currentFloor;
  return {
    level,
    xpIntoLevel,
    xpForLevel,
    progressPct: Math.round((xpIntoLevel / xpForLevel) * 100),
  };
}

// ─── PUBLIC API ─────────────────────────────────────────────────────────────

/** Awards XP for a one-time action identified by sourceId. Returns false if already awarded. */
export function awardXP(sourceId: string, amount: number): boolean {
  ensureHydrated();
  if (state.awarded[sourceId]) return false;

  let next: GameState = {
    ...state,
    awarded: { ...state.awarded, [sourceId]: amount },
    xp: state.xp + amount,
  };
  next = applyStreak(next);
  if (next.xp > 0) next = withBadge(next, "first-steps");
  next = applyLevelBadges(next);

  state = next;
  persist();
  emit();
  return true;
}

export function grantBadgeExternal(id: BadgeId) {
  ensureHydrated();
  if (state.badges.includes(id)) return;
  state = withBadge(state, id);
  persist();
  emit();
}

/** Called at the end of a Quiz Sprint round to track best streak + touch the daily streak. */
export function recordQuizStreak(streak: number) {
  ensureHydrated();
  let next = state;
  if (streak > next.quizBestStreak) next = { ...next, quizBestStreak: streak };
  if (streak >= 10) next = withBadge(next, "quiz-sharpshooter");
  next = applyStreak(next);
  state = next;
  persist();
  emit();
}

export function getGameState(): GameState {
  ensureHydrated();
  return state;
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export function useGameState() {
  return useSyncExternalStore(subscribe, getGameState, () => DEFAULT_STATE);
}

// ─── KNOWLEDGE MODULE COMPLETION ────────────────────────────────────────────

export const KNOWLEDGE_MODULES = ["iso27002", "nist-csf", "audit-evidence", "risk-assessment"] as const;
export type KnowledgeModuleId = (typeof KNOWLEDGE_MODULES)[number];

export function getKnowledgeCompletion(): Record<string, boolean> {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.knowledgeComplete) || "{}");
  } catch {
    return {};
  }
}

export function markKnowledgeComplete(id: KnowledgeModuleId) {
  const completion = getKnowledgeCompletion();
  if (completion[id]) return;
  completion[id] = true;
  localStorage.setItem(STORAGE_KEYS.knowledgeComplete, JSON.stringify(completion));
  awardXP(`knowledge-${id}`, 40);
  if (KNOWLEDGE_MODULES.every((m) => completion[m])) {
    grantBadgeExternal("knowledge-graduate");
  }
}
