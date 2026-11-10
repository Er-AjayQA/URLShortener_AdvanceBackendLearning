import { performance } from "node:perf_hooks";
import { logger } from "../../config/logger.js";

export const measureQuery = async <T>(
  operation: string,
  query: () => Promise<T>,
): Promise<T> => {
  const start = performance.now();

  try {
    const result = await query();
    const durationMs = performance.now() - start;

    logger.info({
      event: "DB_QUERY",
      operation,
      durationMs: Number(durationMs.toFixed(2)),
    });

    return result;
  } catch (error) {
    const durationMs = performance.now() - start;

    logger.error({
      event: "DB_QUERY_ERROR",
      operation,
      durationMs: Number(durationMs.toFixed(2)),
    });
  }
};
