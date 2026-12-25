import type { BlockKind } from "@/engine/types";

export interface BlockColorTheme {
  surface: string;
  lipShadow: string;
  iconBg: string;
  handle: string;
  paletteSurface: string;
  paletteLip: string;
}

export interface BlockMeta {
  kind: BlockKind;
  label: string;
  shortLabel: string;
  role: "actor" | "service" | "data" | "feature";
  theme: BlockColorTheme;
}

// Crisp, bright, high-readability colors against both light and dark canvases.
const STEEL: BlockColorTheme = {
  surface: "bg-gradient-to-br from-[#0ea5e9] to-[#0284c7] border-[#bae6fd] text-white",
  lipShadow: "shadow-[0_6px_0_0_#0369a1,0_14px_28px_-6px_rgba(14,165,233,0.45)]",
  iconBg: "bg-white/25 text-white",
  handle: "!bg-[#e0f2fe] !border-[#0369a1]",
  paletteSurface:
    "bg-[#e0f2fe] dark:bg-[#0c4a6e] border-[#38bdf8] dark:border-[#38bdf8] text-slate-900 dark:text-white",
  paletteLip: "shadow-[0_4px_0_0_#0284c7]",
};

const MUTED_BLUE: BlockColorTheme = {
  surface: "bg-gradient-to-br from-[#6366f1] to-[#4f46e5] border-[#c7d2fe] text-white",
  lipShadow: "shadow-[0_6px_0_0_#3730a3,0_14px_28px_-6px_rgba(99,102,241,0.48)]",
  iconBg: "bg-white/25 text-white",
  handle: "!bg-[#e0e7ff] !border-[#3730a3]",
  paletteSurface:
    "bg-[#e0e7ff] dark:bg-[#312e81] border-[#818cf8] dark:border-[#818cf8] text-slate-900 dark:text-white",
  paletteLip: "shadow-[0_4px_0_0_#4338ca]",
};

const MUTED_SAGE: BlockColorTheme = {
  surface: "bg-gradient-to-br from-[#10b981] to-[#059669] border-[#a7f3d0] text-white",
  lipShadow: "shadow-[0_6px_0_0_#047857,0_14px_28px_-6px_rgba(16,185,129,0.45)]",
  iconBg: "bg-white/25 text-white",
  handle: "!bg-[#d1fae5] !border-[#047857]",
  paletteSurface:
    "bg-[#d1fae5] dark:bg-[#065f46] border-[#34d399] dark:border-[#34d399] text-slate-900 dark:text-white",
  paletteLip: "shadow-[0_4px_0_0_#047857]",
};

const MUTED_STONE: BlockColorTheme = {
  surface: "bg-gradient-to-br from-[#f59e0b] to-[#d97706] border-[#fde68a] text-white",
  lipShadow: "shadow-[0_6px_0_0_#b45309,0_14px_28px_-6px_rgba(245,158,11,0.42)]",
  iconBg: "bg-white/25 text-white",
  handle: "!bg-[#fef3c7] !border-[#b45309]",
  paletteSurface:
    "bg-[#fef3c7] dark:bg-[#78350f] border-[#fbbf24] dark:border-[#fbbf24] text-slate-900 dark:text-white",
  paletteLip: "shadow-[0_4px_0_0_#b45309]",
};

