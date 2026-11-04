import rateLimit, { ipKeyGenerator } from "express-rate-limit";
import { RedisReply, RedisStore } from "rate-limit-redis";
import { redis } from "../../lib/redis.js";
import { Request, Response } from "express";
import { env } from "../../config/env.config.js";
import { logger } from "../../config/logger.js";

export const shortUrlRateLimitter = rateLimit({
  windowMs: Number(env.SHORT_URL_RATE_LIMIT_WINDOW_MS) * 60 * 1000,
  max: Number(env.SHORT_URL_RATE_LIMIT_SIZE),

  standardHeaders: true,
  legacyHeaders: false,

  store: new RedisStore({
    sendCommand: (command: string, ...args: string[]) =>
      redis.call(command, ...args) as Promise<RedisReply>,
    prefix: "rate-limit:create-url",
  }),

  handler: (req: Request, res: Response) => {
    logger.info({
      event: "SHORTURL_RATE_LIMIT_EXCEEDED",
      ip: req.ip,
      path: req.originalUrl,
    });

    res.status(429).json({
      success: false,
      message:
        "ShortURL RateLimitter Message: Too many requests. Please try again later",
    });
  },

  keyGenerator: (req: Request): string => {
    return (req?.user?.userId as string) ?? ipKeyGenerator(req.ip as string);
  },
});
