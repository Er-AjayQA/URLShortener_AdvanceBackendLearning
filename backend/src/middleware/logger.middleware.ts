import { NextFunction, Request, Response } from "express";
import { logger } from "../config/logger.js";

export const requestLogger = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const start = process.hrtime.bigint();

  res.on("finish", () => {
    const durationMs = Number(process.hrtime.bigint() - start) / 1000000;

    logger.info({
      event: "HTTP_REQUEST",
      method: req.method,
      path: req.originalUrl,
      statusCode: res.statusCode,
      ip: req.ip,
      durationMs: Number(durationMs.toFixed(2)),
    });
  });

  next();
};
