import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser } from "@/lib/auth";
import { getDb } from "@/lib/db";

const SaveProgressSchema = z.object({
  levelKey: z.string().trim().min(3).max(120),
  score: z.number().int().min(0).max(10000),
  stack: z.string().trim().min(1).max(60),
  concepts: z.array(z.string().trim().min(1).max(120)).max(50),
});

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = getDb();
  const result = await db.query<{
    level_key: string;
    track: string;
    level_id: string;
    stack: string;
    best_score: number;
    concepts: string[];
    completed_at: string;
  }>(
    `SELECT level_key, track, level_id, stack, best_score, concepts, completed_at
     FROM public.student_progress
     WHERE user_id = $1
     ORDER BY completed_at DESC`,
    [user.id]
  );

  return NextResponse.json({ records: result.rows });
}

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = SaveProgressSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid progress payload." },
        { status: 400 }
      );
    }

    const { levelKey, score, stack, concepts } = parsed.data;
    const parts = levelKey.split("/");
    const track = parts[0] || "unknown";
    const levelId = parts.slice(1).join("/") || levelKey;

    const db = getDb();
    await db.query(
      `INSERT INTO public.student_progress (user_id, level_key, track, level_id, stack, best_score, concepts, completed_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, now())
       ON CONFLICT (user_id, level_key)
       DO UPDATE SET
         best_score = GREATEST(public.student_progress.best_score, EXCLUDED.best_score),
         stack = EXCLUDED.stack,
         concepts = (
           SELECT ARRAY(
             SELECT DISTINCT unnest(public.student_progress.concepts || EXCLUDED.concepts)
           )
         ),
         completed_at = now()`,
      [user.id, levelKey, track, levelId, stack, score, concepts]
    );

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Save progress error:", err);
    return NextResponse.json(
      { error: "Could not save progress." },
      { status: 500 }
    );
  }
}
