"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  clearProgress,
  createEmptyProgress,
  isSystemDesignUnlocked,
  loadProgress,
  PROGRESS_STORAGE_KEY,
  type ProgressData,
} from "@/store/progress";
import { MascotBuddy } from "./MascotBuddy";
import { ThinkingMascotVideo } from "./ThinkingMascotVideo";

interface LevelCatalogItem {
  key: string;
  track: string;
  levelId: string;
  stack: string;
  title: string;
  available: boolean;
  requiresAllTracks?: boolean;
}

const LEVEL_CATALOG: LevelCatalogItem[] = [
  {
    key: "backend/auth",
    track: "backend",
    levelId: "auth",
    stack: "express",
    title: "Backend: Authentication",
    available: true,
  },
  {
    key: "frontend/login",
    track: "frontend",
    levelId: "login",
    stack: "react",
    title: "Frontend: Login form",
    available: true,
  },
  {
    key: "database/users-posts",
    track: "database",
    levelId: "users-posts",
    stack: "postgres",
    title: "Database: Users and posts",
    available: true,
  },
  {
    key: "system-design/load-balancer",
    track: "system-design",
    levelId: "load-balancer",
    stack: "architecture",
    title: "System design: Load balancer",
    available: true,
    requiresAllTracks: true,
  },
  {
    key: "system-design/cache",
    track: "system-design",
    levelId: "cache",
    stack: "architecture",
    title: "System design: Cache",
    available: true,
    requiresAllTracks: true,
  },
  {
    key: "system-design/queue",
    track: "system-design",
    levelId: "queue",
    stack: "architecture",
    title: "System design: Queue & worker",
    available: true,
    requiresAllTracks: true,
  },
  {
    key: "system-design/read-replicas",
    track: "system-design",
    levelId: "read-replicas",
    stack: "architecture",
    title: "System design: Read replicas",
    available: true,
    requiresAllTracks: true,
  },
  {
    key: "system-design/cdn",
    track: "system-design",
    levelId: "cdn",
    stack: "architecture",
    title: "System design: CDN",
    available: true,
    requiresAllTracks: true,
  },
  {
    key: "system-design/failover",
    track: "system-design",
    levelId: "failover",
    stack: "architecture",
    title: "System design: Failover & HA",
    available: true,
    requiresAllTracks: true,
  },
  {
    key: "system-design/rate-limiter",
    track: "system-design",
    levelId: "rate-limiter",
    stack: "architecture",
    title: "System design: Rate limiter",
    available: true,
    requiresAllTracks: true,
  },
  {
    key: "system-design/consistent-hashing",
    track: "system-design",
    levelId: "consistent-hashing",
    stack: "architecture",
    title: "System design: Consistent hashing",
    available: true,
    requiresAllTracks: true,
  },
  {
    key: "system-design/sharding",
    track: "system-design",
    levelId: "sharding",
    stack: "architecture",
    title: "System design: DB sharding",
    available: true,
    requiresAllTracks: true,
  },
  {
    key: "system-design/url-shortener",
    track: "system-design",
    levelId: "url-shortener",
    stack: "architecture",
    title: "System design: URL shortener",
    available: true,
    requiresAllTracks: true,
  },
  {
    key: "system-design/lsm-vs-btree",
    track: "system-design",
    levelId: "lsm-vs-btree",
    stack: "architecture",
    title: "DDIA: LSM-Tree vs B-Tree",
    available: true,
    requiresAllTracks: true,
  },
  {
    key: "system-design/quorums",
    track: "system-design",
    levelId: "quorums",
    stack: "architecture",
    title: "DDIA: Leaderless quorums",
    available: true,
    requiresAllTracks: true,
  },
  {
    key: "system-design/event-log",
    track: "system-design",
    levelId: "event-log",
    stack: "architecture",
    title: "DDIA: Event log & streaming",
    available: true,
    requiresAllTracks: true,
  },
  {
    key: "system-design/api-gateway",
    track: "system-design",
    levelId: "api-gateway",
    stack: "architecture",
    title: "Microservices: API gateway & BFF",
    available: true,
    requiresAllTracks: true,
  },
  {
    key: "system-design/circuit-breaker",
    track: "system-design",
    levelId: "circuit-breaker",
    stack: "architecture",
    title: "Microservices: Circuit breaker",
    available: true,
    requiresAllTracks: true,
  },
  {
    key: "system-design/saga-pattern",
    track: "system-design",
    levelId: "saga-pattern",
    stack: "architecture",
    title: "Microservices: Saga pattern",
    available: true,
    requiresAllTracks: true,
  },
  {
    key: "system-design/news-feed",
    track: "system-design",
    levelId: "news-feed",
    stack: "architecture",
    title: "Alex Xu: News feed (Fan-out)",
    available: true,
    requiresAllTracks: true,
  },
  {
    key: "system-design/notifications",
    track: "system-design",
    levelId: "notifications",
    stack: "architecture",
    title: "Alex Xu: Notification system",
    available: true,
    requiresAllTracks: true,
  },
  {
    key: "system-design/unique-id",
    track: "system-design",
    levelId: "unique-id",
    stack: "architecture",
    title: "Alex Xu: Unique ID generator",
    available: true,
    requiresAllTracks: true,
  },
];

const EMPTY_PROGRESS_JSON = JSON.stringify(createEmptyProgress());

