import { NextFunction, Request, Response } from "express";
import { env } from "../../config/env.config.js";
import { redis } from "../../lib/redis.js";
import crypto from "crypto";

const WINDOW_IN_SECONDS = Number(env.LOGIN_RATE_LIMIT_WINDOW_MS) * 60;
const MAX_REQUESTS = Number(env.LOGIN_RATE_LIMIT_SIZE);

export const loginSlidingWindowRateLimitter = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const identifier = req.ip;
    const key = `login-sliding-rate-limit:${identifier}`;
    const now = Date.now();
    const windowSart = now - WINDOW_IN_SECONDS * 1000;

    // Remove requests outside the sliding window
    await redis.zremrangebyscore(key, 0, windowSart);

    // Count requests inside the window
    const requestCount = await redis.zcard(key);

    if (requestCount >= MAX_REQUESTS) {
      return res.status(429).json({
        success: false,
        message: "Too many login attempts. Please try again later",
      });
    }

    // Store current request
    const member = `${now}-${crypto.randomUUID()}`;
    await redis.zadd(key, now, member);

    // Expire key automatically
    await redis.expire(key, WINDOW_IN_SECONDS);
    next();
  } catch (error) {
    next(error);
  }
};
