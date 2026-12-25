import type { BlockKind, PlacedBlock } from "./types";

export const BLOCK_CAPACITY_RPS: Partial<Record<BlockKind, number>> = {
  loadBalancer: 1000,
  rateLimiter: 2000,
  backend: 120,
  cache: 1500,
  hashRing: 1500,
  database: 200,
  readReplica: 250,
  shard: 250,
  cdn: 2000,
  healthCheck: 1200,
  queue: 1200,
  worker: 400,
  idGenerator: 1000,
  lsmTree: 500,
  quorumNode: 300,
  eventLog: 1500,
  apiGateway: 1400,
  circuitBreaker: 1200,
  sagaOrchestrator: 800,
  fanoutService: 1000,
  notificationHub: 1000,
};

export interface NodeLoadStatus {
  loadRps: number;
  capacityRps: number;
  overloaded: boolean;
}

export interface TrafficSimulationResult {
  nodes: Record<string, NodeLoadStatus>;
  overloadedIds: string[];
  healthy: boolean;
}

export function simulateTraffic(
  blocks: PlacedBlock[],
  trafficRps: number
): TrafficSimulationResult {
  const safeTraffic = Math.max(0, trafficRps);
  const backendBlocks = blocks.filter((b) => b.kind === "backend");
  const hasLoadBalancer = blocks.some((b) => b.kind === "loadBalancer");
  const hasRateLimiter = blocks.some((b) => b.kind === "rateLimiter");
  const hasCache = blocks.some((b) => b.kind === "cache");
  const hasHashRing = blocks.some((b) => b.kind === "hashRing");
  const hasQueue = blocks.some((b) => b.kind === "queue");
  const hasWorker = blocks.some((b) => b.kind === "worker");
  const hasCdn = blocks.some((b) => b.kind === "cdn");
  const readReplicaCount = blocks.filter((b) => b.kind === "readReplica").length;
  const shardCount = blocks.filter((b) => b.kind === "shard").length;
  const hasLsmTree = blocks.some((b) => b.kind === "lsmTree");
  const quorumCount = blocks.filter((b) => b.kind === "quorumNode").length;
  const hasEventLog = blocks.some((b) => b.kind === "eventLog");
  const hasApiGateway = blocks.some((b) => b.kind === "apiGateway");
  const hasCircuitBreaker = blocks.some((b) => b.kind === "circuitBreaker");
  const hasSaga = blocks.some((b) => b.kind === "sagaOrchestrator");
  const hasFanout = blocks.some((b) => b.kind === "fanoutService");
  const hasNotificationHub = blocks.some((b) => b.kind === "notificationHub");

  // Multiple backends share load when a load balancer, hash ring, or API gateway sits in front.
  const activeBackendCount =
    (hasLoadBalancer || hasHashRing || hasApiGateway) && backendBlocks.length > 1
      ? backendBlocks.length
      : 1;

  // Rate limiter and circuit breaker protect backends from abusive spikes and retry storms.
  const effectiveTraffic = hasRateLimiter
    ? Math.min(safeTraffic, 110)
    : hasCircuitBreaker
      ? Math.min(safeTraffic, 105)
      : safeTraffic;

  // Offloading async work to a queue+worker, event log, or saga reduces synchronous backend load.
  // A CDN absorbs 70% of static asset requests before they reach the backend.
  const backendMultiplier =
    (hasQueue && hasWorker ? 0.45 : 1) *
    (hasEventLog ? 0.4 : 1) *
    (hasSaga ? 0.45 : 1) *
    (hasFanout ? 0.35 : 1) *
    (hasNotificationHub ? 0.4 : 1) *
    (hasCdn ? 0.3 : 1);
  // A cache serves 80% of repeated reads, reducing database traffic to 20%.
  // LSM-trees absorb heavy sequential writes (halving pressure on the DB).
  // Read replicas and shards split load horizontally.
  const databaseMultiplier =
    (hasCache ? 0.2 : 1) *
    (hasLsmTree ? 0.45 : 1) /
    (readReplicaCount > 0 ? 1 + readReplicaCount : 1) /
    (shardCount > 0 ? 1 + shardCount : 1) /
    (quorumCount >= 2 ? quorumCount : 1);

  const nodes: Record<string, NodeLoadStatus> = {};
  const overloadedIds: string[] = [];

  for (const block of blocks) {
    const capacityRps = BLOCK_CAPACITY_RPS[block.kind];
    if (capacityRps === undefined) continue;

    let loadRps = safeTraffic;
    if (block.kind === "backend") {
      loadRps = Math.round((effectiveTraffic * backendMultiplier) / activeBackendCount);
    } else if (
      block.kind === "database" ||
      block.kind === "readReplica" ||
      block.kind === "shard"
    ) {
      loadRps = Math.round(safeTraffic * databaseMultiplier);
    } else if (block.kind === "quorumNode") {
      loadRps = Math.round(safeTraffic / Math.max(1, quorumCount));
    } else if (block.kind === "queue" || block.kind === "worker") {
      loadRps = Math.round(safeTraffic * 0.6);
    }

    const overloaded = loadRps > capacityRps;
    nodes[block.id] = { loadRps, capacityRps, overloaded };
    if (overloaded) {
      overloadedIds.push(block.id);
    }
  }

  return {
    nodes,
    overloadedIds,
    healthy: overloadedIds.length === 0,
  };
}
