"use client";

import type { SimulationHop, SimulationScenario } from "@/engine/types";
import { hasRejection } from "@/engine/simulation";

interface RunRequestPanelProps {
  scenarios: SimulationScenario[];
  selectedScenarioId: string;
  isPlaying: boolean;
  hopIndex: number;
  logs: SimulationHop[];
  done: boolean;
  onSelectScenario: (id: string) => void;
  onPlay: () => void;
  onPause: () => void;
  onStep: () => void;
  onReplay: () => void;
}

export function RunRequestPanel({
  scenarios,
  selectedScenarioId,
  isPlaying,
  hopIndex,
  logs,
  done,
  onSelectScenario,
  onPlay,
  onPause,
  onStep,
  onReplay,
}: RunRequestPanelProps) {
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3">
      <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
        Try a request scenario
      </div>

      <div className="grid grid-cols-1 gap-1.5">
        {scenarios.map((scenario) => {
          const active = scenario.id === selectedScenarioId;
          const isBreakCase = hasRejection(scenario);
          return (
            <button
              key={scenario.id}
              type="button"
              onClick={() => onSelectScenario(scenario.id)}
              aria-pressed={active}
              data-scenario-id={scenario.id}
              className={`flex items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 text-left text-xs font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                active
                  ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-950 dark:text-indigo-100"
                  : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-indigo-400"
              }`}
            >
              <span className="truncate">{scenario.title}</span>
              <span
                className={`shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
                  isBreakCase
                    ? "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300"
                    : "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                }`}
              >
                {isBreakCase ? "Break it" : "Happy"}
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap gap-1.5">
        {isPlaying ? (
          <button
            type="button"
            onClick={onPause}
            className="flex-1 rounded-lg bg-slate-800 dark:bg-slate-200 px-2.5 py-1.5 text-xs font-semibold text-white dark:text-slate-900 hover:opacity-90 cursor-pointer"
          >
            Pause
          </button>
        ) : (
          <button
            type="button"
            onClick={onPlay}
            data-sim-play="true"
            className="flex-1 rounded-lg bg-indigo-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 cursor-pointer"
          >
            {done && hopIndex >= 0 ? "Play again" : "Play"}
          </button>
        )}
        <button
          type="button"
          onClick={onStep}
          disabled={done && hopIndex >= 0}
          className="rounded-lg border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 cursor-pointer"
        >
          Step
        </button>
        <button
          type="button"
          onClick={onReplay}
          className="rounded-lg border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
        >
          Replay
        </button>
      </div>

      <div className="flex flex-col gap-1.5 max-h-48 overflow-y-auto pr-0.5" aria-live="polite">
        {logs.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Press Play or Step to watch the request travel across the canvas.
          </p>
        ) : (
          logs.map((hop, idx) => (
            <div
              key={`${hop.from}-${hop.to}-${idx}`}
              className={`rounded-lg border px-2.5 py-1.5 text-xs leading-snug ${
                hop.result === "rejected"
                  ? "border-rose-300 bg-rose-50 text-rose-900 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-200"
                  : "border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200"
              }`}
            >
              <span className="font-semibold mr-1">{idx + 1}.</span>
              {hop.log}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
