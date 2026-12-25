"use client";

import { useState, useSyncExternalStore } from "react";

const TUTORIAL_STORAGE_KEY = "systemcraft-tutorial-done";

const TIPS = [
  {
    title: "1. Place blocks",
    body: "Drag a block from the palette onto the canvas — or tap a block and tap the canvas.",
  },
  {
    title: "2. Connect the flow",
    body: "Drag between handles or tap two blocks in order to connect them. Wrong directions are explained right away.",
  },
  {
    title: "3. Inspect code & run requests",
    body: "Click any placed block to view simple code, and use Run request at the end to watch how traffic moves.",
  },
];

function subscribeTutorial(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("storage", callback);
  window.addEventListener("systemcraft-tutorial-updated", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("systemcraft-tutorial-updated", callback);
  };
}

function getTutorialDoneSnapshot(): boolean {
  try {
    return window.localStorage.getItem(TUTORIAL_STORAGE_KEY) === "1";
  } catch {
    return true;
  }
}

export function FirstTimeTutorial() {
  const [tipIndex, setTipIndex] = useState(0);
  const done = useSyncExternalStore(
    subscribeTutorial,
    getTutorialDoneSnapshot,
    () => true
  );

  if (done) return null;

  const dismiss = () => {
    try {
      window.localStorage.setItem(TUTORIAL_STORAGE_KEY, "1");
    } catch {
      // Ignore storage errors.
    }
    window.dispatchEvent(new Event("systemcraft-tutorial-updated"));
  };

  const tip = TIPS[tipIndex];
  const isLast = tipIndex >= TIPS.length - 1;

  return (
    <div
      className="fixed inset-x-4 bottom-4 sm:inset-x-auto sm:left-4 z-40 sm:w-80 rounded-2xl border border-indigo-300 dark:border-indigo-700 bg-white dark:bg-slate-900 p-4 shadow-xl"
      role="dialog"
      aria-label="Quick tutorial"
      data-tutorial="true"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
          Quick tip {tipIndex + 1} of {TIPS.length}
        </span>
        <button
          type="button"
          onClick={dismiss}
          data-tutorial-skip="true"
          className="text-xs text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded px-1 cursor-pointer"
        >
          Skip
        </button>
      </div>

      <h3 className="mt-1.5 text-sm font-semibold text-slate-900 dark:text-slate-100">
        {tip.title}
      </h3>
      <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
        {tip.body}
      </p>

      <div className="mt-3 flex items-center justify-between">
        <div className="flex gap-1" aria-hidden="true">
          {TIPS.map((_, idx) => (
            <span
              key={idx}
              className={`h-1.5 w-4 rounded-full ${
                idx === tipIndex
                  ? "bg-indigo-600"
                  : "bg-slate-200 dark:bg-slate-700"
              }`}
            />
          ))}
        </div>
        <button
          type="button"
          onClick={() => (isLast ? dismiss() : setTipIndex((i) => i + 1))}
          className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 cursor-pointer"
        >
          {isLast ? "Got it" : "Next"}
        </button>
      </div>
    </div>
  );
}
