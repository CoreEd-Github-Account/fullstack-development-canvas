import { describe, expect, it } from "vitest";
import { useGameStore } from "@/store/gameStore";
import { loadLevelData } from "./index";

describe("backend-auth level JSON", () => {
  it("parses cleanly with Zod and has all 10 steps", () => {
    const level = loadLevelData("backend", "auth");
    expect(level).not.toBeNull();
    expect(level?.steps).toHaveLength(10);
  });

  it("can be completed from start to finish through useGameStore", () => {
    const level = loadLevelData("backend", "auth");
    if (!level) throw new Error("Expected backend/auth level to exist");

    const store = useGameStore.getState();
    store.loadLevel(level);

    expect(store.submit({ type: "place", block: "backend" }).correct).toBe(true);
    expect(store.submit({ type: "place", block: "client" }).correct).toBe(true);
    expect(store.submit({ type: "connect", from: "client", to: "backend" }).correct).toBe(true);
    expect(store.submit({ type: "place", block: "database" }).correct).toBe(true);
    expect(store.submit({ type: "connect", from: "backend", to: "database" }).correct).toBe(true);
    expect(store.submit({ type: "choose", optionId: "post-signup" }).correct).toBe(true);
    expect(store.submit({ type: "choose", optionId: "bcrypt-hash" }).correct).toBe(true);
    expect(store.submit({ type: "choose", optionId: "httponly-cookie" }).correct).toBe(true);
    expect(store.submit({ type: "choose", optionId: "auth-middleware" }).correct).toBe(true);
    expect(store.submit({ type: "run" }).correct).toBe(true);

    const end = useGameStore.getState();
    expect(end.completed).toBe(true);
    expect(end.score).toBe(100);
    expect(end.blocks).toHaveLength(7);
    expect(end.connections).toHaveLength(2);
  });
});

describe("frontend & database level JSONs", () => {
  it("parses and completes frontend/login with the unchanged engine", () => {
    const level = loadLevelData("frontend", "login");
    expect(level).not.toBeNull();
    if (!level) return;

    const store = useGameStore.getState();
    store.loadLevel(level);
    expect(store.submit({ type: "place", block: "client" }).correct).toBe(true);
    expect(store.submit({ type: "place", block: "loginForm" }).correct).toBe(true);
    expect(store.submit({ type: "place", block: "api" }).correct).toBe(true);
    expect(store.submit({ type: "connect", from: "client", to: "loginForm" }).correct).toBe(true);
    expect(store.submit({ type: "connect", from: "loginForm", to: "api" }).correct).toBe(true);
    expect(store.submit({ type: "choose", optionId: "component-state" }).correct).toBe(true);
    expect(store.submit({ type: "choose", optionId: "loading-and-error" }).correct).toBe(true);
    expect(store.submit({ type: "choose", optionId: "server-cookie" }).correct).toBe(true);
    expect(store.submit({ type: "run" }).correct).toBe(true);
    expect(useGameStore.getState().completed).toBe(true);
  });

  it("parses and completes database/users-posts with the unchanged engine", () => {
    const level = loadLevelData("database", "users-posts");
    expect(level).not.toBeNull();
    if (!level) return;

    const store = useGameStore.getState();
    store.loadLevel(level);
    expect(store.submit({ type: "place", block: "usersTable" }).correct).toBe(true);
    expect(store.submit({ type: "place", block: "postsTable" }).correct).toBe(true);
    expect(store.submit({ type: "connect", from: "postsTable", to: "usersTable" }).correct).toBe(true);
    expect(store.submit({ type: "choose", optionId: "pk-id" }).correct).toBe(true);
    expect(store.submit({ type: "choose", optionId: "fk-user-id" }).correct).toBe(true);
    expect(store.submit({ type: "choose", optionId: "index-user-id" }).correct).toBe(true);
    expect(store.submit({ type: "run" }).correct).toBe(true);
    expect(useGameStore.getState().completed).toBe(true);
  });
});

describe("system design level JSONs", () => {
  it("validates load-balancer, cache, and queue levels with traffic configs", () => {
    const lb = loadLevelData("system-design", "load-balancer");
    const cache = loadLevelData("system-design", "cache");
    const queue = loadLevelData("system-design", "queue");

    expect(lb?.traffic?.targetRps).toBe(200);
    expect(cache?.traffic?.targetRps).toBe(400);
    expect(queue?.traffic?.targetRps).toBe(240);

    expect(loadLevelData("system-design", "read-replicas")?.traffic?.targetRps).toBe(340);
    expect(loadLevelData("system-design", "cdn")?.traffic?.targetRps).toBe(300);
    expect(loadLevelData("system-design", "failover")?.traffic?.targetRps).toBe(180);

    expect(loadLevelData("system-design", "rate-limiter")?.traffic?.targetRps).toBe(350);
    expect(loadLevelData("system-design", "consistent-hashing")?.traffic?.targetRps).toBe(200);
    expect(loadLevelData("system-design", "sharding")?.traffic?.targetRps).toBe(360);
    expect(loadLevelData("system-design", "url-shortener")?.traffic?.targetRps).toBe(200);

    expect(loadLevelData("system-design", "lsm-vs-btree")?.traffic?.targetRps).toBe(360);
    expect(loadLevelData("system-design", "quorums")?.traffic?.targetRps).toBe(450);
    expect(loadLevelData("system-design", "event-log")?.traffic?.targetRps).toBe(250);

    expect(loadLevelData("system-design", "api-gateway")?.traffic?.targetRps).toBe(200);
    expect(loadLevelData("system-design", "circuit-breaker")?.traffic?.targetRps).toBe(240);
    expect(loadLevelData("system-design", "saga-pattern")?.traffic?.targetRps).toBe(220);

    expect(loadLevelData("system-design", "news-feed")?.traffic?.targetRps).toBe(280);
    expect(loadLevelData("system-design", "notifications")?.traffic?.targetRps).toBe(260);
    expect(loadLevelData("system-design", "unique-id")?.traffic?.targetRps).toBe(300);
  });

  it("validates guided project level JSONs", () => {
    expect(loadLevelData("project", "todo-app")?.steps.length).toBeGreaterThanOrEqual(6);
    expect(loadLevelData("project", "blog-app")?.steps.length).toBeGreaterThanOrEqual(5);
    expect(loadLevelData("project", "link-shortener")?.steps.length).toBeGreaterThanOrEqual(6);
  });
});
