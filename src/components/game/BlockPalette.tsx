"use client";

import type { DragEvent } from "react";
import type { BlockKind } from "@/engine/types";
import { BLOCK_META } from "@/components/canvas/blockMeta";

export const DND_BLOCK_MIME = "application/x-systemcraft-block";

interface BlockPaletteProps {
  unlockedBlocks: BlockKind[];
  selectedBlock: BlockKind | null;
  onSelectBlock: (kind: BlockKind | null) => void;
  onQuickPlace?: (kind: BlockKind) => void;
}

export function BlockPalette({
  unlockedBlocks,
  selectedBlock,
  onSelectBlock,
  onQuickPlace,
}: BlockPaletteProps) {
  const handleDragStart = (event: DragEvent<HTMLButtonElement>, kind: BlockKind) => {
    event.dataTransfer.setData(DND_BLOCK_MIME, kind);
    event.dataTransfer.setData("text/plain", kind);
    event.dataTransfer.effectAllowed = "copy";
    onSelectBlock(kind);
  };

  return (
    <aside
      aria-label="Block palette"
      className="border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/85 backdrop-blur-md p-3.5 sm:p-4 overflow-y-auto"
    >
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Blocks
        </h2>
        {selectedBlock ? (
          <button
            type="button"
            onClick={() => onSelectBlock(null)}
            className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
          >
            Cancel
          </button>
        ) : null}
      </div>

      <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
        Drag onto the canvas, or tap a block then tap the canvas.
      </p>

      {unlockedBlocks.length === 0 ? (
        <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
          No blocks unlocked for this step yet.
        </p>
      ) : (
        <div className="mt-3 flex lg:flex-col gap-2 overflow-x-auto lg:overflow-x-visible pb-1 lg:pb-0">
          {unlockedBlocks.map((kind) => {
            const meta = BLOCK_META[kind];
            const isSelected = selectedBlock === kind;
            return (
              <button
                key={kind}
                type="button"
                draggable
                onDragStart={(e) => handleDragStart(e, kind)}
                onClick={() => onSelectBlock(isSelected ? null : kind)}
                aria-pressed={isSelected}
                data-palette-block={kind}
                className={`card-3d shrink-0 min-w-[138px] lg:min-w-0 lg:w-full text-left rounded-xl border-2 px-3 py-2.5 cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${meta.theme.paletteSurface} ${meta.theme.paletteLip} ${
                  isSelected
                    ? "ring-2 ring-offset-2 ring-indigo-500 dark:ring-offset-slate-900 -translate-y-0.5"
                    : ""
                }`}
              >
                <div className="text-sm font-bold">{meta.label}</div>
                <div className="text-[11px] opacity-80">
                  {meta.shortLabel}
                </div>
              </button>
            );
          })}
        </div>
      )}

      {selectedBlock && onQuickPlace ? (
        <button
          type="button"
          onClick={() => onQuickPlace(selectedBlock)}
          className="mt-3 w-full rounded-lg bg-indigo-600 px-3 py-2 text-xs font-medium text-white hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 transition-colors cursor-pointer"
        >
          Place {BLOCK_META[selectedBlock].label} on canvas
        </button>
      ) : null}
    </aside>
  );
}
