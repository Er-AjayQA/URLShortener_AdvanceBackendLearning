import { AppError } from "../../common/helpers/AppError.js";
import { env } from "../../config/env.config.js";
import { logger } from "../../config/logger.js";
import { bloomService } from "../bloom/bloom.container.js";
import { UrlCacheService } from "./cache/cache.service.js";
import { createShortCode, parsedUrl } from "./url.helper.js";
import { IUrlRepository } from "./url.interface.js";
import { CreateShortUrlDTO, UpdateShortUrlDTO } from "./url.schema.js";

export class UrlService {
  constructor(
    private urlRepo: IUrlRepository,
    private cacheService: UrlCacheService,
  ) {}

  async createShortUrl(data: CreateShortUrlDTO, userId: string) {
    let shortCode;
    const parsedOriginalUrl = parsedUrl(data.originalUrl);

    const existingShortUrl =
      await this.urlRepo.findShortUrlByOriginalUrl(parsedOriginalUrl);

    if (existingShortUrl) {
      throw new AppError("Short URL is already created for this URL.", 409);
    }

    const MAX_RETRIES = 5;

    for (let i = 1; i <= MAX_RETRIES; i++) {
      shortCode = createShortCode();

      const isAlreadyExist =
        await this.urlRepo.findShortUrlByShortCode(shortCode);

      if (isAlreadyExist) {
        continue;
      }

      const shortUrl = await this.urlRepo.createShortUrl({
        userId,
        originalUrl: parsedOriginalUrl,
        shortCode,
      });

      try {
        await bloomService.add(shortCode);

        logger.info({
          event: "BLOOM_FILTER_UPDATED",
          shortCode,
        });
      } catch (error) {
        logger.warn({
          event: "BLOOM_FILTER_UPDATE_FAILED",
          shortCode,
          error: error instanceof Error ? error.message : "Unknown error",
        });
      }

      // const key = this.cacheService.getShortCodeCacheKey(shortUrl.shortCode);
      return shortUrl;
    }

    throw new AppError("Failed to generate short code", 409);
  }

  async getOriginalUrlFromShortCode(shortCode: string) {
    // Check if shortCode exist
    const mightExist = await bloomService.maybeExist(shortCode);

    if (!mightExist) {
      logger.info({ event: "BLOOM_FILTER_NEGATIVE", shortCode });
      throw new AppError("Short URL not found", 404);
    }

    logger.info({ event: "BLOOM_FILTER_POSITIVE", shortCode });
    const key = this.cacheService.getShortCodeCacheKey(shortCode);
    let shortUrl;

    shortUrl = await this.cacheService.getCache(key);

    if (shortUrl) {
      logger.info({ event: "CACHE HIT", shortCode });
      return JSON.parse(shortUrl);
    }

    logger.info({ event: "CACHE MISS", shortCode });

    shortUrl = await this.urlRepo.findShortUrlByShortCode(shortCode);

    if (!shortUrl) {
      logger.warn({
        event: "BLOOM_FILTER_POSITIVE",
        shortCode,
      });
      throw new AppError("Original url not found", 404);
    }

    await this.cacheService.setCache(
      key,
      JSON.stringify({
        shortUrlId: shortUrl.id,
        originalUrl: shortUrl.originalUrl,
      }),
    );
    return { shortUrlId: shortUrl.id, originalUrl: shortUrl.originalUrl };
  }

  async updateShortUrl(
    userId: string,
    shortCode: string,
    data: UpdateShortUrlDTO,
  ) {
    const existingUrl = await this.urlRepo.findShortUrlByShortCode(shortCode);

    if (!existingUrl) {
      throw new AppError("Short url not found", 404);
    }

    if (existingUrl?.userId !== userId) {
      throw new AppError("Unauthorized to perform this action", 401);
    }

    const parsedOriginalUrl = parsedUrl(data.updatedOriginalUrl);

    const updatedUrl = await this.urlRepo.updateShortUrl(shortCode, {
      updatedOriginalUrl: parsedOriginalUrl,
    });

    const key = this.cacheService.getShortCodeCacheKey(shortCode);
    await this.cacheService.deleteCacheKey(key);
    await this.cacheService.setCache(
      key,
      JSON.stringify({
        shortUrlId: updatedUrl.id,
        originalUrl: updatedUrl.originalUrl,
      }),
    );
    return updatedUrl;
  }
}
