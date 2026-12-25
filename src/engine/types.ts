export type Track = "backend" | "frontend" | "database" | "system-design" | "project";

export type BlockKind =
  | "client"
  | "backend"
  | "database"
  | "signupRoute"
  | "passwordHash"
  | "loginRoute"
  | "authMiddleware"
  | "loginForm"
  | "api"
  | "usersTable"
  | "postsTable"
  | "primaryKey"
  | "foreignKey"
  | "dbIndex"
  | "loadBalancer"
  | "cache"
  | "queue"
  | "worker"
  | "readReplica"
  | "cdn"
  | "healthCheck"
  | "rateLimiter"
  | "hashRing"
  | "shard"
  | "idGenerator"
  | "lsmTree"
  | "quorumNode"
  | "eventLog"
  | "apiGateway"
  | "circuitBreaker"
  | "sagaOrchestrator"
  | "fanoutService"
  | "notificationHub";

export type CanvasChange =
  | {
      type: "addBlock";
      id: string;
      kind: BlockKind;
      parent?: string;
    }
  | {
      type: "addConnection";
      id?: string;
      from: string;
      to: string;
      label?: string;
    };

export interface Option {
  id: string;
  label: string;
  correct: boolean;
  consequence: string;
}

export interface StepBase {
  id: string;
  instruction: string;
  hint: string;
  success: string;
  adds?: CanvasChange[];
  codeRef?: string;
}

export type PlaceStep = StepBase & {
  type: "place";
  block: BlockKind;
};

export type ChoiceStep = StepBase & {
  type: "choice";
  question: string;
  options: Option[];
};

export type ConnectStep = StepBase & {
  type: "connect";
  from: BlockKind;
  to: BlockKind;
  wrongDirectionMessage?: string;
};

export type RunStep = StepBase & {
  type: "run";
};

export type Step = PlaceStep | ChoiceStep | ConnectStep | RunStep;

export interface SimulationHop {
  from: string;
  to: string;
  log: string;
  result: "ok" | "rejected";
}

export interface SimulationScenario {
  id: string;
  title: string;
  hops: SimulationHop[];
}

export interface RecapQuestion {
  question: string;
  options: Option[];
}

export interface TrafficConfig {
  minRps: number;
  maxRps: number;
  defaultRps: number;
  targetRps: number;
  tradeoff: string;
}

export interface Level {
  id: string;
  track: Track;
  title: string;
  concepts: string[];
  steps: Step[];
  scenarios?: SimulationScenario[];
  recap?: RecapQuestion;
  traffic?: TrafficConfig;
}

export type Action =
  | { type: "place"; block: BlockKind }
  | { type: "choose"; optionId: string }
  | { type: "connect"; from: BlockKind; to: BlockKind }
  | { type: "run" };

export interface CheckStepResult {
  correct: boolean;
  message: string;
  adds: CanvasChange[];
}

export interface PlacedBlock {
  id: string;
  kind: BlockKind;
  parent?: string;
}

export interface Connection {
  id: string;
  from: string;
  to: string;
  label?: string;
}
