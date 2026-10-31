import "dotenv/config";
import { logger } from "./config/logger.js";

import "./workers/analyticsWorker.js";
logger.info("Workers Started");
