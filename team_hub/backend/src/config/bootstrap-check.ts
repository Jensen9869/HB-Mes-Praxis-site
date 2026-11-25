import type { Env } from './env.js';

const DEV_ADMIN_API_KEY = 'bm-teamhub-dev-admin-key-change-me';
const DEV_ADMIN_PASSWORD = 'bm-teamhub-dev-admin-password-change-me';
const DEV_WEBHOOK_SECRET = 'bm-teamhub-dev-webhook-secret-change-me';

/**
 * Returns actionable startup warnings for weak / default bootstrap secrets.
 *
 * Production refuses to boot with these defaults (see env.ts), but in any
 * other environment operators should still be alerted so they rotate the
 * secrets before going live.
 */
export function getBootstrapWarnings(env: Env): string[] {
  const warnings: string[] = [];
  if (env.ADMIN_API_KEY === DEV_ADMIN_API_KEY) {
    warnings.push(
      'ADMIN_API_KEY is still the development default. Rotate it before exposing this service.',
    );
  }
  if (env.ADMIN_PASSWORD === DEV_ADMIN_PASSWORD) {
    warnings.push(
      'ADMIN_PASSWORD is still the development default. Rotate it before exposing this service.',
    );
  }
  if (env.WEBHOOK_SECRET === DEV_WEBHOOK_SECRET) {
    warnings.push(
      'WEBHOOK_SECRET is still the development default. Rotate it before relying on webhook signatures.',
    );
  }
  return warnings;
}