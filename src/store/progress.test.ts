import { describe, expect, it } from "vitest";
import {
  PROGRESS_STORAGE_KEY,
  clearProgress,
  loadProgress,
  recordLevelCompletion,
  saveActiveSession,
  type StorageLike,
} from "./progress";

function createMemoryStorage(): StorageLike {
  const map = new Map<string, string>();
  return {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => {
      map.set(key, value);
    },
    removeItem: (key) => {
      map.delete(key);
    },
  };
}

describe("progress localStorage persistence", () => {
  it("returns empty state for missing, corrupt, or wrong-version data", () => {
    const storage = createMemoryStorage();
    expect(loadProgress(storage).completedLevels).toEqual({});

    storage.setItem(PROGRESS_STORAGE_KEY, "{not valid json");
    expect(loadProgress(storage).version).toBe(1);
    expect(loadProgress(storage).activeSessions).toEqual({});

    storage.setItem(
      PROGRESS_STORAGE_KEY,
      JSON.stringify({ version: 99, completedLevels: {}, activeSessions: {} })
    );
    expect(loadProgress(storage).completedLevels).toEqual({});
  });

  it("saves and restores mid-level session state", () => {
    const storage = createMemoryStorage();
    saveActiveSession(
      "backend/auth",
      {
        stepIndex: 4,
        blocks: [
          { id: "backend-1", kind: "backend" },
          { id: "client-1", kind: "client" },
          { id: "database-1", kind: "database" },
        ],
        connections: [{ id: "client-1->backend-1", from: "client-1", to: "backend-1" }],
        attempts: 1,
        hintUsed: true,
        hintsUsed: 1,
        score: 38,
        completed: false,
        stack: "express",
      },
      storage
    );

    const restored = loadProgress(storage).activeSessions["backend/auth"];
    expect(restored?.stepIndex).toBe(4);
    expect(restored?.blocks).toHaveLength(3);
    expect(restored?.score).toBe(38);
    expect(restored?.hintUsed).toBe(true);
  });

  it("tracks best score and clears cleanly on reset", () => {
    const storage = createMemoryStorage();
    recordLevelCompletion(
      "backend/auth",
      { score: 90, stack: "express", concepts: ["HTTP methods"] },
      storage
    );
    recordLevelCompletion(
      "backend/auth",
      { score: 75, stack: "express", concepts: ["HTTP methods"] },
      storage
    );

    expect(loadProgress(storage).completedLevels["backend/auth"]?.bestScore).toBe(90);

    clearProgress(storage);
    expect(loadProgress(storage).completedLevels).toEqual({});
  });
});
