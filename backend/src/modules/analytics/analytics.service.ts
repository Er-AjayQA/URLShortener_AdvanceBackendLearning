import { IAnalyticsRepository } from "./analytics.interface.js";
import { CreateAnalyticsType, RequestMetaDataType } from "./analytics.types.js";

export class AnalyticsService {
  constructor(private analyticsRepo: IAnalyticsRepository) {}

  async recordClick(data: CreateAnalyticsType) {
    await this.analyticsRepo.recordClick(data);
  }
}
