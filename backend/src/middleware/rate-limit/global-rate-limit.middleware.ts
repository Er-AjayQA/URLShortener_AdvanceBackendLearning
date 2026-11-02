import rateLimit from "express-rate-limit";
import { RedisReply, RedisStore } from "rate-limit-redis";
import { redis } from "../../lib/redis.js";
import { Response } from "express";

export const globalRateLimitter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 400,

  standardHeaders: true,
  legacyHeaders: false,

  store: new RedisStore({
    sendCommand: (command: string, ...args: string[]) =>
      redis.call(command, ...args) as Promise<RedisReply>,

    prefix: "global-rate-limit",
  }),

  handler: (_, res: Response) => {
    res.status(429).json({
      success: false,
      message:
        "Global RateLimitter Message: Too many requests. Please try again later",
    });
  },
});
