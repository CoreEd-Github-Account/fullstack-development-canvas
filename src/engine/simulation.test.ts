import { describe, expect, it } from "vitest";
import { loadLevelData } from "@/content/levels";
import { getSimulationSnapshot, hasRejection } from "./simulation";

describe("simulation scenarios", () => {
  it("loads all four backend auth scenarios cleanly", () => {
    const level = loadLevelData("backend", "auth");
    expect(level?.scenarios).toHaveLength(4);

    const ids = level?.scenarios?.map((s) => s.id) ?? [];
    expect(ids).toEqual([
      "login-success",
      "login-wrong-password",
      "profile-valid-token",
      "profile-no-token",
    ]);

    const loginOk = level?.scenarios?.find((s) => s.id === "login-success");
    const wrongPw = level?.scenarios?.find((s) => s.id === "login-wrong-password");
    const profileNoToken = level?.scenarios?.find((s) => s.id === "profile-no-token");

    expect(loginOk && hasRejection(loginOk)).toBe(false);
    expect(wrongPw && hasRejection(wrongPw)).toBe(true);
    expect(profileNoToken && hasRejection(profileNoToken)).toBe(true);
  });

  it("builds accurate snapshots across hops", () => {
    const level = loadLevelData("backend", "auth");
    const scenario = level?.scenarios?.[0] ?? null;

    expect(getSimulationSnapshot(scenario, -1).activeHop).toBeNull();
    expect(getSimulationSnapshot(scenario, -1).logs).toHaveLength(0);

    const mid = getSimulationSnapshot(scenario, 2);
    expect(mid.logs).toHaveLength(3);
    expect(mid.done).toBe(false);

    const end = getSimulationSnapshot(scenario, 99);
    expect(end.done).toBe(true);
    expect(end.logs).toHaveLength(scenario?.hops.length ?? 0);
  });
});
