import { parseLevel } from "@/engine/schema";
import type { Level } from "@/engine/types";
import backendAuthRaw from "./backend-auth.json";
import frontendLoginRaw from "./frontend-login.json";
import databaseUsersPostsRaw from "./database-users-posts.json";
import sdLoadBalancerRaw from "./sd-load-balancer.json";
import sdCacheRaw from "./sd-cache.json";
import sdQueueRaw from "./sd-queue.json";
import sdReadReplicasRaw from "./sd-read-replicas.json";
import sdCdnRaw from "./sd-cdn.json";
import sdFailoverRaw from "./sd-failover.json";
import sdRateLimiterRaw from "./sd-rate-limiter.json";
import sdConsistentHashingRaw from "./sd-consistent-hashing.json";
import sdShardingRaw from "./sd-sharding.json";
import sdUrlShortenerRaw from "./sd-url-shortener.json";
import sdLsmVsBtreeRaw from "./sd-lsm-vs-btree.json";
import sdQuorumsRaw from "./sd-quorums.json";
import sdEventLogRaw from "./sd-event-log.json";
import sdApiGatewayRaw from "./sd-api-gateway.json";
import sdCircuitBreakerRaw from "./sd-circuit-breaker.json";
import sdSagaPatternRaw from "./sd-saga-pattern.json";
import sdNewsFeedRaw from "./sd-news-feed.json";
import sdNotificationsRaw from "./sd-notifications.json";
import sdUniqueIdRaw from "./sd-unique-id.json";
import projectTodoAppRaw from "./project-todo-app.json";
import projectBlogAppRaw from "./project-blog-app.json";
import projectLinkShortenerRaw from "./project-link-shortener.json";

const LEVEL_MAP: Record<string, unknown> = {
  "backend/auth": backendAuthRaw,
  "frontend/login": frontendLoginRaw,
  "database/users-posts": databaseUsersPostsRaw,
  "system-design/load-balancer": sdLoadBalancerRaw,
  "system-design/cache": sdCacheRaw,
  "system-design/queue": sdQueueRaw,
  "system-design/read-replicas": sdReadReplicasRaw,
  "system-design/cdn": sdCdnRaw,
  "system-design/failover": sdFailoverRaw,
  "system-design/rate-limiter": sdRateLimiterRaw,
  "system-design/consistent-hashing": sdConsistentHashingRaw,
  "system-design/sharding": sdShardingRaw,
  "system-design/url-shortener": sdUrlShortenerRaw,
  "system-design/lsm-vs-btree": sdLsmVsBtreeRaw,
  "system-design/quorums": sdQuorumsRaw,
  "system-design/event-log": sdEventLogRaw,
  "system-design/api-gateway": sdApiGatewayRaw,
  "system-design/circuit-breaker": sdCircuitBreakerRaw,
  "system-design/saga-pattern": sdSagaPatternRaw,
  "system-design/news-feed": sdNewsFeedRaw,
  "system-design/notifications": sdNotificationsRaw,
  "system-design/unique-id": sdUniqueIdRaw,
  "project/todo-app": projectTodoAppRaw,
  "project/blog-app": projectBlogAppRaw,
  "project/link-shortener": projectLinkShortenerRaw,
};

export function loadLevelData(track: string, levelId: string): Level | null {
  const key = `${track}/${levelId}`;
  const raw = LEVEL_MAP[key];
  if (!raw) return null;
  return parseLevel(raw);
}
