import type { SimulationHop, SimulationScenario } from "./types";

export interface SimulationSnapshot {
  hopIndex: number;
  activeHop: SimulationHop | null;
  logs: SimulationHop[];
  done: boolean;
}

export function getSimulationSnapshot(
  scenario: SimulationScenario | null,
  hopIndex: number
): SimulationSnapshot {
  if (!scenario || scenario.hops.length === 0) {
    return { hopIndex: -1, activeHop: null, logs: [], done: true };
  }

  const clamped = Math.min(hopIndex, scenario.hops.length - 1);
  if (clamped < 0) {
    return { hopIndex: -1, activeHop: null, logs: [], done: false };
  }

  return {
    hopIndex: clamped,
    activeHop: scenario.hops[clamped],
    logs: scenario.hops.slice(0, clamped + 1),
    done: clamped >= scenario.hops.length - 1,
  };
}

export function hasRejection(scenario: SimulationScenario): boolean {
  return scenario.hops.some((hop) => hop.result === "rejected");
}
