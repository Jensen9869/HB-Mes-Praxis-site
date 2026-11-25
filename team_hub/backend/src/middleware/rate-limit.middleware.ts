import { rateLimit, type Options } from 'express-rate-limit';
import { getEnv, isTest } from '../config/env.js';
import { ErrorCodes } from '../shared/errors/index.js';
import { HttpStatus } from '../shared/constants/http-status.js';

/**
 * Rate limiter applied to API endpoints. Skipped in test mode so the test
 * suite does not trip the limits. The window/max come from the environment.
 */
export function createRateLimiter(
  overrides: Partial<Options> = {},
) {
  const env = getEnv();
  const limiter = rateLimit({
    windowMs: env.RATE_LIMIT_WINDOW_MS,
    limit: env.RATE_LIMIT_MAX,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    skip: () => isTest(),
    handler: (_req, res) => {
      res.status(HttpStatus.TOO_MANY_REQUESTS).json({
        success: false,
        error: {
          code: ErrorCodes.RATE_LIMITED,
          message: 'Too many requests, please try again later.',
        },
      });
    },
    ...overrides,
  });
  return limiter;
}

/** Limiter for write endpoints (admin mutations + webhook ingestion). */
export function createWriteRateLimiter() {
  const env = getEnv();
  return createRateLimiter({ limit: env.RATE_LIMIT_WRITE_MAX });
}

/** Generous limiter applied to public read endpoints (GET). */
export function createReadRateLimiter() {
  return createRateLimiter();
}