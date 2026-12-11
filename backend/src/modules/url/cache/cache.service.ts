import { env } from "../../../config/env.config.js";
import { logger } from "../../../config/logger.js";
import { redis } from "../../../lib/redis.js";
import { caculateCacheTTL } from "./cache.helper.js";

export class UrlCacheService {
  getShortCodeCacheKey(shortCode: string) {
    return `shortCode:${shortCode}`;
  }

  async getCache(key: string) {
    // Fixed TTL
    // return await redis.get(key);

    // Sliding TTL
    const result = await redis
      .multi()
      .get(key)
      .expire(key, Number(env.URL_CACHE_TTL))
      .exec();

    if (!result) {
      return null;
    }

    const [[getError, value]] = result;

    if (getError) {
      throw getError;
    }
    return value as string | null;
  }

  async setCache(key: string, value: string, ttl = Number(env.URL_CACHE_TTL)) {
    const ttlWithJitter = caculateCacheTTL(
      ttl,
      Number(env.CACHE_TTL_JITTER_PERCENT) / 100,
    );

    await redis.set(key, value, "EX", ttlWithJitter);

    logger.debug({
      event: "CACHE_SET",
      key,
    });
  }

  async deleteCacheKey(key: string) {
    await redis.del(key);

    logger.info({
      event: "CACHE_INVALIDATED",
      key,
    });
  }
}
