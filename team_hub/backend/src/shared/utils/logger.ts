import { pino, type Logger } from 'pino';
import { getEnv } from '../../config/env.js';

let loggerInstance: Logger | null = null;

/**
 * Application logger (pino). Structured JSON output suitable for
 * production log aggregation. Safe to call from any layer.
 */
export function getLogger(): Logger {
  if (!loggerInstance) {
    loggerInstance = pino({
      level: getEnv().LOG_LEVEL,
      base: {
        service: 'bm-teamhub-api',
      },
      timestamp: pino.stdTimeFunctions.isoTime,
    });
  }
  return loggerInstance;
}

export const logger = getLogger();