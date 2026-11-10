import { measureOperation } from "../../../common/helpers/measureOperation.js";
import { logger } from "../../../config/logger.js";
import { redis } from "../../../lib/redis.js";

export class urlCacheService {
  getShortCodeCacheKey(shortCode: string) {
    return `shortCode:${shortCode}`;
  }

  async getCache(key: string) {
    // Fixed TTL
    // return await redis.get(key);

    // Sliding TTL
    const result = await redis.multi().get(key).expire(key, 600).exec();

    if (!result) {
      return null;
    }

    const [[getError, value]] = result;

    if (getError) {
      throw getError;
    }
    return value as string | null;
  }

  async setCache(key: string, value: string, ttl: number) {
    await redis.set(key, value, "EX", ttl);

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
