import { measureQuery } from "../../common/helpers/measureQuery.js";
import { prisma } from "../../lib/prisma.js";
import { IAnalyticsRepository } from "./analytics.interface.js";
import {
  CreateAnalyticsType,
  RecordClickInputType,
} from "./analytics.types.js";

export class AnalyticsRepository implements IAnalyticsRepository {
  async createAnalytics(data: CreateAnalyticsType) {
    return await measureQuery("clickAnalytics.createAnalytics", () =>
      prisma.clickAnalytics.create({ data }),
    );
  }

  async recordClick(data: RecordClickInputType) {
    await measureQuery("clickAnalytics.createAnalytics", async () => {
      await prisma.$transaction([
        prisma.clickAnalytics.create({ data }),
        prisma.shortUrl.update({
          where: { id: data.shortUrlId },
          data: { clickCount: { increment: 1 } },
        }),
      ]);
    });
  }
}
