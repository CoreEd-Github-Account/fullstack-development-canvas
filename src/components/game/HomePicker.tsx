"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  createEmptyProgress,
  isSystemDesignUnlocked,
  loadProgress,
  PROGRESS_STORAGE_KEY,
} from "@/store/progress";
import { MascotBuddy } from "./MascotBuddy";
import { ThinkingMascotVideo } from "./ThinkingMascotVideo";
import { ThreeBackdrop } from "@/components/canvas/ThreeBackdrop";

type TrackId = "backend" | "frontend" | "database";
type HomeMode = "home" | "concepts" | "projects";

const CALM_CARD_PRIMARY =
  "bg-white dark:bg-slate-800/90 border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 shadow-[0_4px_0_0_#cbd5e1] dark:shadow-[0_4px_0_0_#0f172a] hover:border-slate-500 dark:hover:border-slate-500";

const GUIDED_PROJECTS = [
  {
    id: "todo-app",
    title: "Todo List App",
    difficulty: "Easy",
    stepsLabel: "8 steps",
    summary: "Build a full-stack CRUD app with Client, Backend, Database, and ownership checks.",
    accent: "text-[#3f6b5f] dark:text-[#86b8a8]",
  },
  {
    id: "blog-app",
    title: "Mini Blog Platform",
    difficulty: "Easy",
    stepsLabel: "6 steps",
    summary: "Link users and posts with foreign keys, indexes, and a cache for viral articles.",
    accent: "text-[#3d5a73] dark:text-[#90b0cc]",
  },
  {
    id: "link-shortener",
    title: "TinyURL Link Shortener",
    difficulty: "Easy",
    stepsLabel: "7 steps",
    summary: "Combine rate limiting, Base62 short codes, caching, and 302 analytics redirects.",
    accent: "text-[#5c5a52] dark:text-[#bdb9ac]",
  },
];

interface StackOption {
  id: string;
  label: string;
  available: boolean;
}

interface TrackOption {
  id: TrackId;
  title: string;
  summary: string;
  firstLevelId: string;
  dotClass: string;
  stacks: StackOption[];
}

const TRACKS: TrackOption[] = [
  {
    id: "backend",
    title: "Backend",
    summary: "Servers, APIs, authentication, and how requests are handled.",
    firstLevelId: "auth",
    dotClass: "bg-[#3d5a73]",
    stacks: [
      { id: "express", label: "Node.js with Express", available: true },
    ],
  },
  {
    id: "frontend",
    title: "Frontend",
    summary: "Components, state, calling APIs, forms, and error states.",
    firstLevelId: "login",
    dotClass: "bg-slate-500",
    stacks: [
      { id: "react", label: "React", available: true },
    ],
  },
  {
    id: "database",
    title: "Database",
    summary: "Tables, keys, relationships, queries, and transactions.",
    firstLevelId: "users-posts",
    dotClass: "bg-[#3f6b5f]",
    stacks: [
      { id: "postgres", label: "PostgreSQL", available: true },
      { id: "mongodb", label: "MongoDB", available: false },
      { id: "mysql", label: "MySQL", available: false },
    ],
  },
];

