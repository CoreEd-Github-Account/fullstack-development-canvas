import type { BlockKind, PlacedBlock } from "@/engine/types";

export interface NodePosition {
  x: number;
  y: number;
}

export const NODE_WIDTH = 176;
export const NODE_HEIGHT = 76;
export const CHILD_WIDTH = 160;
export const CHILD_HEIGHT = 56;
export const CHILD_GAP_Y = 12;
export const CHILD_PADDING_X = 16;
export const CHILD_HEADER_HEIGHT = 76;

const DEFAULT_TOP_LEVEL_POSITIONS: Partial<Record<BlockKind, NodePosition>> = {
  client: { x: 40, y: 120 },
  backend: { x: 290, y: 120 },
  database: { x: 560, y: 120 },
  loginForm: { x: 290, y: 120 },
  api: { x: 560, y: 120 },
  usersTable: { x: 80, y: 120 },
  postsTable: { x: 380, y: 120 },
  loadBalancer: { x: 220, y: 120 },
  cache: { x: 480, y: 40 },
  queue: { x: 480, y: 210 },
  worker: { x: 720, y: 210 },
  readReplica: { x: 560, y: 240 },
  cdn: { x: 180, y: 40 },
  healthCheck: { x: 220, y: 240 },
  rateLimiter: { x: 180, y: 120 },
  hashRing: { x: 220, y: 120 },
  shard: { x: 560, y: 240 },
  idGenerator: { x: 560, y: 40 },
  lsmTree: { x: 300, y: 40 },
  quorumNode: { x: 290, y: 60 },
  eventLog: { x: 540, y: 120 },
  apiGateway: { x: 180, y: 120 },
  circuitBreaker: { x: 200, y: 120 },
  sagaOrchestrator: { x: 520, y: 120 },
  fanoutService: { x: 540, y: 120 },
  notificationHub: { x: 540, y: 120 },
};

export function computeBlockPositions(
  blocks: PlacedBlock[],
  manualPositions: Record<string, NodePosition> = {}
): Record<string, NodePosition> {
  const positions: Record<string, NodePosition> = {};
  const childCountByParent: Record<string, number> = {};
  let fallbackIndex = 0;

  // First place top-level blocks
  const kindCount: Partial<Record<BlockKind, number>> = {};
  for (const block of blocks) {
    if (block.parent) continue;
    if (manualPositions[block.id]) {
      positions[block.id] = manualPositions[block.id];
      continue;
    }
    const preset = DEFAULT_TOP_LEVEL_POSITIONS[block.kind];
    if (preset) {
      const seen = kindCount[block.kind] ?? 0;
      kindCount[block.kind] = seen + 1;
      positions[block.id] = {
        x: preset.x,
        y: preset.y + seen * (NODE_HEIGHT + 36),
      };
    } else {
      positions[block.id] = { x: 40 + fallbackIndex * 230, y: 120 };
      fallbackIndex += 1;
    }
  }

  // Then place child blocks neatly relative to their parent without overlapping
  for (const block of blocks) {
    if (!block.parent) continue;
    if (manualPositions[block.id]) {
      positions[block.id] = manualPositions[block.id];
      continue;
    }
    const index = childCountByParent[block.parent] ?? 0;
    childCountByParent[block.parent] = index + 1;

    // Position relative to parent node (React Flow parentId uses relative coords)
    positions[block.id] = {
      x: CHILD_PADDING_X,
      y: CHILD_HEADER_HEIGHT + index * (CHILD_HEIGHT + CHILD_GAP_Y),
    };
  }

  return positions;
}

export function getParentHeight(childCount: number): number {
  if (childCount <= 0) return NODE_HEIGHT;
  return (
    CHILD_HEADER_HEIGHT +
    childCount * CHILD_HEIGHT +
    (childCount - 1) * CHILD_GAP_Y +
    16
  );
}
