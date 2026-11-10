import { performance } from "node:perf_hooks";
import { logger } from "../../config/logger.js";

export async function measureOperation<T>(
  operation: string,
  fn: () => Promise<T>,
  event: string,
): Promise<T> {
  const start = performance.now();

  try {
    const result = await fn();
    const durationMs = performance.now() - start;

    logger.info({
      event,
      operation,
      durationMs: Number(durationMs.toFixed(2)),
    });

    return result;
  } catch (error) {
    const durationMs = performance.now() - start;

    logger.error({
      event,
      operation,
      durationMs: Number(durationMs.toFixed(2)),
      error: error instanceof Error ? error.message : "Unknown Error",
    });

    throw error;
  }
}
