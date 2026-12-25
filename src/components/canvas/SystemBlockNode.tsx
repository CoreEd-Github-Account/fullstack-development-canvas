"use client";

import { Handle, Position, type Node, type NodeProps } from "@xyflow/react";
import type { BlockKind } from "@/engine/types";
import { BLOCK_META } from "./blockMeta";

export type BlockNodeState = "normal" | "correct" | "error";

export interface SystemBlockData extends Record<string, unknown> {
  kind: BlockKind;
  label?: string;
  state: BlockNodeState;
  isChild?: boolean;
  childCount?: number;
  selectedForConnect?: boolean;
}

export type SystemBlockNodeType = Node<SystemBlockData, "systemBlock">;

function BlockIcon({ kind }: { kind: BlockKind }) {
  switch (kind) {
    case "client":
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
          <rect x="3" y="4" width="18" height="12" rx="2" />
          <path d="M8 20h8M12 16v4" strokeLinecap="round" />
        </svg>
      );
    case "database":
    case "usersTable":
    case "postsTable":
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
          <ellipse cx="12" cy="6" rx="7" ry="3" />
          <path d="M5 6v12c0 1.66 3.13 3 7 3s7-1.34 7-3V6" />
          <path d="M5 12c0 1.66 3.13 3 7 3s7-1.34 7-3" />
        </svg>
      );
    case "backend":
    case "api":
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
          <rect x="4" y="4" width="16" height="6" rx="1.5" />
          <rect x="4" y="14" width="16" height="6" rx="1.5" />
          <circle cx="8" cy="7" r="1" fill="currentColor" stroke="none" />
          <circle cx="8" cy="17" r="1" fill="currentColor" stroke="none" />
        </svg>
      );
    case "primaryKey":
    case "foreignKey":
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
          <circle cx="8" cy="12" r="4" />
          <path d="M12 12h9M18 12v3M21 12v2" strokeLinecap="round" />
        </svg>
      );
    case "dbIndex":
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
          <path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z" strokeLinejoin="round" />
        </svg>
      );
    case "loadBalancer":
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
          <circle cx="5" cy="12" r="2.5" />
          <circle cx="19" cy="6" r="2.5" />
          <circle cx="19" cy="18" r="2.5" />
          <path d="M7.5 11L16.5 7M7.5 13L16.5 17" strokeLinecap="round" />
        </svg>
      );
    case "cache":
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
          <path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z" strokeLinejoin="round" />
        </svg>
      );
    case "queue":
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
          <rect x="3" y="7" width="18" height="10" rx="2" />
          <path d="M9 7v10M15 7v10" />
        </svg>
      );
    case "worker":
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
          <circle cx="12" cy="12" r="3" />
          <path d="M12 2v3M12 19v3M4.93 4.93l2.12 2.12M16.95 16.95l2.12 2.12M2 12h3M19 12h3M4.93 19.07l2.12-2.12M16.95 7.05l2.12-2.12" strokeLinecap="round" />
        </svg>
      );
    case "readReplica":
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
          <rect x="4" y="4" width="11" height="12" rx="2" />
          <path d="M9 20h9a2 2 0 0 0 2-2V9" strokeLinecap="round" />
        </svg>
      );
    case "cdn":
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h18M12 3a13 13 0 0 1 0 18M12 3a13 13 0 0 0 0 18" />
        </svg>
      );
    case "healthCheck":
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
          <path d="M3 12h4l3-7 4 14 3-7h4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "rateLimiter":
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
          <path d="M12 3a9 9 0 1 0 9 9" strokeLinecap="round" />
          <path d="M12 12l5-5" strokeLinecap="round" />
          <circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none" />
        </svg>
      );
    case "hashRing":
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
          <circle cx="12" cy="12" r="8" strokeDasharray="3 2" />
          <circle cx="12" cy="4" r="2" fill="currentColor" stroke="none" />
          <circle cx="19" cy="16" r="2" fill="currentColor" stroke="none" />
          <circle cx="5" cy="16" r="2" fill="currentColor" stroke="none" />
        </svg>
      );
    case "shard":
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
          <rect x="3" y="5" width="8" height="14" rx="1.5" />
          <rect x="13" y="5" width="8" height="14" rx="1.5" />
        </svg>
      );
    case "idGenerator":
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
          <path d="M4 9h16M4 15h16M10 4L8 20M16 4l-2 16" strokeLinecap="round" />
        </svg>
      );
    case "lsmTree":
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
          <path d="M4 7h16M4 12h16M4 17h10" strokeLinecap="round" />
        </svg>
      );
    case "quorumNode":
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
          <circle cx="12" cy="5" r="2.5" />
          <circle cx="5" cy="18" r="2.5" />
          <circle cx="19" cy="18" r="2.5" />
          <path d="M10.5 7L6.5 16M13.5 7l4 9M7.5 18h9" strokeLinecap="round" />
        </svg>
      );
    case "eventLog":
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
          <rect x="3" y="6" width="5" height="12" rx="1" />
          <rect x="9.5" y="6" width="5" height="12" rx="1" />
          <rect x="16" y="6" width="5" height="12" rx="1" />
        </svg>
      );
    case "apiGateway":
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
          <path d="M4 12h6M14 6h6M14 12h6M14 18h6M10 12l4-6M10 12l4 6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "circuitBreaker":
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
          <path d="M3 12h5l7-5M16 12h5" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="8" cy="12" r="1.5" fill="currentColor" stroke="none" />
          <circle cx="16" cy="12" r="1.5" fill="currentColor" stroke="none" />
        </svg>
      );
    case "sagaOrchestrator":
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
          <path d="M4 8h11l-3-3M20 16H9l3 3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "fanoutService":
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
          <circle cx="5" cy="12" r="2" fill="currentColor" stroke="none" />
          <path d="M7 12h12M7 12l10-6M7 12l10 6" strokeLinecap="round" />
        </svg>
      );
    case "notificationHub":
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
          <path d="M6 16v-5a6 6 0 1 1 12 0v5l2 2H4l2-2z" strokeLinejoin="round" />
          <path d="M10 18a2 2 0 0 0 4 0" strokeLinecap="round" />
        </svg>
      );
    case "loginForm":
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
          <rect x="3" y="4" width="18" height="16" rx="2" />
          <path d="M7 9h10M7 13h6M7 17h4" strokeLinecap="round" />
        </svg>
      );
    case "passwordHash":
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
          <rect x="5" y="11" width="14" height="9" rx="2" />
          <path d="M8 11V8a4 4 0 0 1 8 0v3" strokeLinecap="round" />
        </svg>
      );
    case "authMiddleware":
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
          <path d="M12 3l7 3v6c0 4.5-3 7.8-7 9-4-1.2-7-4.5-7-9V6l7-3z" strokeLinejoin="round" />
          <path d="M9 12l2 2 4-4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "signupRoute":
    case "loginRoute":
    default:
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
          <path d="M8 9l-4 3 4 3M16 9l4 3-4 3M13.5 6l-3 12" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
  }
}

