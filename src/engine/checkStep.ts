import type { Action, CanvasChange, CheckStepResult, Step } from "./types";

function cloneAdds(adds?: CanvasChange[]): CanvasChange[] {
  if (!adds) return [];
  return adds.map((change) => ({ ...change }));
}

export function checkStep(step: Step, action: Action): CheckStepResult {
  switch (step.type) {
    case "place": {
      if (action.type !== "place") {
        return {
          correct: false,
          message: "Place the requested block on the canvas to complete this step.",
          adds: [],
        };
      }
      if (action.block !== step.block) {
        return {
          correct: false,
          message: `That is the wrong block for this step. Try placing "${step.block}" instead.`,
          adds: [],
        };
      }
      return {
        correct: true,
        message: step.success,
        adds: cloneAdds(step.adds),
      };
    }

    case "choice": {
      if (action.type !== "choose") {
        return {
          correct: false,
          message: "Pick one of the options in the mission panel to complete this step.",
          adds: [],
        };
      }
      const selected = step.options.find((opt) => opt.id === action.optionId);
      if (!selected) {
        return {
          correct: false,
          message: "That option does not belong to this step. Please try again.",
          adds: [],
        };
      }
      if (!selected.correct) {
        return {
          correct: false,
          message: selected.consequence,
          adds: [],
        };
      }
      return {
        correct: true,
        message: step.success,
        adds: cloneAdds(step.adds),
      };
    }

    case "connect": {
      if (action.type !== "connect") {
        return {
          correct: false,
          message: "Connect the two blocks on the canvas to complete this step.",
          adds: [],
        };
      }
      if (action.from === step.from && action.to === step.to) {
        return {
          correct: true,
          message: step.success,
          adds: cloneAdds(step.adds),
        };
      }
      if (action.from === step.to && action.to === step.from) {
        return {
          correct: false,
          message:
            step.wrongDirectionMessage ??
            `That connection is reversed. Start from "${step.from}" and connect to "${step.to}".`,
          adds: [],
        };
      }
      return {
        correct: false,
        message: `That connection is not right for this step. Connect "${step.from}" to "${step.to}".`,
        adds: [],
      };
    }

    case "run": {
      if (action.type !== "run") {
        return {
          correct: false,
          message: "Press Run request to test your system.",
          adds: [],
        };
      }
      return {
        correct: true,
        message: step.success,
        adds: cloneAdds(step.adds),
      };
    }
  }
}
