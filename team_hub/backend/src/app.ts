import path from 'node:path';
import express, { type Express } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import { pinoHttp } from 'pino-http';
import type { DbClient } from './database/client.js';
import { ensureBootstrapAdmin } from './database/bootstrap-admin.js';
import { getCorsOptions } from './config/cors.config.js';
import { getEnv, isTest } from './config/env.js';
import { getStorageConfig } from './config/storage.config.js';
import { getLogger } from './shared/utils/logger.js';
import { createApiRoutes } from './routes/index.js';
import { createReadRateLimiter } from './middleware/rate-limit.middleware.js';
import { notFoundHandler } from './middleware/not-found.middleware.js';
import { errorHandler } from './middleware/error.middleware.js';
import type { RawBodyRequest } from './middleware/webhook.middleware.js';

export interface AppOptions {
  /** Skip body-parser middleware (used in Workers where body is pre-parsed). */
  skipBodyParser?: boolean;
  /** Skip local static file serving (no filesystem in Workers). */
  skipLocalStatic?: boolean;
 skipBootstrapAdmin?: boolean;
mediaBucket?: R2Bucket;
}

/**
 * Assembles the Express application around a database client.
 * The app is created with an injected client so tests can point it at the
 * test database (bm_teamhub_tests) without any code changes.
 */
export function createApp(db: DbClient, options?: AppOptions): Express {
  const app = express();
  app.disable('x-powered-by');

  // Ensure the environment-configured primary administrator exists so the
  // historical single-admin login keeps working (never fails startup).
 if (!options?.skipBootstrapAdmin) {
  void ensureBootstrapAdmin(db);
}

  // Respect the client IP behind a reverse proxy (rate limiting, logging).
  app.set('trust proxy', getEnv().TRUST_PROXY);

  // Security headers
  app.use(helmet());

  // CORS
  app.use(cors(getCorsOptions()));

  // JSON body parsing with raw body capture (required for webhook HMAC).
  // Skipped in Workers mode: the bridge pre-parses bodies to avoid
  // iconv-lite/stream dependency issues in the esbuild bundle.
  if (!options?.skipBodyParser) {
    app.use(
      express.json({
        limit: '1mb',
        verify: (req, _res, buf) => {
          (req as unknown as RawBodyRequest).rawBody = buf;
        },
      }),
    );
    app.use(express.urlencoded({ extended: true, limit: '1mb' }));
  }

  // Request logging (skipped under test and Workers to keep output clean).
  // Workers don't support sonic-boom (pino's file writer) which needs node:fs.
  if (!isTest() && !options?.skipBodyParser) {
    app.use(
      pinoHttp({
        logger: getLogger(),
        customLogLevel: (_req, res, err) => {
          if (err || res.statusCode >= 500) return 'error';
          if (res.statusCode >= 400) return 'warn';
          return 'info';
        },
        autoLogging: {
          ignore: (req) => req.url?.includes('/health') ?? false,
        },
      }),
    );
  }

  // Served profile images (local storage provider). Skipped in Workers.
  if (!options?.skipLocalStatic) {
    const storageConfig = getStorageConfig();
    if (storageConfig.provider === 'local') {
    const uploadDir = path.resolve(process.cwd(), storageConfig.uploadDir);
    app.use(
      '/uploads',
      // Uploaded imagery is embedded cross-origin (public directory, team
      // pages, and the admin portal all live on different ports/origins than
      // the API). Helmet's default `Cross-Origin-Resource-Policy: same-origin`
      // would block <img> loads from those pages, so relax it for uploads only.
      (_req, res, next) => {
        res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
        next();
      },
      express.static(uploadDir, {
        maxAge: '1d',
        immutable: true,
      }),
    );
    }
  }

  // Versioned API routes.
  const apiPrefix = getEnv().API_PREFIX;

  // Rate limit public read requests. Health is excluded so load balancers
  // can poll it freely; write routes apply their own stricter limiter.
  const readLimiter = createReadRateLimiter();
  app.use(apiPrefix, (req, res, next) => {
    if (req.method !== 'GET' || req.path.startsWith('/health')) {
      next();
      return;
    }
    readLimiter(req, res, next);
  });

  app.use(apiPrefix, createApiRoutes(db, options?.mediaBucket));

  // 404 + centralized error handling.
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}