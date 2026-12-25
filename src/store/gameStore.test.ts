import { beforeEach, describe, expect, it } from "vitest";
import type { Level } from "@/engine/types";
import { useGameStore } from "./gameStore";

const sampleLevel: Level = {
  id: "test-auth",
  track: "backend",
  title: "Test Auth",
  concepts: ["Client-server", "Password hashing"],
  steps: [
    {
      id: "step-1",
      type: "place",
      block: "backend",
      instruction: "Place Backend",
      hint: "Drag Backend onto the canvas.",
      success: "Backend added.",
      adds: [{ type: "addBlock", id: "backend-1", kind: "backend" }],
    },
    {
      id: "step-2",
      type: "connect",
      from: "client",
      to: "backend",
      instruction: "Connect Client to Backend",
      hint: "Draw from Client to Backend.",
      success: "Connected.",
      adds: [{ type: "addConnection", from: "client-1", to: "backend-1" }],
    },
    {
      id: "step-3",
      type: "run",
      instruction: "Run request",
      hint: "Click Run request.",
      success: "All done!",
    },
  ],
};

describe("useGameStore", () => {
  beforeEach(() => {
    useGameStore.getState().loadLevel(sampleLevel);
  });

  it("scores 10 on first try and advances with added blocks", () => {
    const result = useGameStore.getState().submit({ type: "place", block: "backend" });
    expect(result.correct).toBe(true);

    const state = useGameStore.getState();
    expect(state.score).toBe(10);
    expect(state.stepIndex).toBe(1);
    expect(state.blocks).toEqual([{ id: "backend-1", kind: "backend" }]);
    expect(state.completed).toBe(false);
  });

  it("keeps step on wrong action and awards 5 after retry", () => {
    const wrong = useGameStore.getState().submit({ type: "place", block: "client" });
    expect(wrong.correct).toBe(false);
    expect(useGameStore.getState().stepIndex).toBe(0);
    expect(useGameStore.getState().attempts).toBe(1);
    expect(useGameStore.getState().blocks).toEqual([]);

    const right = useGameStore.getState().submit({ type: "place", block: "backend" });
    expect(right.correct).toBe(true);
    expect(useGameStore.getState().score).toBe(5);
    expect(useGameStore.getState().stepIndex).toBe(1);
    expect(useGameStore.getState().attempts).toBe(0);
  });

  it("applies hint penalty only once per step", () => {
    const hint1 = useGameStore.getState().useHint();
    const hint2 = useGameStore.getState().useHint();
    expect(hint1).toBe("Drag Backend onto the canvas.");
    expect(hint2).toBe("Drag Backend onto the canvas.");
    expect(useGameStore.getState().hintsUsed).toBe(1);

    useGameStore.getState().submit({ type: "place", block: "backend" });
    expect(useGameStore.getState().score).toBe(8);
    expect(useGameStore.getState().hintUsed).toBe(false);
  });

  it("completes the level and resets cleanly", () => {
    useGameStore.getState().submit({ type: "place", block: "backend" });
    useGameStore.getState().submit({ type: "connect", from: "client", to: "backend" });
    useGameStore.getState().submit({ type: "run" });

    expect(useGameStore.getState().completed).toBe(true);
    expect(useGameStore.getState().score).toBe(30);
    expect(useGameStore.getState().connections).toHaveLength(1);

    useGameStore.getState().reset();
    const resetState = useGameStore.getState();
    expect(resetState.stepIndex).toBe(0);
    expect(resetState.score).toBe(0);
    expect(resetState.blocks).toEqual([]);
    expect(resetState.connections).toEqual([]);
    expect(resetState.completed).toBe(false);
    expect(resetState.level).toBe(sampleLevel);
  });
});
