import { UrlRepository } from "../url.repository.js";
import { CacheWarmerService } from "./cache-warmer.service.js";
import { UrlCacheService } from "./cache.service.js";

const urlRepository = new UrlRepository();
const urlCacheService = new UrlCacheService();

const cacheWarmerService = new CacheWarmerService(
  urlRepository,
  urlCacheService,
);

export { cacheWarmerService };
