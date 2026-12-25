import { describe, expect, it } from "vitest";
import type { PlacedBlock } from "./types";
import { simulateTraffic } from "./capacity";

describe("simulateTraffic capacity engine", () => {
  it("level 1: overloaded with one backend, healthy with load balancer + two backends", () => {
    const before: PlacedBlock[] = [{ id: "backend-1", kind: "backend" }];
    const resBefore = simulateTraffic(before, 200);
    expect(resBefore.healthy).toBe(false);
    expect(resBefore.overloadedIds).toContain("backend-1");

    const after: PlacedBlock[] = [
      { id: "lb-1", kind: "loadBalancer" },
      { id: "backend-1", kind: "backend" },
      { id: "backend-2", kind: "backend" },
    ];
    const resAfter = simulateTraffic(after, 200);
    expect(resAfter.healthy).toBe(true);
    expect(resAfter.nodes["backend-1"].loadRps).toBe(100);
    expect(resAfter.nodes["backend-2"].loadRps).toBe(100);
  });

  it("level 2: database overloaded at 400 RPS before cache, healthy after cache", () => {
    const before: PlacedBlock[] = [{ id: "database-1", kind: "database" }];
    expect(simulateTraffic(before, 400).healthy).toBe(false);

    const after: PlacedBlock[] = [
      { id: "cache-1", kind: "cache" },
      { id: "database-1", kind: "database" },
    ];
    const resAfter = simulateTraffic(after, 400);
    expect(resAfter.healthy).toBe(true);
    expect(resAfter.nodes["database-1"].loadRps).toBe(80);
  });

  it("level 3: backend overloaded at 240 RPS before queue+worker, healthy after", () => {
    const before: PlacedBlock[] = [{ id: "backend-1", kind: "backend" }];
    expect(simulateTraffic(before, 240).healthy).toBe(false);

    const after: PlacedBlock[] = [
      { id: "backend-1", kind: "backend" },
      { id: "queue-1", kind: "queue" },
      { id: "worker-1", kind: "worker" },
    ];
    const resAfter = simulateTraffic(after, 240);
    expect(resAfter.healthy).toBe(true);
    expect(resAfter.nodes["backend-1"].loadRps).toBeLessThanOrEqual(120);
  });

  it("read replicas split heavy database reads", () => {
    expect(simulateTraffic([{ id: "database-1", kind: "database" }], 340).healthy).toBe(false);
    const after = simulateTraffic(
      [
        { id: "database-1", kind: "database" },
        { id: "replica-1", kind: "readReplica" },
      ],
      340
    );
    expect(after.healthy).toBe(true);
    expect(after.nodes["database-1"].loadRps).toBe(170);
  });

  it("CDN offloads static asset traffic from backend", () => {
    expect(simulateTraffic([{ id: "backend-1", kind: "backend" }], 300).healthy).toBe(false);
    const after = simulateTraffic(
      [
        { id: "cdn-1", kind: "cdn" },
        { id: "backend-1", kind: "backend" },
      ],
      300
    );
    expect(after.healthy).toBe(true);
    expect(after.nodes["backend-1"].loadRps).toBe(90);
  });

  it("rate limiter protects backend from burst spikes", () => {
    expect(simulateTraffic([{ id: "backend-1", kind: "backend" }], 350).healthy).toBe(false);
    const after = simulateTraffic(
      [
        { id: "rl-1", kind: "rateLimiter" },
        { id: "backend-1", kind: "backend" },
      ],
      350
    );
    expect(after.healthy).toBe(true);
    expect(after.nodes["backend-1"].loadRps).toBe(110);
  });

  it("sharding splits database writes across shards", () => {
    expect(simulateTraffic([{ id: "database-1", kind: "database" }], 360).healthy).toBe(false);
    const after = simulateTraffic(
      [
        { id: "database-1", kind: "database" },
        { id: "shard-1", kind: "shard" },
      ],
      360
    );
    expect(after.healthy).toBe(true);
    expect(after.nodes["database-1"].loadRps).toBe(180);
  });

  it("LSM-tree reduces write pressure on database", () => {
    expect(simulateTraffic([{ id: "database-1", kind: "database" }], 360).healthy).toBe(false);
    const after = simulateTraffic(
      [
        { id: "lsm-1", kind: "lsmTree" },
        { id: "database-1", kind: "database" },
      ],
      360
    );
    expect(after.healthy).toBe(true);
    expect(after.nodes["database-1"].loadRps).toBe(162);
  });

  it("partitioned event log offloads backend fan-out", () => {
    expect(simulateTraffic([{ id: "backend-1", kind: "backend" }], 250).healthy).toBe(false);
    const after = simulateTraffic(
      [
        { id: "backend-1", kind: "backend" },
        { id: "log-1", kind: "eventLog" },
      ],
      250
    );
    expect(after.healthy).toBe(true);
    expect(after.nodes["backend-1"].loadRps).toBe(100);
  });
});
