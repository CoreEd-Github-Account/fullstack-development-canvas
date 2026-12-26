import { z } from "zod";
import { blockKindSchema } from "@/engine/schema";
import type { Connection, PlacedBlock } from "@/engine/types";

export const PROGRESS_STORAGE_KEY = "systemcraft-progress";
export const PROGRESS_SCHEMA_VERSION = 1;

const placedBlockSchema = z.object({
  id: z.string().min(1),
  kind: blockKindSchema,
  parent: z.string().min(1).optional(),
});

const connectionSchema = z.object({
  id: z.string().min(1),
  from: z.string().min(1),
  to: z.string().min(1),
  label: z.string().min(1).optional(),
});

const completedLevelSchema = z.object({
  bestScore: z.number().min(0),
  stack: z.string().min(1),
  concepts: z.array(z.string().min(1)),
  completedAt: z.string().min(1),
});

const activeSessionSchema = z.object({
  stepIndex: z.number().int().min(0),
  blocks: z.array(placedBlockSchema),
  connections: z.array(connectionSchema),
  attempts: z.number().int().min(0),
  hintUsed: z.boolean(),
  hintsUsed: z.number().int().min(0),
  score: z.number().min(0),
  completed: z.boolean(),
  stack: z.string().min(1),
});

const progressDataSchema = z.object({
  version: z.literal(PROGRESS_SCHEMA_VERSION),
  completedLevels: z.record(z.string(), completedLevelSchema),
  activeSessions: z.record(z.string(), activeSessionSchema),
});

export interface CompletedLevelRecord {
  bestScore: number;
  stack: string;
  concepts: string[];
  completedAt: string;
}

export interface ActiveSessionRecord {
  stepIndex: number;
  blocks: PlacedBlock[];
  connections: Connection[];
  attempts: number;
  hintUsed: boolean;
  hintsUsed: number;
  score: number;
  completed: boolean;
  stack: string;
}

export interface ProgressData {
  version: typeof PROGRESS_SCHEMA_VERSION;
  completedLevels: Record<string, CompletedLevelRecord>;
  activeSessions: Record<string, ActiveSessionRecord>;
}

export interface StorageLike {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
  removeItem: (key: string) => void;
}

export function createEmptyProgress(): ProgressData {
  return {
    version: PROGRESS_SCHEMA_VERSION,
    completedLevels: {},
    activeSessions: {},
  };
}

function getDefaultStorage(): StorageLike | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function loadProgress(storage: StorageLike | null = getDefaultStorage()): ProgressData {
  if (!storage) return createEmptyProgress();
  try {
    const raw = storage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return createEmptyProgress();
    const parsed: unknown = JSON.parse(raw);
    const result = progressDataSchema.safeParse(parsed);
    if (!result.success) return createEmptyProgress();
    return result.data;
  } catch {
    return createEmptyProgress();
  }
}

export function saveProgress(
  data: ProgressData,
  storage: StorageLike | null = getDefaultStorage()
): void {
  if (!storage) return;
  try {
    storage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota or privacy-mode errors gracefully.
  }
}

export function saveActiveSession(
  levelKey: string,
  session: ActiveSessionRecord,
  storage: StorageLike | null = getDefaultStorage()
): void {
  const current = loadProgress(storage);
  current.activeSessions[levelKey] = session;
  saveProgress(current, storage);
}

export function recordLevelCompletion(
  levelKey: string,
  record: { score: number; stack: string; concepts: string[] },
  storage: StorageLike | null = getDefaultStorage()
): void {
  const current = loadProgress(storage);
  const existing = current.completedLevels[levelKey];
  current.completedLevels[levelKey] = {
    bestScore: existing ? Math.max(existing.bestScore, record.score) : record.score,
    stack: record.stack,
    concepts: record.concepts,
    completedAt: new Date().toISOString(),
  };
  saveProgress(current, storage);

  // Best-effort sync to Supabase Postgres when running in the browser with default storage
  if (typeof window !== "undefined" && storage === getDefaultStorage()) {
    void fetch("/api/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        levelKey,
        score: record.score,
        stack: record.stack,
        concepts: record.concepts,
      }),
    }).catch(() => {});
  }
}

export function clearProgress(storage: StorageLike | null = getDefaultStorage()): void {
  if (!storage) return;
  try {
    storage.removeItem(PROGRESS_STORAGE_KEY);
  } catch {
    // Ignore storage errors gracefully.
  }
}

export function isSystemDesignUnlocked(progress: ProgressData): boolean {
  const keys = Object.keys(progress.completedLevels);
  const hasBackend = keys.some((k) => k.startsWith("backend/"));
  const hasFrontend = keys.some((k) => k.startsWith("frontend/"));
  const hasDatabase = keys.some((k) => k.startsWith("database/"));
  return hasBackend && hasFrontend && hasDatabase;
}
