import { Worker } from "bullmq";
import { logger } from "../config/logger.js";
import { deadLetterQueue } from "../queues/deadLetterQueue.js";
import { redisConnection } from "../lib/redis.js";
import { analyticsService } from "../modules/analytics/analytics.container.js";

new Worker(
  "analyticsQueue",
  async (job) => {
    try {
      if (job.name === "record-analytics") {
        logger.info({
          event: "ANALYTICS_JOB_STARTED",
          jobId: job.id,
          jobName: job.name,
          shortUrlId: job.data.shortUrlId,
        });

        const data = job.data;

        await analyticsService.recordClick({
          shortUrlId: data?.shortUrlId,
          ipAddress: data?.ipAddress,
          userAgent: data?.userAgent,
          referrer: data?.referer,
        });

        logger.info({
          event: "ANALYTICS_JOB_COMPLETED",
          jobId: job.id,
          jobName: job.name,
          shortUrlId: job.data.shortUrlId,
        });
      }
    } catch (error) {
      logger.error({ message: `Job ${job.id} has been failed` });

      await deadLetterQueue.add("failed-analytics", {
        jobName: job.name,
        jobData: job.data,
        error: error instanceof Error ? error.message : "Unknown error",
      });

      throw error;
    }
  },
  {
    connection: redisConnection,
    concurrency: 5,
    limiter: {
      max: 10,
      duration: 1000,
    },
  },
);
