import { IAnalyticsRepository } from "./analytics.interface.js";
import { CreateAnalyticsType, RequestMetaDataType } from "./analytics.types.js";

export class AnalyticsService {
  constructor(private analyticsRepo: IAnalyticsRepository) {}

  async recordClick(data: CreateAnalyticsType) {
    await this.analyticsRepo.recordClick(data);
  }

  // Create get ShortUrl created by a user and get its analytics data (Clicked in the last 30 days)
}
