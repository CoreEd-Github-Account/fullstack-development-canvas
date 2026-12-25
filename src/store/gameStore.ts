import { create } from "zustand";
import { checkStep } from "@/engine/checkStep";
import { calculateStepScore } from "@/engine/scoring";
import type {
  Action,
  CanvasChange,
  CheckStepResult,
  Connection,
  Level,
  PlacedBlock,
} from "@/engine/types";

export interface GameState {
  level: Level | null;
  stepIndex: number;
  blocks: PlacedBlock[];
  connections: Connection[];
  attempts: number;
  hintUsed: boolean;
  hintsUsed: number;
  score: number;
  completed: boolean;
  lastFeedback: CheckStepResult | null;
  loadLevel: (level: Level) => void;
  hydrateSession: (
    level: Level,
    session: {
      stepIndex: number;
      blocks: PlacedBlock[];
      connections: Connection[];
      attempts: number;
      hintUsed: boolean;
      hintsUsed: number;
      score: number;
      completed: boolean;
    }
  ) => void;
  submit: (action: Action) => CheckStepResult;
  useHint: () => string | null;
  reset: () => void;
}

function applyCanvasChanges(
  blocks: PlacedBlock[],
  connections: Connection[],
  adds: CanvasChange[]
): { blocks: PlacedBlock[]; connections: Connection[] } {
  const nextBlocks = [...blocks];
  const nextConnections = [...connections];

  for (const change of adds) {
    if (change.type === "addBlock") {
      if (!nextBlocks.some((b) => b.id === change.id)) {
        nextBlocks.push({
          id: change.id,
          kind: change.kind,
          ...(change.parent !== undefined ? { parent: change.parent } : {}),
        });
      }
    } else if (change.type === "addConnection") {
      const id = change.id ?? `${change.from}->${change.to}`;
      if (!nextConnections.some((c) => c.id === id)) {
        nextConnections.push({
          id,
          from: change.from,
          to: change.to,
          ...(change.label !== undefined ? { label: change.label } : {}),
        });
      }
    }
  }

  return { blocks: nextBlocks, connections: nextConnections };
}

function initialLevelState(level: Level | null) {
  return {
    level,
    stepIndex: 0,
    blocks: [] as PlacedBlock[],
    connections: [] as Connection[],
    attempts: 0,
    hintUsed: false,
    hintsUsed: 0,
    score: 0,
    completed: false,
    lastFeedback: null as CheckStepResult | null,
  };
}

export const useGameStore = create<GameState>((set, get) => ({
  ...initialLevelState(null),

  loadLevel(level) {
    set(initialLevelState(level));
  },

  hydrateSession(level, session) {
    const safeStepIndex = Math.min(
      Math.max(0, session.stepIndex),
      Math.max(0, level.steps.length - 1)
    );
    set({
      level,
      stepIndex: safeStepIndex,
      blocks: session.blocks,
      connections: session.connections,
      attempts: session.attempts,
      hintUsed: session.hintUsed,
      hintsUsed: session.hintsUsed,
      score: session.score,
      completed: session.completed,
      lastFeedback: null,
    });
  },

  submit(action) {
    const state = get();
    if (!state.level || state.completed) {
      return {
        correct: false,
        message: "No active step.",
        adds: [],
      };
    }

    const step = state.level.steps[state.stepIndex];
    if (!step) {
      return {
        correct: false,
        message: "No active step.",
        adds: [],
      };
    }

    const nextAttempts = state.attempts + 1;
    const result = checkStep(step, action);

    if (!result.correct) {
      set({
        attempts: nextAttempts,
        lastFeedback: result,
      });
      return result;
    }

    const earned = calculateStepScore({
      attempts: nextAttempts,
      hintUsed: state.hintUsed,
    });
    const updatedCanvas = applyCanvasChanges(
      state.blocks,
      state.connections,
      result.adds
    );
    const nextStepIndex = state.stepIndex + 1;
    const isCompleted = nextStepIndex >= state.level.steps.length;

    set({
      blocks: updatedCanvas.blocks,
      connections: updatedCanvas.connections,
      stepIndex: isCompleted ? state.stepIndex : nextStepIndex,
      completed: isCompleted,
      attempts: 0,
      hintUsed: false,
      score: state.score + earned,
      lastFeedback: result,
    });

    return result;
  },

  useHint() {
    const state = get();
    if (!state.level || state.completed) return null;
    const step = state.level.steps[state.stepIndex];
    if (!step) return null;

    if (!state.hintUsed) {
      set({
        hintUsed: true,
        hintsUsed: state.hintsUsed + 1,
      });
    }
    return step.hint;
  },

  reset() {
    const currentLevel = get().level;
    set(initialLevelState(currentLevel));
  },
}));
