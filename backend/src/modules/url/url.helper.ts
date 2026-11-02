import { customAlphabet } from "nanoid";
import { env } from "../../config/env.config.js";
import { AppError } from "../../common/helpers/AppError.js";

const urlShortCodeLength = env.URL_SHORTCODE_LENGTH || 8;
const ALLOWED_PROTOCOLS = ["http:", "https:"];

const createId = customAlphabet(
  "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789",
  urlShortCodeLength,
);

export const createShortCode = (): string => {
  return createId();
};

export const parsedUrl = (originalUrl: string): string => {
  let parsed: URL;
  try {
    parsed = new URL(originalUrl);
  } catch {
    throw new AppError("Invalid URL", 400);
  }

  if (!ALLOWED_PROTOCOLS.includes(parsed.protocol)) {
    throw new AppError("Only HTTP and HTTPS URLs are allowed", 400);
  }

  return parsed.toString();
};
