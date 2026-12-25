"use client";

import { useCallback, useMemo, useRef, useState, type DragEvent } from "react";
import {
  Background,
  BackgroundVariant,
  Controls,
  MarkerType,
  ReactFlow,
  ReactFlowProvider,
  ViewportPortal,
  useReactFlow,
  type Connection as RFConnection,
  type Edge,
  type NodeMouseHandler,
  type NodeTypes,
  type OnNodeDrag,
} from "@xyflow/react";
import type {
  BlockKind,
  Connection,
  PlacedBlock,
  SimulationHop,
} from "@/engine/types";
import { DND_BLOCK_MIME } from "@/components/game/BlockPalette";
import {
  CHILD_HEIGHT,
  CHILD_WIDTH,
  NODE_HEIGHT,
  NODE_WIDTH,
  computeBlockPositions,
  getParentHeight,
  type NodePosition,
} from "./layout";
import {
  SystemBlockNode,
  type BlockNodeState,
  type SystemBlockNodeType,
} from "./SystemBlockNode";

const nodeTypes: NodeTypes = {
  systemBlock: SystemBlockNode,
};

interface GameCanvasProps {
  blocks: PlacedBlock[];
  connections: Connection[];
  selectedPaletteBlock: BlockKind | null;
  errorNodeId?: string | null;
  correctNodeId?: string | null;
  overloadedNodeIds?: string[];
  activeHop?: SimulationHop | null;
  activeHopKey?: string;
  reducedMotion?: boolean;
  onPlaceBlock: (kind: BlockKind, position?: NodePosition) => void;
  onConnectBlocks: (from: BlockKind, to: BlockKind) => void;
  onSelectPlacedBlock?: (block: PlacedBlock) => void;
}

function getBlockCenter(
  blockId: string,
  blockById: Map<string, PlacedBlock>,
  positions: Record<string, NodePosition>,
  childCounts: Record<string, number>
): NodePosition | null {
  const block = blockById.get(blockId);
  if (!block) return null;
  const pos = positions[blockId];
  if (!pos) return null;

  if (block.parent) {
    const parentPos = positions[block.parent] ?? { x: 0, y: 0 };
    return {
      x: parentPos.x + pos.x + CHILD_WIDTH / 2,
      y: parentPos.y + pos.y + CHILD_HEIGHT / 2,
    };
  }

  const count = childCounts[blockId] ?? 0;
  const height = count > 0 ? getParentHeight(count) : NODE_HEIGHT;
  return {
    x: pos.x + NODE_WIDTH / 2,
    y: pos.y + height / 2,
  };
}

