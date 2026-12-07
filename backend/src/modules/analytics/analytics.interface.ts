import { ClickAnalytics } from "../../generated/prisma/index.js";
import {
  CreateAnalyticsType,
  RecordClickInputType,
} from "./analytics.types.js";

export interface IAnalyticsRepository {
  createAnalytics(data: CreateAnalyticsType): Promise<ClickAnalytics>;
  recordClick(data: RecordClickInputType): Promise<void>;
}
