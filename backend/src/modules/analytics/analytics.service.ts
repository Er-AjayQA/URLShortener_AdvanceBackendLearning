import { Request } from "express";
import { IAnalyticsRepository } from "./analytics.interface.js";
import { CreateAnalyticsType, RequestMetaDataType } from "./analytics.types.js";

export class AnalyticsService {
  constructor(private analyticsRepo: IAnalyticsRepository) {}

  async recordClick(data: CreateAnalyticsType) {
    await this.analyticsRepo.createAnalytics({
      shortUrlId: data.shortUrlId,
      ipAddress: data?.ipAddress,
      userAgent: data?.userAgent,
      referrer: data?.referrer,
    });
  }
}
