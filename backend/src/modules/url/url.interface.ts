import { ShortUrl } from "../../generated/prisma/index.js";
import {
  createShortUrlInputType,
  updateShortUrlInptType,
} from "./url.types.js";

export interface IUrlRepository {
  findShortUrlByShortCode(shortCode: string): Promise<ShortUrl | null>;
  findShortUrlByOriginalUrl(originalUrl: string): Promise<ShortUrl | null>;
  findTopHotUrls(limit: number): Promise<ShortUrl[]>;
  createShortUrl(data: createShortUrlInputType): Promise<ShortUrl>;
  updateShortUrl(
    shortCode: string,
    data: updateShortUrlInptType,
  ): Promise<ShortUrl>;
}
