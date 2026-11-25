import type { CorsOptions } from 'cors';
import { getEnv } from './env.js';

/**
 * CORS policy. `*` allows any origin (suitable when the API and frontend are
 * served from different domains). A comma-separated list restricts allowed
 * origins for production deployments.
 */
export function getCorsOptions(): CorsOptions {
  const env = getEnv();
  const origins = env.CORS_ORIGIN.split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  return {
    origin: env.CORS_ORIGIN === '*' ? true : origins,
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'x-api-key', 'x-webhook-signature'],
    exposedHeaders: ['x-request-id'],
    credentials: false,
    maxAge: 86400,
  };
}