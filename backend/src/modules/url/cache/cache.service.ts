import { measureOperation } from "../../../common/helpers/measureOperation.js";
import { logger } from "../../../config/logger.js";
import { redis } from "../../../lib/redis.js";

export class urlCacheService {
  getShortCodeCacheKey(shortCode: string) {
    return `shortCode:${shortCode}`;
  }

  async getCache(key: string) {
    return await redis.get(key);
  }

  async setCache(key: string, value: string) {
    await redis.set(key, value, "EX", 300);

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