const SYSTEM_DESIGN_LEVELS = [
  { id: "load-balancer", title: "Load balancer", summary: "Split 200 RPS across two stateless backend servers." },
  { id: "cache", title: "Cache", summary: "Cut database load by 80% with Redis read caching." },
  { id: "queue", title: "Queue & worker", summary: "Move slow welcome emails off the main request path." },
  { id: "read-replicas", title: "Read replicas", summary: "Replicate the primary database to share heavy reads." },
  { id: "cdn", title: "CDN", summary: "Cache static assets at the edge close to users." },
  { id: "failover", title: "Failover & HA", summary: "Eliminate single points of failure with health checks." },
  { id: "rate-limiter", title: "Rate limiter", summary: "Guard APIs against bursts with token bucket & 429." },
  { id: "consistent-hashing", title: "Consistent hashing", summary: "Balance keys on a hash ring with virtual nodes." },
  { id: "sharding", title: "DB sharding", summary: "Partition writes horizontally and avoid hot shards." },
  { id: "url-shortener", title: "URL shortener", summary: "Base62 short codes, caching, and 301 vs 302." },
  { id: "lsm-vs-btree", title: "LSM-Tree vs B-Tree", summary: "DDIA Ch. 3: sequential appends vs in-place pages." },
  { id: "quorums", title: "Leaderless quorums", summary: "DDIA Ch. 5: w + r > n overlap for fault-tolerant reads." },
  { id: "event-log", title: "Event log & streams", summary: "DDIA Ch. 11: replayable partitioned logs like Kafka." },
  { id: "api-gateway", title: "API gateway & BFF", summary: "Microservices: single edge entry point without bloat." },
  { id: "circuit-breaker", title: "Circuit breaker", summary: "Microservices: stop cascading failures with fallbacks." },
  { id: "saga-pattern", title: "Saga pattern", summary: "Microservices: compensating rollbacks across services." },
  { id: "news-feed", title: "News feed (Fan-out)", summary: "Alex Xu Ch. 11: push, pull, and hybrid celebrity feeds." },
  { id: "notifications", title: "Notification hub", summary: "Alex Xu Ch. 10: APNs, FCM, SMS, email & dedup." },
  { id: "unique-id", title: "Unique ID (Snowflake)", summary: "Alex Xu Ch. 7: 64-bit time-sorted distributed IDs." },
];

const EMPTY_JSON = JSON.stringify(createEmptyProgress());

function subscribeProgress(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  const onStorage = (event: StorageEvent) => {
    if (!event.key || event.key === PROGRESS_STORAGE_KEY) callback();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener("systemcraft-progress-updated", callback);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener("systemcraft-progress-updated", callback);
  };
}

function getProgressRaw(): string {
  try {
    return window.localStorage.getItem(PROGRESS_STORAGE_KEY) ?? EMPTY_JSON;
  } catch {
    return EMPTY_JSON;
  }
}