function GameCanvasInner({
  blocks,
  connections,
  selectedPaletteBlock,
  errorNodeId,
  correctNodeId,
  overloadedNodeIds = [],
  activeHop,
  activeHopKey,
  reducedMotion = false,
  onPlaceBlock,
  onConnectBlocks,
  onSelectPlacedBlock,
}: GameCanvasProps) {
  const { screenToFlowPosition } = useReactFlow();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [manualPositions, setManualPositions] = useState<Record<string, NodePosition>>({});
  const [connectSourceId, setConnectSourceId] = useState<string | null>(null);

  const blockById = useMemo(() => {
    const map = new Map<string, PlacedBlock>();
    for (const block of blocks) {
      map.set(block.id, block);
    }
    return map;
  }, [blocks]);

  const childCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const block of blocks) {
      if (block.parent) {
        counts[block.parent] = (counts[block.parent] ?? 0) + 1;
      }
    }
    return counts;
  }, [blocks]);

  const positions = useMemo(
    () => computeBlockPositions(blocks, manualPositions),
    [blocks, manualPositions]
  );

  const nodes = useMemo<SystemBlockNodeType[]>(() => {
    const sorted = [...blocks].sort((a, b) => {
      if (!a.parent && b.parent) return -1;
      if (a.parent && !b.parent) return 1;
      return 0;
    });

    return sorted.map((block) => {
      const count = childCounts[block.id] ?? 0;
      let state: BlockNodeState = "normal";
      if (overloadedNodeIds.includes(block.id)) {
        state = "error";
      } else if (activeHop && activeHop.to === block.id) {
        state = activeHop.result === "rejected" ? "error" : "correct";
      } else if (errorNodeId === block.id) {
        state = "error";
      } else if (correctNodeId === block.id) {
        state = "correct";
      }

      return {
        id: block.id,
        type: "systemBlock",
        position: positions[block.id] ?? { x: 40, y: 120 },
        parentId: block.parent,
        extent: block.parent ? "parent" : undefined,
        style:
          !block.parent && count > 0
            ? { width: 192, height: getParentHeight(count) }
            : undefined,
        data: {
          kind: block.kind,
          state,
          isChild: Boolean(block.parent),
          childCount: count,
          selectedForConnect: connectSourceId === block.id,
        },
      };
    });
  }, [activeHop, blocks, childCounts, connectSourceId, correctNodeId, errorNodeId, overloadedNodeIds, positions]);

  const activeHopCoords = useMemo(() => {
    if (!activeHop || reducedMotion) return null;
    const from = getBlockCenter(activeHop.from, blockById, positions, childCounts);
    const to = getBlockCenter(activeHop.to, blockById, positions, childCounts);
    if (!from || !to) return null;
    return { from, to, rejected: activeHop.result === "rejected" };
  }, [activeHop, blockById, childCounts, positions, reducedMotion]);

  const edges = useMemo<Edge[]>(() => {
    return connections.map((conn) => ({
      id: conn.id,
      source: conn.from,
      target: conn.to,
      label: conn.label,
      type: "smoothstep",
      animated: false,
      markerEnd: {
        type: MarkerType.ArrowClosed,
        width: 20,
        height: 20,
        color: "#6366f1",
      },
      style: { stroke: "#6366f1", strokeWidth: 3 },
      labelStyle: { fill: "#312e81", fontWeight: 700, fontSize: 11 },
      labelBgStyle: { fill: "#eef2ff", fillOpacity: 0.95 },
      labelBgPadding: [6, 3] as [number, number],
      labelBgBorderRadius: 6,
    }));
  }, [connections]);

  const handleDragOver = useCallback((event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "copy";
  }, []);

  const handleDrop = useCallback(
    (event: DragEvent<HTMLDivElement>) => {
      event.preventDefault();
      const kind = (event.dataTransfer.getData(DND_BLOCK_MIME) ||
        event.dataTransfer.getData("text/plain")) as BlockKind;
      if (!kind) return;

      const position = screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });
      onPlaceBlock(kind, position);
    },
    [onPlaceBlock, screenToFlowPosition]
  );

  const handlePaneClick = useCallback(
    (event: React.MouseEvent) => {
      if (selectedPaletteBlock) {
        const position = screenToFlowPosition({
          x: event.clientX,
          y: event.clientY,
        });
        onPlaceBlock(selectedPaletteBlock, position);
        return;
      }
      setConnectSourceId(null);
    },
    [onPlaceBlock, screenToFlowPosition, selectedPaletteBlock]
  );

  const handleConnect = useCallback(
    (connection: RFConnection) => {
      if (!connection.source || !connection.target) return;
      const fromBlock = blockById.get(connection.source);
      const toBlock = blockById.get(connection.target);
      if (!fromBlock || !toBlock) return;
      onConnectBlocks(fromBlock.kind, toBlock.kind);
      setConnectSourceId(null);
    },
    [blockById, onConnectBlocks]
  );

  const handleNodeClick: NodeMouseHandler<SystemBlockNodeType> = useCallback(
    (_event, node) => {
      const clickedBlock = blockById.get(node.id);
      if (!clickedBlock) return;

      // Tap-two-blocks-in-order to connect (for touch & keyboard users)
      if (!clickedBlock.parent) {
        if (connectSourceId && connectSourceId !== clickedBlock.id) {
          const sourceBlock = blockById.get(connectSourceId);
          setConnectSourceId(null);
          if (sourceBlock) {
            onConnectBlocks(sourceBlock.kind, clickedBlock.kind);
          }
          return;
        }
        if (connectSourceId === clickedBlock.id) {
          setConnectSourceId(null);
        } else {
          setConnectSourceId(clickedBlock.id);
        }
      }

      onSelectPlacedBlock?.(clickedBlock);
    },
    [blockById, connectSourceId, onConnectBlocks, onSelectPlacedBlock]
  );

  const handleNodeDragStop: OnNodeDrag<SystemBlockNodeType> = useCallback(
    (_event, node) => {
      setManualPositions((prev) => ({
        ...prev,
        [node.id]: node.position,
      }));
    },
    []
  );

  return (
    <div
      ref={wrapperRef}
      className={`h-full w-full relative canvas-grid ${
        selectedPaletteBlock ? "ring-2 ring-inset ring-indigo-500/80" : ""
      }`}
      aria-label="System architecture canvas"
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        onConnect={handleConnect}
        onPaneClick={handlePaneClick}
        onNodeClick={handleNodeClick}
        onNodeDragStop={handleNodeDragStop}
        fitView
        fitViewOptions={{ padding: 0.25 }}
        proOptions={{ hideAttribution: true }}
        className="!bg-transparent"
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={26}
          size={1.5}
          color="rgba(99, 102, 241, 0.25)"
        />
        <Controls showInteractive={false} />
        {activeHopCoords ? (
          <ViewportPortal>
            <svg
              className="pointer-events-none overflow-visible"
              style={{ position: "absolute", left: 0, top: 0, width: 1, height: 1 }}
              aria-hidden="true"
            >
              <line
                x1={activeHopCoords.from.x}
                y1={activeHopCoords.from.y}
                x2={activeHopCoords.to.x}
                y2={activeHopCoords.to.y}
                stroke={activeHopCoords.rejected ? "#f43f5e" : "#4f46e5"}
                strokeWidth={3}
                strokeDasharray="6 6"
                opacity={0.7}
              />
              <circle
                key={activeHopKey}
                r={9}
                fill={activeHopCoords.rejected ? "#e11d48" : "#4f46e5"}
                stroke="#ffffff"
                strokeWidth={2.5}
              >
                <animateMotion
                  dur="0.9s"
                  fill="freeze"
                  path={`M ${activeHopCoords.from.x} ${activeHopCoords.from.y} L ${activeHopCoords.to.x} ${activeHopCoords.to.y}`}
                />
              </circle>
            </svg>
          </ViewportPortal>
        ) : null}
      </ReactFlow>

      {selectedPaletteBlock ? (
        <div className="pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 rounded-full border border-indigo-300 dark:border-indigo-700 bg-indigo-50/95 dark:bg-indigo-950/95 px-3.5 py-1.5 text-xs font-medium text-indigo-800 dark:text-indigo-200 shadow-sm">
          Tap the canvas to place {selectedPaletteBlock}
        </div>
      ) : connectSourceId ? (
        <div className="pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 rounded-full border border-indigo-300 dark:border-indigo-700 bg-indigo-50/95 dark:bg-indigo-950/95 px-3.5 py-1.5 text-xs font-medium text-indigo-800 dark:text-indigo-200 shadow-sm">
          Tap a second block to connect from{" "}
          {blockById.get(connectSourceId)?.kind ?? "block"}
        </div>
      ) : blocks.length === 0 ? (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-6">
          <p className="rounded-full border border-slate-200 dark:border-slate-800 bg-white/85 dark:bg-slate-900/85 px-4 py-2 text-xs sm:text-sm text-slate-500 dark:text-slate-400 shadow-sm backdrop-blur text-center">
            Drag a block here, or tap a block then tap the canvas.
          </p>
        </div>
      ) : null}
    </div>
  );
}

export function GameCanvas(props: GameCanvasProps) {
  return (
    <ReactFlowProvider>
      <GameCanvasInner {...props} />
    </ReactFlowProvider>
  );
}
