import { performance } from "perf_hooks";
import { ShortUrl } from "../../generated/prisma/index.js";
import { prisma } from "../../lib/prisma.js";
import { IUrlRepository } from "./url.interface.js";
import {
  createShortUrlInputType,
  updateShortUrlInptType,
} from "./url.types.js";
import { logger } from "../../config/logger.js";
import { measureQuery } from "../../common/helpers/measureQuery.js";

export class UrlRepository implements IUrlRepository {
  async findShortUrlByShortCode(shortCode: string) {
    return await measureQuery("ShortUrl.findShortUrlByShortCode", () =>
      prisma.shortUrl.findUnique({ where: { shortCode } }),
    );
  }

  async findShortUrlByOriginalUrl(originalUrl: string) {
    return await measureQuery("shortUrl.findShortUrlByOriginalUrl", () =>
      prisma.shortUrl.findFirst({ where: { originalUrl } }),
    );
  }

  async findTopHotUrls(limit: number) {
    return await measureQuery("ShortUrl.getTopUrls", () =>
      prisma.shortUrl.findMany({
        orderBy: { clickCount: "desc" },
        take: limit,
      }),
    );
  }

  async createShortUrl(data: createShortUrlInputType) {
    return await measureQuery("shortUrl.createShortUrl", () =>
      prisma.shortUrl.create({ data }),
    );
  }

  async updateShortUrl(shortCode: string, data: updateShortUrlInptType) {
    return await measureQuery("shortUrl.updateShortUrl", () =>
      prisma.shortUrl.update({
        where: { shortCode },
        data: {
          originalUrl: data.updatedOriginalUrl,
        },
      }),
    );
  }
}
