import { env } from "../../../config/env.config.js";

export function caculateCacheTTL(
  baseTTL: number,
  jitterPercent = Number(env.CACHE_TTL_JITTER_PERCENT) / 100,
): number {
  const maxJitter = Math.floor(baseTTL * jitterPercent);
  const jitter = Math.floor(Math.random() * (maxJitter * 2 + 1)) - maxJitter;
  return Math.max(1, baseTTL + jitter);
}