const STATE_STYLES: Record<BlockNodeState, string> = {
  normal: "",
  correct:
    "!from-[#289e7e] !to-[#1e7d63] !border-[#6ee7b7] !shadow-[0_6px_0_0_#145745,0_0_0_3px_rgba(110,231,183,0.4)]",
  error:
    "!from-[#d14d57] !to-[#a9323c] !border-[#fca5a5] !shadow-[0_6px_0_0_#7a1f27,0_0_0_3px_rgba(252,165,165,0.45)]",
};

export function SystemBlockNode({ data }: NodeProps<SystemBlockNodeType>) {
  const meta = BLOCK_META[data.kind];
  const label = data.label ?? meta.label;
  const isChild = Boolean(data.isChild);
  const hasChildren = (data.childCount ?? 0) > 0;
  const connectRing = data.selectedForConnect
    ? "ring-4 ring-white ring-offset-2 ring-offset-indigo-600"
    : "";

  const parentGlass = hasChildren
    ? "bg-white/85 dark:bg-slate-900/85 text-slate-900 dark:text-white border-indigo-400 dark:border-indigo-500 shadow-[0_10px_0_0_rgba(79,70,229,0.28),0_20px_36px_-10px_rgba(79,70,229,0.35)] backdrop-blur"
    : `${meta.theme.surface} ${meta.theme.lipShadow}`;

  return (
    <div
      className={`node-3d rounded-2xl border-2 ${parentGlass} ${STATE_STYLES[data.state]} ${connectRing} ${
        isChild
          ? "w-[160px] h-[56px] px-3 flex items-center gap-2.5"
          : `w-[192px] ${hasChildren ? "h-full pt-3" : "min-h-[76px] py-3"} px-3.5`
      }`}
      data-block-kind={data.kind}
      data-block-state={data.state}
    >
      {!isChild ? (
        <Handle
          type="target"
          position={Position.Left}
          aria-label={`Connect into ${label}`}
          className={`!h-4 !w-4 !border-2 !shadow-md ${meta.theme.handle}`}
        />
      ) : null}

      <div className="flex items-center gap-2.5 min-w-0">
        <div
          className={`shrink-0 rounded-xl flex items-center justify-center ${
            isChild ? "h-7 w-7" : "h-10 w-10"
          } ${hasChildren ? "bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-md" : meta.theme.iconBg}`}
        >
          <BlockIcon kind={data.kind} />
        </div>
        <div className="min-w-0 flex-1">
          <div className={`font-bold tracking-tight truncate ${isChild ? "text-xs" : "text-sm"}`}>
            {label}
          </div>
          <div
            className={`text-[11px] truncate ${
              hasChildren ? "text-slate-500 dark:text-slate-400" : "text-white/85"
            }`}
          >
            {meta.shortLabel}
          </div>
        </div>
      </div>

      {!isChild ? (
        <Handle
          type="source"
          position={Position.Right}
          aria-label={`Connect from ${label}`}
          className={`!h-4 !w-4 !border-2 !shadow-md ${meta.theme.handle}`}
        />
      ) : null}
    </div>
  );
}
