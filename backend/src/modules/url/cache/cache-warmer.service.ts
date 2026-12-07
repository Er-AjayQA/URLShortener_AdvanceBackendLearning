import { AppError } from "../../../common/helpers/AppError.js";
import { env } from "../../../config/env.config.js";
import { logger } from "../../../config/logger.js";
import { redis } from "../../../lib/redis.js";
import { IUrlRepository } from "../url.interface.js";
import { UrlCacheService } from "./cache.service.js";

export class CacheWarmerService {
  constructor(
    private readonly urlRepository: IUrlRepository,
    private urlCacheService: UrlCacheService,
  ) {}

  async warmHotUrls(limit: number): Promise<void> {
    logger.info({ event: "CACHE_WARMER_STARTED", limit });

    const hotUrls = await this.urlRepository.findTopHotUrls(limit);

    if (hotUrls.length === 0) {
      logger.info({ event: "CACHE_WARMING_COMPLETED", warmedKeys: 0 });
      return;
    }

    const TTL = Number(env.HOT_URL_CACHE_TTL) * 60 * 60;

    // Work for smaller number keys and local/small projects

    // await Promise.all(
    //   hotUrls.map((url) =>
    //     this.urlCacheService.setCache(
    //       this.urlCacheService.getShortCodeCacheKey(url.shortCode),
    //       JSON.stringify({
    //         shortUrlId: url.id,
    //         originalUrl: url.originalUrl,
    //       }),
    //       TTL,
    //     ),
    //   ),
    // );

    // For production grade project create redis pipeline

    const pipeline = redis.pipeline();

    for (const url of hotUrls) {
      pipeline.set(
        this.urlCacheService.getShortCodeCacheKey(url.shortCode),
        JSON.stringify({
          shortUrlId: url.id,
          originalUrl: url.originalUrl,
        }),
        "EX",
        TTL,
      );
    }

    const results = await pipeline.exec();

    if (!results) {
      throw new AppError("Redis pipeline execution failed", 500);
    }

    logger.info({
      event: "CACHE_WARMING_COMPLETED",
      warmedKeys: hotUrls.length,
      ttlSeconds: TTL,
    });
  }
}
