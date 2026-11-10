import { measureQuery } from "../../common/helpers/measureQuery.js";
import { prisma } from "../../lib/prisma.js";
import { IAnalyticsRepository } from "./analytics.interface.js";
import { CreateAnalyticsType } from "./analytics.types.js";

export class AnalyticsRepository implements IAnalyticsRepository {
  async createAnalytics(data: CreateAnalyticsType) {
    return await measureQuery("clickAnalytics.createAnalytics", () =>
      prisma.clickAnalytics.create({ data }),
    );
  }
}
