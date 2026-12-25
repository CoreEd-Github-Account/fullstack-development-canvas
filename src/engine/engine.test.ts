import { describe, expect, it } from "vitest";
import { checkStep } from "./checkStep";
import { parseLevel } from "./schema";
import { calculateStepScore } from "./scoring";
import type { ChoiceStep, ConnectStep, PlaceStep, RunStep } from "./types";

describe("checkStep", () => {
  it("handles place step right and wrong actions without mutating inputs", () => {
    const step: PlaceStep = {
      id: "place-backend",
      type: "place",
      block: "backend",
      instruction: "Add a backend server",
      hint: "Drag the Backend block onto the canvas.",
      success: "The backend server handles requests.",
      adds: [{ type: "addBlock", id: "backend-1", kind: "backend" }],
    };
    const originalStep = structuredClone(step);

    const wrong = checkStep(step, { type: "place", block: "database" });
    expect(wrong.correct).toBe(false);
    expect(wrong.adds).toEqual([]);

    const right = checkStep(step, { type: "place", block: "backend" });
    expect(right.correct).toBe(true);
    expect(right.message).toBe(step.success);
    expect(right.adds).toEqual(step.adds);

    // Mutating result.adds must not mutate step.adds
    right.adds.push({ type: "addBlock", id: "extra", kind: "client" });
    expect(step).toEqual(originalStep);
  });

  it("handles connect step right, reversed, and wrong connections", () => {
    const step: ConnectStep = {
      id: "connect-client-backend",
      type: "connect",
      from: "client",
      to: "backend",
      instruction: "Connect Client to Backend",
      hint: "Start at Client and draw a line to Backend.",
      success: "Clients initiate requests to the server.",
      wrongDirectionMessage: "Reverse direction: the server does not start this request.",
      adds: [{ type: "addConnection", from: "client-1", to: "backend-1" }],
    };

    const reversed = checkStep(step, {
      type: "connect",
      from: "backend",
      to: "client",
    });
    expect(reversed.correct).toBe(false);
    expect(reversed.message).toBe(step.wrongDirectionMessage);
    expect(reversed.adds).toEqual([]);

    const wrong = checkStep(step, {
      type: "connect",
      from: "client",
      to: "database",
    });
    expect(wrong.correct).toBe(false);
    expect(wrong.adds).toEqual([]);

    const right = checkStep(step, {
      type: "connect",
      from: "client",
      to: "backend",
    });
    expect(right.correct).toBe(true);
    expect(right.adds).toEqual([{ type: "addConnection", from: "client-1", to: "backend-1" }]);
  });

  it("handles choice step right and wrong options", () => {
    const step: ChoiceStep = {
      id: "signup-method",
      type: "choice",
      instruction: "Create sign-up",
      question: "Which request should sign-up use?",
      hint: "Passwords should not be in the URL.",
      success: "POST keeps credentials in the request body.",
      options: [
        {
          id: "post",
          label: "POST /signup",
          correct: true,
          consequence: "",
        },
        {
          id: "get",
          label: "GET /signup",
          correct: false,
          consequence: "The password can end up in URLs and logs.",
        },
      ],
    };

    const wrong = checkStep(step, { type: "choose", optionId: "get" });
    expect(wrong.correct).toBe(false);
    expect(wrong.message).toBe("The password can end up in URLs and logs.");
    expect(wrong.adds).toEqual([]);

    const right = checkStep(step, { type: "choose", optionId: "post" });
    expect(right.correct).toBe(true);
    expect(right.message).toBe(step.success);

    const unknown = checkStep(step, { type: "choose", optionId: "nope" });
    expect(unknown.correct).toBe(false);
  });

  it("handles run step right and wrong actions", () => {
    const step: RunStep = {
      id: "run-request",
      type: "run",
      instruction: "Test your system",
      hint: "Press Run request.",
      success: "Request completed successfully.",
    };

    expect(checkStep(step, { type: "place", block: "client" }).correct).toBe(false);
    expect(checkStep(step, { type: "run" })).toEqual({
      correct: true,
      message: "Request completed successfully.",
      adds: [],
    });
  });
});

describe("calculateStepScore", () => {
  it("awards 10 on first try and 5 after a retry", () => {
    expect(calculateStepScore({ attempts: 1, hintUsed: false })).toBe(10);
    expect(calculateStepScore({ attempts: 2, hintUsed: false })).toBe(5);
    expect(calculateStepScore({ attempts: 5, hintUsed: false })).toBe(5);
  });

  it("subtracts 2 when a hint is used and never drops below 0", () => {
    expect(calculateStepScore({ attempts: 1, hintUsed: true })).toBe(8);
    expect(calculateStepScore({ attempts: 2, hintUsed: true })).toBe(3);
    expect(calculateStepScore({ attempts: 1, hintUsed: true })).toBeGreaterThanOrEqual(0);
  });
});

describe("level schema (Zod)", () => {
  const validLevel = {
    id: "auth",
    track: "backend",
    title: "Backend authentication",
    concepts: ["HTTP methods", "Password hashing"],
    steps: [
      {
        id: "s1",
        type: "place",
        block: "backend",
        instruction: "Add a backend server",
        hint: "Drag Backend.",
        success: "Done.",
      },
      {
        id: "s2",
        type: "choice",
        instruction: "Choose sign-up",
        question: "Which method?",
        hint: "Use POST.",
        success: "Good.",
        options: [
          {
            id: "post",
            label: "POST /signup",
            correct: true,
            consequence: "Safe in body.",
          },
          {
            id: "get",
            label: "GET /signup",
            correct: false,
            consequence: "Leaks in logs.",
          },
        ],
      },
    ],
  };

  it("accepts a valid level file", () => {
    const parsed = parseLevel(validLevel);
    expect(parsed.id).toBe("auth");
    expect(parsed.steps).toHaveLength(2);
  });

  it("rejects a choice step with zero correct options", () => {
    const invalid = structuredClone(validLevel);
    const choice = invalid.steps[1];
    if (choice.type === "choice" && choice.options) {
      choice.options[0].correct = false;
    }
    expect(() => parseLevel(invalid)).toThrow();
  });

  it("rejects a choice step with more than one correct option", () => {
    const invalid = structuredClone(validLevel);
    const choice = invalid.steps[1];
    if (choice.type === "choice" && choice.options) {
      choice.options[1].correct = true;
    }
    expect(() => parseLevel(invalid)).toThrow();
  });

  it("rejects an unknown block kind", () => {
    const invalid = structuredClone(validLevel);
    (invalid.steps[0] as { block: string }).block = "rocketShip";
    expect(() => parseLevel(invalid)).toThrow();
  });
});