export const BLOCK_META: Record<BlockKind, BlockMeta> = {
  client: { kind: "client", label: "Client", shortLabel: "Browser / App", role: "actor", theme: STEEL },
  backend: { kind: "backend", label: "Backend", shortLabel: "API Server", role: "service", theme: MUTED_BLUE },
  database: { kind: "database", label: "Database", shortLabel: "SQL / Store", role: "data", theme: MUTED_SAGE },
  signupRoute: { kind: "signupRoute", label: "Signup route", shortLabel: "POST /signup", role: "feature", theme: MUTED_BLUE },
  passwordHash: { kind: "passwordHash", label: "Password hashing", shortLabel: "bcrypt hash", role: "feature", theme: MUTED_STONE },
  loginRoute: { kind: "loginRoute", label: "Login route", shortLabel: "POST /login", role: "feature", theme: MUTED_BLUE },
  authMiddleware: { kind: "authMiddleware", label: "Auth middleware", shortLabel: "Check token", role: "feature", theme: MUTED_SAGE },
  loginForm: { kind: "loginForm", label: "Login form", shortLabel: "React component", role: "feature", theme: STEEL },
  api: { kind: "api", label: "API server", shortLabel: "POST /login", role: "service", theme: MUTED_BLUE },
  usersTable: { kind: "usersTable", label: "users table", shortLabel: "PostgreSQL table", role: "data", theme: MUTED_SAGE },
  postsTable: { kind: "postsTable", label: "posts table", shortLabel: "PostgreSQL table", role: "data", theme: MUTED_SAGE },
  primaryKey: { kind: "primaryKey", label: "Primary key", shortLabel: "id (PK)", role: "feature", theme: MUTED_STONE },
  foreignKey: { kind: "foreignKey", label: "Foreign key", shortLabel: "user_id -> users.id", role: "feature", theme: MUTED_BLUE },
  dbIndex: { kind: "dbIndex", label: "Index", shortLabel: "idx_posts_user_id", role: "feature", theme: STEEL },
  loadBalancer: { kind: "loadBalancer", label: "Load balancer", shortLabel: "1000 RPS max", role: "service", theme: STEEL },
  cache: { kind: "cache", label: "Cache", shortLabel: "Redis · 1500 RPS", role: "data", theme: MUTED_STONE },
  queue: { kind: "queue", label: "Queue", shortLabel: "Job queue · 1200 RPS", role: "service", theme: STEEL },
  worker: { kind: "worker", label: "Worker", shortLabel: "Email worker · 400 RPS", role: "service", theme: MUTED_BLUE },
  readReplica: { kind: "readReplica", label: "Read replica", shortLabel: "Read copy · 250 RPS", role: "data", theme: MUTED_SAGE },
  cdn: { kind: "cdn", label: "CDN", shortLabel: "Edge cache · 2000 RPS", role: "service", theme: STEEL },
  healthCheck: { kind: "healthCheck", label: "Health check", shortLabel: "Auto failover · 1200 RPS", role: "service", theme: MUTED_SAGE },
  rateLimiter: { kind: "rateLimiter", label: "Rate limiter", shortLabel: "Token bucket · 429 guard", role: "service", theme: MUTED_STONE },
  hashRing: { kind: "hashRing", label: "Hash ring", shortLabel: "Consistent hashing", role: "service", theme: STEEL },
  shard: { kind: "shard", label: "DB shard", shortLabel: "Horizontal split · 250 RPS", role: "data", theme: MUTED_SAGE },
  idGenerator: { kind: "idGenerator", label: "ID generator", shortLabel: "Base62 short codes", role: "service", theme: MUTED_STONE },
  lsmTree: { kind: "lsmTree", label: "LSM-Tree log", shortLabel: "SSTables · 500 RPS", role: "data", theme: MUTED_STONE },
  quorumNode: { kind: "quorumNode", label: "Quorum node", shortLabel: "w + r > n · 300 RPS", role: "data", theme: MUTED_BLUE },
  eventLog: { kind: "eventLog", label: "Event log", shortLabel: "Partitioned log · 1500 RPS", role: "service", theme: STEEL },
  apiGateway: { kind: "apiGateway", label: "API gateway", shortLabel: "BFF / Router · 1400 RPS", role: "service", theme: MUTED_BLUE },
  circuitBreaker: { kind: "circuitBreaker", label: "Circuit breaker", shortLabel: "Fail-fast guard", role: "service", theme: MUTED_STONE },
  sagaOrchestrator: { kind: "sagaOrchestrator", label: "Saga coordinator", shortLabel: "Compensating steps", role: "service", theme: STEEL },
  fanoutService: { kind: "fanoutService", label: "Fan-out service", shortLabel: "Push/Pull timeline", role: "service", theme: MUTED_SAGE },
  notificationHub: { kind: "notificationHub", label: "Notification hub", shortLabel: "APNs / FCM / SMS", role: "service", theme: MUTED_BLUE },
};

export function getBlockLabel(kind: BlockKind): string {
  return BLOCK_META[kind].label;
}