function subscribeToProgress(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  const onStorage = (event: StorageEvent) => {
    if (!event.key || event.key === PROGRESS_STORAGE_KEY) {
      callback();
    }
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener("systemcraft-progress-updated", callback);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener("systemcraft-progress-updated", callback);
  };
}

function getProgressSnapshot(): string {
  try {
    return window.localStorage.getItem(PROGRESS_STORAGE_KEY) ?? EMPTY_PROGRESS_JSON;
  } catch {
    return EMPTY_PROGRESS_JSON;
  }
}

export function ProgressView() {
  const [confirmingReset, setConfirmingReset] = useState(false);
  const rawProgress = useSyncExternalStore(
    subscribeToProgress,
    getProgressSnapshot,
    () => EMPTY_PROGRESS_JSON
  );
  const progress: ProgressData = (() => {
    if (rawProgress === EMPTY_PROGRESS_JSON) return createEmptyProgress();
    return loadProgress();
  })();

  const completedEntries = Object.values(progress.completedLevels);
  const totalScore = completedEntries.reduce((sum, item) => sum + item.bestScore, 0);
  const concepts = Array.from(
    new Set(completedEntries.flatMap((item) => item.concepts))
  );

  const handleConfirmReset = () => {
    clearProgress();
    window.dispatchEvent(new Event("systemcraft-progress-updated"));
    setConfirmingReset(false);
  };

  return (
    <main className="flex-1 p-6 sm:p-10 max-w-4xl w-full mx-auto">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
            Your progress
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
            Completed levels, best scores, and concepts learned are saved in your browser.
          </p>
        </div>

        {completedEntries.length > 0 ? (
          <MascotBuddy
            emotion="completed"
            message={`Awesome! You completed ${completedEntries.length} level${completedEntries.length === 1 ? "" : "s"}!`}
            width={92}
            height={102}
            layout="inline"
            typewriter
          />
        ) : null}

        {!confirmingReset ? (
          <button
            type="button"
            onClick={() => setConfirmingReset(true)}
            className="rounded-lg border border-rose-300 dark:border-rose-800 px-3 py-1.5 text-xs font-medium text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
          >
            Reset progress
          </button>
        ) : (
          <div className="flex items-center gap-2 rounded-lg border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 px-3 py-1.5">
            <span className="text-xs font-medium text-rose-900 dark:text-rose-100">
              Reset all progress?
            </span>
            <button
              type="button"
              onClick={handleConfirmReset}
              className="rounded bg-rose-600 px-2 py-1 text-xs font-semibold text-white hover:bg-rose-700 cursor-pointer"
            >
              Confirm
            </button>
            <button
              type="button"
              onClick={() => setConfirmingReset(false)}
              className="rounded px-2 py-1 text-xs text-slate-600 dark:text-slate-300 hover:bg-white/60 dark:hover:bg-slate-900 cursor-pointer"
            >
              Cancel
            </button>
          </div>
        )}
      </div>

      {completedEntries.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 px-4 py-3">
          <ThinkingMascotVideo
            label="Thinking about your first level… pick one below to begin!"
            className="w-full max-w-md mx-auto"
          />
        </div>
      ) : null}

      <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <div className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Completed levels
          </div>
          <div className="mt-2 text-2xl font-semibold text-slate-900 dark:text-slate-100">
            {completedEntries.length}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <div className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Best score total
          </div>
          <div className="mt-2 text-2xl font-semibold text-slate-900 dark:text-slate-100">
            {totalScore}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <div className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Concepts learned
          </div>
          <div className="mt-2 text-2xl font-semibold text-slate-900 dark:text-slate-100">
            {concepts.length}
          </div>
        </div>
      </div>

      {concepts.length > 0 ? (
        <section className="mt-6">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Concepts learned
          </h2>
          <ul className="mt-2 flex flex-wrap gap-2">
            {concepts.map((concept) => (
              <li
                key={concept}
                className="rounded-full border border-emerald-200 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/40 px-3 py-1 text-xs font-medium text-emerald-900 dark:text-emerald-200"
              >
                {concept}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="mt-8">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Levels
        </h2>
        <div className="mt-3 flex flex-col gap-3">
          {LEVEL_CATALOG.map((item) => {
            const done = progress.completedLevels[item.key];
            const isOpen =
              item.available &&
              (!item.requiresAllTracks || isSystemDesignUnlocked(progress));
            const status = done ? "done" : isOpen ? "open" : "locked";
            const badgeClass =
              status === "done"
                ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                : status === "open"
                  ? "bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300"
                  : "bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-400";

            return (
              <div
                key={item.key}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-wrap items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-slate-900 dark:text-slate-100">
                      {item.title}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${badgeClass}`}
                    >
                      {status}
                    </span>
                  </div>
                  <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Stack: {done?.stack ?? item.stack}
                    {done ? ` · Best score: ${done.bestScore}` : ""}
                    {item.requiresAllTracks && !isOpen
                      ? " · Complete 1 level in Backend, Frontend, and Database to unlock"
                      : ""}
                  </div>
                </div>

                {isOpen ? (
                  <Link
                    href={`/play/${item.track}/${item.levelId}?stack=${item.stack}`}
                    className="rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 transition-colors"
                  >
                    {done ? "Replay" : "Play"}
                  </Link>
                ) : (
                  <span className="text-xs text-slate-500">Locked</span>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </main>
  );
}
