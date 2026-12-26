"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ThreeBackdrop } from "@/components/canvas/ThreeBackdrop";
import { MascotBuddy } from "./MascotBuddy";

interface LeaderboardEntry {
  rank: number;
  userId: string;
  name: string;
  totalScore: number;
  levelsCompleted: number;
  conceptsCount: number;
  lastCompletedAt: string | null;
  isCurrentUser: boolean;
}

const RANK_BADGE: Record<number, string> = {
  1: "bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-700",
  2: "bg-slate-200 text-slate-700 border-slate-300 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-600",
  3: "bg-orange-100 text-orange-800 border-orange-300 dark:bg-orange-950/60 dark:text-orange-300 dark:border-orange-700",
};

function formatDate(iso: string | null): string {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
    });
  } catch {
    return "—";
  }
}

export function LeaderboardView() {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const res = await fetch("/api/leaderboard", { cache: "no-store" });
        const data = (await res.json()) as {
          entries?: LeaderboardEntry[];
          error?: string;
        };
        if (!res.ok) {
          if (active) {
            setError(data.error ?? "Could not load leaderboard.");
            setLoading(false);
          }
          return;
        }
        if (active) {
          setEntries(data.entries ?? []);
          setLoading(false);
        }
      } catch {
        if (active) {
          setError("Network error while loading leaderboard.");
          setLoading(false);
        }
      }
    };

    void load();
    return () => {
      active = false;
    };
  }, []);

  const topThree = entries.slice(0, 3);
  const me = entries.find((entry) => entry.isCurrentUser);
  const mascotMessage = error
    ? "Hmm, couldn't reach the leaderboard right now."
    : me && me.totalScore > 0
      ? `You're ranked #${me.rank} with ${me.totalScore} pts! Keep building!`
      : "Complete levels to climb the student leaderboard!";

  return (
    <main className="relative flex-1 canvas-grid p-6 sm:p-10 overflow-x-hidden">
      <ThreeBackdrop />

      <div className="relative z-10 max-w-4xl mx-auto">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center rounded-full bg-slate-100 dark:bg-slate-800 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              Student Rankings
            </span>
            <h1 className="mt-2.5 text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Leaderboard
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Top SystemCraft learners ranked by total score and completed levels.
            </p>
          </div>

          <MascotBuddy
            emotion={me && me.totalScore > 0 ? "correct" : "idle"}
            message={mascotMessage}
            width={92}
            height={92}
            layout="inline"
            typewriter
          />
        </div>

        {loading ? (
          <div className="mt-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/85 dark:bg-slate-900/80 p-8 text-center text-sm text-slate-500">
            Loading student rankings…
          </div>
        ) : error ? (
          <div className="mt-8 rounded-2xl border border-rose-300 dark:border-rose-800 bg-rose-50/90 dark:bg-rose-950/40 p-6 text-sm text-rose-700 dark:text-rose-200">
            {error}
          </div>
        ) : entries.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/85 dark:bg-slate-900/80 p-8 text-center">
            <p className="text-sm text-slate-600 dark:text-slate-300">
              No student scores yet. Be the first to complete a level!
            </p>
            <Link
              href="/learn"
              className="mt-4 inline-flex rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500 transition-colors"
            >
              Start learning &rarr;
            </Link>
          </div>
        ) : (
          <>
            {topThree.length > 0 ? (
              <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
                {topThree.map((entry) => (
                  <div
                    key={entry.userId}
                    className={`rounded-2xl border p-5 backdrop-blur-md transition-colors ${
                      entry.isCurrentUser
                        ? "border-emerald-400 dark:border-emerald-600 bg-emerald-50/85 dark:bg-emerald-950/40"
                        : "border-slate-200 dark:border-slate-800 bg-white/88 dark:bg-slate-900/82"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-bold ${
                          RANK_BADGE[entry.rank] ??
                          "bg-slate-100 text-slate-700 border-slate-300 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-600"
                        }`}
                      >
                        #{entry.rank}
                      </span>
                      {entry.isCurrentUser ? (
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                          You
                        </span>
                      ) : null}
                    </div>
                    <div className="mt-3 truncate text-lg font-bold text-slate-900 dark:text-slate-100">
                      {entry.name}
                    </div>
                    <div className="mt-1 text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                      {entry.totalScore}
                      <span className="ml-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                        pts
                      </span>
                    </div>
                    <div className="mt-2 text-xs text-slate-600 dark:text-slate-400">
                      {entry.levelsCompleted} level{entry.levelsCompleted === 1 ? "" : "s"} ·{" "}
                      {entry.conceptsCount} concept{entry.conceptsCount === 1 ? "" : "s"}
                    </div>
                  </div>
                ))}
              </div>
            ) : null}

            <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/88 dark:bg-slate-900/85 backdrop-blur-md">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    <tr>
                      <th className="px-4 py-3">Rank</th>
                      <th className="px-4 py-3">Student</th>
                      <th className="px-4 py-3 text-right">Score</th>
                      <th className="px-4 py-3 text-right">Levels</th>
                      <th className="px-4 py-3 text-right hidden sm:table-cell">Concepts</th>
                      <th className="px-4 py-3 text-right hidden md:table-cell">Last Active</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/70">
                    {entries.map((entry) => (
                      <tr
                        key={entry.userId}
                        className={
                          entry.isCurrentUser
                            ? "bg-emerald-50/70 dark:bg-emerald-950/30"
                            : "hover:bg-slate-50/60 dark:hover:bg-slate-800/40"
                        }
                      >
                        <td className="px-4 py-3 font-semibold text-slate-700 dark:text-slate-200">
                          #{entry.rank}
                        </td>
                        <td className="px-4 py-3 font-medium text-slate-900 dark:text-slate-100">
                          <span>{entry.name}</span>
                          {entry.isCurrentUser ? (
                            <span className="ml-2 rounded-full bg-emerald-100 dark:bg-emerald-900/60 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                              You
                            </span>
                          ) : null}
                        </td>
                        <td className="px-4 py-3 text-right font-bold text-slate-900 dark:text-slate-100">
                          {entry.totalScore}
                        </td>
                        <td className="px-4 py-3 text-right text-slate-600 dark:text-slate-300">
                          {entry.levelsCompleted}
                        </td>
                        <td className="px-4 py-3 text-right text-slate-600 dark:text-slate-300 hidden sm:table-cell">
                          {entry.conceptsCount}
                        </td>
                        <td className="px-4 py-3 text-right text-xs text-slate-500 dark:text-slate-400 hidden md:table-cell">
                          {formatDate(entry.lastCompletedAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
