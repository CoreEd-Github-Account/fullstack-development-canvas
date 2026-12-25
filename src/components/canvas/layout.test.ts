import { describe, expect, it } from "vitest";
import type { PlacedBlock } from "@/engine/types";
import {
  CHILD_HEIGHT,
  computeBlockPositions,
  getParentHeight,
} from "./layout";

describe("computeBlockPositions", () => {
  it("places top-level blocks without overlap", () => {
    const blocks: PlacedBlock[] = [
      { id: "client-1", kind: "client" },
      { id: "backend-1", kind: "backend" },
      { id: "database-1", kind: "database" },
    ];
    const positions = computeBlockPositions(blocks);
    expect(positions["client-1"].x).toBeLessThan(positions["backend-1"].x);
    expect(positions["backend-1"].x).toBeLessThan(positions["database-1"].x);
  });

  it("stacks child blocks inside parent without overlapping", () => {
    const blocks: PlacedBlock[] = [
      { id: "backend-1", kind: "backend" },
      { id: "signup-1", kind: "signupRoute", parent: "backend-1" },
      { id: "hash-1", kind: "passwordHash", parent: "backend-1" },
      { id: "login-1", kind: "loginRoute", parent: "backend-1" },
      { id: "mw-1", kind: "authMiddleware", parent: "backend-1" },
    ];
    const positions = computeBlockPositions(blocks);
    const ys = [
      positions["signup-1"].y,
      positions["hash-1"].y,
      positions["login-1"].y,
      positions["mw-1"].y,
    ];
    for (let i = 1; i < ys.length; i += 1) {
      expect(ys[i] - ys[i - 1]).toBeGreaterThanOrEqual(CHILD_HEIGHT);
    }
    const parentHeight = getParentHeight(4);
    expect(parentHeight).toBeGreaterThan(ys[3] + CHILD_HEIGHT);
  });

  it("preserves manual drop position for a top-level block", () => {
    const blocks: PlacedBlock[] = [{ id: "backend-1", kind: "backend" }];
    const positions = computeBlockPositions(blocks, {
      "backend-1": { x: 200, y: 240 },
    });
    expect(positions["backend-1"]).toEqual({ x: 200, y: 240 });
  });
});
