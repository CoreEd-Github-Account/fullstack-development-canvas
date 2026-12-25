import { z } from "zod";
import type { Level } from "./types";

export const trackSchema = z.enum(["backend", "frontend", "database", "system-design", "project"]);

export const blockKindSchema = z.enum([
  "client",
  "backend",
  "database",
  "signupRoute",
  "passwordHash",
  "loginRoute",
  "authMiddleware",
  "loginForm",
  "api",
  "usersTable",
  "postsTable",
  "primaryKey",
  "foreignKey",
  "dbIndex",
  "loadBalancer",
  "cache",
  "queue",
  "worker",
  "readReplica",
  "cdn",
  "healthCheck",
  "rateLimiter",
  "hashRing",
  "shard",
  "idGenerator",
  "lsmTree",
  "quorumNode",
  "eventLog",
  "apiGateway",
  "circuitBreaker",
  "sagaOrchestrator",
  "fanoutService",
  "notificationHub",
]);

export const canvasChangeSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("addBlock"),
    id: z.string().min(1),
    kind: blockKindSchema,
    parent: z.string().min(1).optional(),
  }),
  z.object({
    type: z.literal("addConnection"),
    id: z.string().min(1).optional(),
    from: z.string().min(1),
    to: z.string().min(1),
    label: z.string().min(1).optional(),
  }),
]);

export const optionSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  correct: z.boolean(),
  consequence: z.string().min(1),
});

const stepBaseShape = {
  id: z.string().min(1),
  instruction: z.string().min(1),
  hint: z.string().min(1),
  success: z.string().min(1),
  adds: z.array(canvasChangeSchema).optional(),
  codeRef: z.string().min(1).optional(),
};

export const placeStepSchema = z.object({
  ...stepBaseShape,
  type: z.literal("place"),
  block: blockKindSchema,
});

export const choiceStepSchema = z
  .object({
    ...stepBaseShape,
    type: z.literal("choice"),
    question: z.string().min(1),
    options: z.array(optionSchema).min(2),
  })
  .superRefine((step, ctx) => {
    const correctCount = step.options.filter((opt) => opt.correct).length;
    if (correctCount !== 1) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `Choice step "${step.id}" must have exactly one correct option (found ${correctCount}).`,
        path: ["options"],
      });
    }
  });

export const connectStepSchema = z.object({
  ...stepBaseShape,
  type: z.literal("connect"),
  from: blockKindSchema,
  to: blockKindSchema,
  wrongDirectionMessage: z.string().min(1).optional(),
});

export const runStepSchema = z.object({
  ...stepBaseShape,
  type: z.literal("run"),
});

export const stepSchema = z.union([
  placeStepSchema,
  choiceStepSchema,
  connectStepSchema,
  runStepSchema,
]);

export const simulationHopSchema = z.object({
  from: z.string().min(1),
  to: z.string().min(1),
  log: z.string().min(1),
  result: z.enum(["ok", "rejected"]),
});

export const simulationScenarioSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  hops: z.array(simulationHopSchema).min(1),
});

export const recapQuestionSchema = z
  .object({
    question: z.string().min(1),
    options: z.array(optionSchema).min(2),
  })
  .superRefine((recap, ctx) => {
    const correctCount = recap.options.filter((opt) => opt.correct).length;
    if (correctCount !== 1) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `Recap question must have exactly one correct option (found ${correctCount}).`,
        path: ["options"],
      });
    }
  });

export const trafficConfigSchema = z.object({
  minRps: z.number().min(0),
  maxRps: z.number().positive(),
  defaultRps: z.number().min(0),
  targetRps: z.number().positive(),
  tradeoff: z.string().min(1),
});

export const levelSchema = z.object({
  id: z.string().min(1),
  track: trackSchema,
  title: z.string().min(1),
  concepts: z.array(z.string().min(1)).min(1),
  steps: z.array(stepSchema).min(1),
  scenarios: z.array(simulationScenarioSchema).optional(),
  recap: recapQuestionSchema.optional(),
  traffic: trafficConfigSchema.optional(),
});

export function parseLevel(input: unknown): Level {
  return levelSchema.parse(input);
}
