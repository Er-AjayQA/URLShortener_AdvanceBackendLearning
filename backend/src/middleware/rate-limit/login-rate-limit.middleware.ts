import rateLimit from "express-rate-limit";
import RedisStore, { RedisReply } from "rate-limit-redis";
import { redis } from "../../lib/redis.js";
import { Response } from "express";

export const loginRateLimitter = rateLimit({
  windowMs: 5 * 60 * 60 * 1000,
  max: 100,

  standardHeaders: true,
  legacyHeaders: false,

  store: new RedisStore({
    sendCommand: (command: string, ...args: string[]) =>
      redis.call(command, ...args) as Promise<RedisReply>,
    prefix: "login-rate-limit",
  }),

  handler: (_, res: Response) => {
    res.status(429).json({
      success: false,
      message:
        "Login RateLimitter Message: Too many requests. Please try again later",
    });
  },
});
