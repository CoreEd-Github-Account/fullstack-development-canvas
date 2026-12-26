import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getDb } from "@/lib/db";

export interface LeaderboardEntry {
  rank: number;
  userId: string;
  name: string;
  totalScore: number;
  levelsCompleted: number;
  conceptsCount: number;
  lastCompletedAt: string | null;
  isCurrentUser: boolean;
}

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const db = getDb();
    const result = await db.query<{
      user_id: string;
      name: string;
      total_score: number;
      levels_completed: number;
      concepts_count: number;
      last_completed_at: string | null;
    }>(
      `SELECT
         u.id AS user_id,
         u.name,
         COALESCE(SUM(sp.best_score), 0)::int AS total_score,
         COUNT(sp.level_key)::int AS levels_completed,
         COALESCE((
           SELECT COUNT(DISTINCT c)::int
           FROM public.student_progress sp2, unnest(sp2.concepts) AS c
           WHERE sp2.user_id = u.id
         ), 0)::int AS concepts_count,
         MAX(sp.completed_at) AS last_completed_at
       FROM public.users u
       LEFT JOIN public.student_progress sp ON sp.user_id = u.id
       GROUP BY u.id, u.name, u.created_at
       ORDER BY total_score DESC, levels_completed DESC, last_completed_at ASC NULLS LAST, u.created_at ASC
       LIMIT 100`
    );

    const entries: LeaderboardEntry[] = result.rows.map((row, idx) => ({
      rank: idx + 1,
      userId: row.user_id,
      name: row.name,
      totalScore: row.total_score,
      levelsCompleted: row.levels_completed,
      conceptsCount: row.concepts_count,
      lastCompletedAt: row.last_completed_at,
      isCurrentUser: row.user_id === user.id,
    }));

    return NextResponse.json({ entries });
  } catch (err) {
    console.error("Leaderboard error:", err);
    return NextResponse.json(
      { error: "Could not load leaderboard." },
      { status: 500 }
    );
  }
}
