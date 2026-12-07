export type CreateAnalyticsType = {
  shortUrlId: string;
  ipAddress?: string;
  userAgent?: string;
  referrer?: string;
  country?: string;
};

export type RecordClickInputType = {
  shortUrlId: string;
  ipAddress?: string;
  userAgent?: string;
  referrer?: string;
  country?: string;
};

export type RequestMetaDataType = {
  ipAddress: string;
  userAgent: string;
  referer: string;
};