export function HomePicker() {
  const [mode, setMode] = useState<HomeMode>("home");
  const [selectedTrackId, setSelectedTrackId] = useState<TrackId | null>(null);
  const [isHoveringCard, setIsHoveringCard] = useState(false);
  const selectedTrack = TRACKS.find((track) => track.id === selectedTrackId) ?? null;

  const hoverHandlers = {
    onPointerEnter: () => setIsHoveringCard(true),
    onPointerLeave: () => setIsHoveringCard(false),
  };

  const rawProgress = useSyncExternalStore(
    subscribeProgress,
    getProgressRaw,
    () => EMPTY_JSON
  );
  const progress = rawProgress === EMPTY_JSON ? createEmptyProgress() : loadProgress();
  const sdUnlocked = isSystemDesignUnlocked(progress);

  const alienEmotion = isHoveringCard ? "correct" : "idle";
  const alienMessage =
    mode === "home"
      ? "Hi! I'm Byte. Choose Concepts or Projects to begin."
      : mode === "projects"
        ? "Pick an easy project and follow my steps."
        : selectedTrack
          ? `Pick a stack for ${selectedTrack.title}.`
          : "Choose a track to start learning calmly.";

  return (
    <main className="relative flex-1 canvas-grid flex flex-col items-center justify-center p-6 overflow-x-hidden">
      <ThreeBackdrop />

      <div className="relative z-10 w-full max-w-6xl flex flex-col xl:flex-row items-center xl:items-start justify-center gap-8">
        {/* Main calm glass card */}
        <div className="w-full max-w-4xl rounded-3xl border border-slate-200/90 dark:border-slate-800 bg-white/88 dark:bg-slate-900/86 p-6 sm:p-10 shadow-[0_16px_48px_-16px_rgba(15,23,42,0.22)] backdrop-blur-lg">
          {mode === "home" ? (
            <>
              <span className="inline-flex items-center rounded-full bg-slate-100 dark:bg-slate-800 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                SystemCraft Learning Lab
              </span>
              <h1 className="mt-3 text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                How would you like to learn?
              </h1>
              <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-400">
                Pick a clear path below. No distractions — just hands-on system building.
              </p>

              <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-5">
                <button
                  type="button"
                  {...hoverHandlers}
                  onClick={() => {
                    setIsHoveringCard(false);
                    setSelectedTrackId(null);
                    setMode("concepts");
                  }}
                  className={`card-3d text-left rounded-2xl border p-7 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-500 ${CALM_CARD_PRIMARY}`}
                >
                  <div className="h-2.5 w-2.5 rounded-full bg-[#3d5a73]" aria-hidden="true" />
                  <div className="mt-4 text-2xl font-bold tracking-tight">Concepts</div>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    Learn Backend, Frontend, Database, and System Design fundamentals step by step.
                  </p>
                  <div className="mt-5 text-xs font-semibold text-[#3d5a73] dark:text-[#90b0cc]">
                    Open concepts &rarr;
                  </div>
                </button>

                <button
                  type="button"
                  {...hoverHandlers}
                  onClick={() => {
                    setIsHoveringCard(false);
                    setMode("projects");
                  }}
                  className={`card-3d text-left rounded-2xl border p-7 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-500 ${CALM_CARD_PRIMARY}`}
                >
                  <div className="h-2.5 w-2.5 rounded-full bg-[#3f6b5f]" aria-hidden="true" />
                  <div className="mt-4 text-2xl font-bold tracking-tight">Projects</div>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    Build easy full-stack projects by following guided instructions on the canvas.
                  </p>
                  <div className="mt-5 text-xs font-semibold text-[#3f6b5f] dark:text-[#86b8a8]">
                    Open projects &rarr;
                  </div>
                </button>
              </div>
            </>
          ) : mode === "projects" ? (
            <>
              <button
                type="button"
                onClick={() => setMode("home")}
                className="text-sm font-medium text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer"
              >
                &larr; Back to home
              </button>
              <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                Guided projects
              </h1>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                Build real apps step by step according to the mission instructions.
              </p>
              <div className="mt-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
                {GUIDED_PROJECTS.map((project) => (
                  <Link
                    key={project.id}
                    href={`/play/project/${project.id}?stack=express`}
                    {...hoverHandlers}
                    className={`card-3d rounded-2xl border p-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-500 ${CALM_CARD_PRIMARY}`}
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      <span>{project.difficulty}</span>
                      <span>{project.stepsLabel}</span>
                    </div>
                    <div className="mt-3 text-lg font-bold tracking-tight">
                      {project.title}
                    </div>
                    <p className="mt-2 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {project.summary}
                    </p>
                    <div className={`mt-4 text-xs font-semibold ${project.accent}`}>
                      Start project &rarr;
                    </div>
                  </Link>
                ))}
              </div>
            </>
          ) : !selectedTrack ? (
            <>
              <button
                type="button"
                onClick={() => setMode("home")}
                className="text-sm font-medium text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer"
              >
                &larr; Back to home
              </button>
              <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                What do you want to learn?
              </h1>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                Pick a track to assemble systems on the canvas and watch requests flow.
              </p>
              <div className="mt-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
                {TRACKS.map((track) => (
                  <button
                    key={track.id}
                    type="button"
                    {...hoverHandlers}
                    onClick={() => {
                      setIsHoveringCard(false);
                      setSelectedTrackId(track.id);
                    }}
                    className={`card-3d text-left rounded-2xl border p-5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-500 ${CALM_CARD_PRIMARY}`}
                  >
                    <div className={`h-2.5 w-2.5 rounded-full ${track.dotClass}`} aria-hidden="true" />
                    <div className="mt-3 text-lg font-bold tracking-tight">
                      {track.title}
                    </div>
                    <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {track.summary}
                    </p>
                    <div className="mt-4 text-xs font-semibold text-slate-700 dark:text-slate-200">
                      Start track &rarr;
                    </div>
                  </button>
                ))}
              </div>

              <div className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-800">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    System design challenges ({SYSTEM_DESIGN_LEVELS.length})
                  </h2>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider ${
                      sdUnlocked
                        ? "bg-[#e7f1ee] text-[#2e5449] dark:bg-[#1e2f2b] dark:text-[#86b8a8]"
                        : "bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
                    }`}
                  >
                    {sdUnlocked ? "Unlocked" : "Locked · Complete 1 level in each track"}
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {SYSTEM_DESIGN_LEVELS.map((item) =>
                    sdUnlocked ? (
                      <Link
                        key={item.id}
                        href={`/play/system-design/${item.id}?stack=architecture`}
                        {...hoverHandlers}
                        className="rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-50/70 dark:bg-slate-800/50 p-4 hover:border-slate-400 dark:hover:border-slate-500 transition-colors"
                      >
                        <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                          {item.title}
                        </div>
                        <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                          {item.summary}
                        </p>
                      </Link>
                    ) : (
                      <div
                        key={item.id}
                        aria-disabled="true"
                        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/60 dark:bg-slate-900/60 p-4 opacity-70"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                            {item.title}
                          </span>
                          <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                            Locked
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-slate-500 leading-relaxed">
                          {item.summary}
                        </p>
                      </div>
                    )
                  )}
                </div>
              </div>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setSelectedTrackId(null)}
                className="text-sm font-medium text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer"
              >
                &larr; Back to tracks
              </button>
              <h1 className="mt-3 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                Choose a stack for {selectedTrack.title}
              </h1>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                The stack only changes the code examples and block labels.
              </p>
              <div
                className={`mt-7 grid gap-4 ${
                  selectedTrack.stacks.length === 1
                    ? "grid-cols-1 max-w-xs"
                    : "grid-cols-1 sm:grid-cols-3"
                }`}
              >
                {selectedTrack.stacks.map((stack) =>
                  stack.available ? (
                    <Link
                      key={stack.id}
                      href={`/play/${selectedTrack.id}/${selectedTrack.firstLevelId}?stack=${stack.id}`}
                      {...hoverHandlers}
                      className={`card-3d rounded-2xl border p-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-500 ${CALM_CARD_PRIMARY}`}
                    >
                      <div className="text-base font-bold">{stack.label}</div>
                      <div className="mt-3 text-xs font-semibold text-[#3f6b5f] dark:text-[#86b8a8]">
                        Start level &rarr;
                      </div>
                    </Link>
                  ) : (
                    <div
                      key={stack.id}
                      aria-disabled="true"
                      className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-900/60 p-5 opacity-70"
                    >
                      <div className="text-base font-medium text-slate-600 dark:text-slate-400">
                        {stack.label}
                      </div>
                      <div className="mt-2 text-xs font-medium text-slate-500">
                        Coming soon
                      </div>
                    </div>
                  )
                )}
              </div>
            </>
          )}
        </div>

        {/* Full-body 3D alien mascot standing OUTSIDE the card */}
        <div className="shrink-0 xl:sticky xl:top-10 flex justify-center">
          <MascotBuddy
            emotion={alienEmotion}
            message={alienMessage}
            width={280}
            height={280}
            layout="stacked"
          />
        </div>
      </div>

      {/* Transparent thinking/walking mascot pacing along the bottom left of /learn */}
      <div className="pointer-events-none relative z-10 mt-4 flex w-full justify-start">
        <ThinkingMascotVideo className="w-full max-w-md" />
      </div>
    </main>
  );
}
