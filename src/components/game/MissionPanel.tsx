"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type {
  CheckStepResult,
  Level,
  Option,
  SimulationHop,
  SimulationScenario,
  Step,
} from "@/engine/types";
import { RunRequestPanel } from "./RunRequestPanel";

interface SimulationControlsProps {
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

interface MissionPanelProps {
  level: Level;
  stepIndex: number;
  currentStep: Step | null;
  score: number;
  completed: boolean;
  hintText: string | null;
  hintUsed: boolean;
  lastFeedback: CheckStepResult | null;
  simulation?: SimulationControlsProps;
  onChooseOption: (optionId: string) => void;
  onRunRequest: () => void;
  onUseHint: () => void;
  onReset: () => void;
}

function hashString(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function shuffleOptions(stepId: string, options: Option[]): Option[] {
  return [...options].sort(
    (a, b) => hashString(`${stepId}:${a.id}`) - hashString(`${stepId}:${b.id}`)
  );
}

export function MissionPanel({
  level,
  stepIndex,
  currentStep,
  score,
  completed,
  hintText,
  hintUsed,
  lastFeedback,
  simulation,
  onChooseOption,
  onRunRequest,
  onUseHint,
  onReset,
}: MissionPanelProps) {
  const totalSteps = level.steps.length;
  const [recapChoiceId, setRecapChoiceId] = useState<string | null>(null);
  const [mobileExpanded, setMobileExpanded] = useState(true);

  const shuffledOptions = useMemo(() => {
    if (!currentStep || currentStep.type !== "choice") return [];
    return shuffleOptions(currentStep.id, currentStep.options);
  }, [currentStep]);

  const recapOption = level.recap?.options.find((opt) => opt.id === recapChoiceId) ?? null;

  return (
    <aside
      aria-label="Mission panel"
      className={`border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-slate-800 bg-white/92 dark:bg-slate-900/88 backdrop-blur-md px-4 py-3 lg:p-4 overflow-y-auto flex flex-col gap-4 rounded-t-2xl lg:rounded-none shadow-[0_-4px_24px_rgba(15,23,42,0.12)] lg:shadow-none transition-[max-height] duration-200 lg:max-h-none ${
        mobileExpanded ? "max-h-[52vh]" : "max-h-14 overflow-hidden"
      }`}
    >
      <div className="flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Mission
          </h2>
          {!completed && currentStep ? (
            <span className="lg:hidden text-xs text-slate-500 dark:text-slate-400">
              {stepIndex + 1}/{totalSteps}
            </span>
          ) : null}
        </div>
        <div className="flex items-center gap-3">
          <span className="rounded-full bg-indigo-100 dark:bg-indigo-950/80 border border-indigo-300/70 dark:border-indigo-700/70 px-2.5 py-0.5 text-xs font-bold text-indigo-700 dark:text-indigo-300">
            Score: {score}
          </span>
          <button
            type="button"
            onClick={() => setMobileExpanded((prev) => !prev)}
            aria-expanded={mobileExpanded}
            className="lg:hidden rounded-md border border-slate-300 dark:border-slate-700 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:text-slate-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 cursor-pointer"
          >
            {mobileExpanded ? "Hide" : "Show"}
          </button>
        </div>
      </div>

      {completed ? (
        <div className="flex flex-col gap-4">
          <div className="rounded-xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/50 p-4">
            <div className="text-sm font-semibold text-emerald-950 dark:text-emerald-100">
              Level complete!
            </div>
            <p className="mt-1 text-sm text-emerald-900 dark:text-emerald-200">
              You finished <strong>{level.title}</strong> with{" "}
              <strong>{score} points</strong>.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Concepts learned
            </h3>
            <ul className="mt-2 flex flex-wrap gap-1.5">
              {level.concepts.map((concept) => (
                <li
                  key={concept}
                  className="rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-1 text-xs text-slate-700 dark:text-slate-200"
                >
                  {concept}
                </li>
              ))}
            </ul>
          </div>

          {level.recap ? (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3 flex flex-col gap-2">
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Recap question
              </div>
              <p className="text-xs leading-relaxed font-medium text-slate-900 dark:text-slate-100">
                {level.recap.question}
              </p>
              <div className="flex flex-col gap-1.5">
                {level.recap.options.map((option) => {
                  const selected = recapChoiceId === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => setRecapChoiceId(option.id)}
                      aria-pressed={selected}
                      className={`text-left rounded-lg border px-2.5 py-2 text-xs transition-colors cursor-pointer ${
                        selected
                          ? option.correct
                            ? "border-emerald-500 bg-emerald-50 text-emerald-950 dark:bg-emerald-950/50 dark:text-emerald-100"
                            : "border-rose-500 bg-rose-50 text-rose-950 dark:bg-rose-950/50 dark:text-rose-100"
                          : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:border-indigo-400"
                      }`}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
              {recapOption ? (
                <p
                  role="status"
                  className={`text-xs leading-relaxed ${
                    recapOption.correct
                      ? "text-emerald-700 dark:text-emerald-300"
                      : "text-rose-700 dark:text-rose-300"
                  }`}
                >
                  {recapOption.consequence}
                </p>
              ) : null}
            </div>
          ) : null}

          {simulation && simulation.scenarios.length > 0 ? (
            <RunRequestPanel {...simulation} />
          ) : null}

          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={onReset}
              className="w-full rounded-lg bg-indigo-600 px-3 py-2 text-sm font-medium text-white hover:bg-indigo-700 transition-colors cursor-pointer"
            >
              Play again
            </button>
            <Link
              href="/"
              className="w-full text-center rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
              Back to tracks
            </Link>
          </div>
        </div>
      ) : currentStep ? (
        <>
          {currentStep.type === "choice" ? (
            <div className="flex flex-col gap-2">
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {currentStep.question}
              </div>
              {shuffledOptions.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => onChooseOption(option.id)}
                  data-choice-option={option.id}
                  className="text-left rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-950/60 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 hover:border-indigo-500 hover:bg-indigo-50/60 dark:hover:bg-indigo-950/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 transition-colors cursor-pointer"
                >
                  {option.label}
                </button>
              ))}
            </div>
          ) : null}

          {currentStep.type === "run" ? (
            <div className="flex flex-col gap-3">
              {simulation && simulation.scenarios.length > 0 ? (
                <RunRequestPanel {...simulation} />
              ) : null}
              <button
                type="button"
                onClick={onRunRequest}
                data-run-request="true"
                className="w-full rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 transition-colors cursor-pointer"
              >
                Finish level
              </button>
            </div>
          ) : null}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onUseHint}
              className="rounded-lg border border-amber-300 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/40 px-3 py-1.5 text-xs font-medium text-amber-900 dark:text-amber-200 hover:bg-amber-100 dark:hover:bg-amber-900/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 transition-colors cursor-pointer"
            >
              {hintUsed ? "Hint shown (−2 pts)" : "Show hint (−2 pts)"}
            </button>
          </div>

          {hintText ? (
            <div className="rounded-xl border border-amber-200 dark:border-amber-800/80 bg-amber-50/60 dark:bg-amber-950/30 p-3 text-xs leading-relaxed text-amber-950 dark:text-amber-100">
              <strong>Hint:</strong> {hintText}
            </div>
          ) : null}
        </>
      ) : null}

      {lastFeedback ? (
        <div
          role="status"
          aria-live="polite"
          className={`rounded-xl border p-3 text-sm leading-relaxed ${
            lastFeedback.correct
              ? "border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200"
              : "border-rose-200 bg-rose-50 text-rose-900 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200"
          }`}
        >
          <div className="font-semibold text-xs uppercase tracking-wider mb-1">
            {lastFeedback.correct ? "Why that works" : "What goes wrong"}
          </div>
          {lastFeedback.message}
        </div>
      ) : null}

      <div className="mt-auto pt-3 border-t border-slate-200 dark:border-slate-800">
        <button
          type="button"
          onClick={onReset}
          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
        >
          Reset level
        </button>
      </div>
    </aside>
  );
}
