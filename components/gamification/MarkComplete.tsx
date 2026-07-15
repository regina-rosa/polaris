"use client";

import { useEffect, useState } from "react";
import {
  getKnowledgeCompletion,
  markKnowledgeComplete,
  type KnowledgeModuleId,
} from "@/lib/gamification";

export default function MarkComplete({
  moduleId,
  label,
}: {
  moduleId: KnowledgeModuleId;
  label: string;
}) {
  const [done, setDone] = useState(false);

  useEffect(() => {
    setDone(!!getKnowledgeCompletion()[moduleId]);
  }, [moduleId]);

  function complete() {
    markKnowledgeComplete(moduleId);
    setDone(true);
  }

  return (
    <div className="mt-8 flex items-center justify-between gap-4 rounded-2xl border border-indigo-200 bg-indigo-50 p-5">
      <div>
        <p className="text-sm font-semibold text-indigo-800">
          {done ? "✓ Module completed" : `Sudah paham ${label}?`}
        </p>
        <p className="mt-0.5 text-xs text-indigo-500">
          {done ? "Nice — this module is checked off your Knowledge Hub progress." : "Tandai selesai untuk dapat XP dan track progress di Achievements."}
        </p>
      </div>
      <button
        onClick={complete}
        disabled={done}
        className={`shrink-0 rounded-full px-5 py-2.5 text-sm font-semibold transition ${
          done
            ? "bg-green-100 text-green-700"
            : "bg-indigo-600 text-white shadow-sm hover:bg-indigo-700"
        }`}
      >
        {done ? "✓ Completed" : "Mark as Complete +40 XP"}
      </button>
    </div>
  );
}
