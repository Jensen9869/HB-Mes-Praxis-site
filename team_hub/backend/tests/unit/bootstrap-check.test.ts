import { describe, expect, it } from 'vitest';
import { getBootstrapWarnings } from '../../src/config/bootstrap-check.js';
import type { Env } from '../../src/config/env.js';

const DEV_ENV = {
  NODE_ENV: 'development',
  ADMIN_API_KEY: 'bm-teamhub-dev-admin-key-change-me',
  ADMIN_PASSWORD: 'bm-teamhub-dev-admin-password-change-me',
  WEBHOOK_SECRET: 'bm-teamhub-dev-webhook-secret-change-me',
} as unknown as Env;

describe('bootstrap secret warnings', () => {
  it('flags every development default', () => {
    const warnings = getBootstrapWarnings(DEV_ENV);
    expect(warnings.length).toBe(3);
    expect(warnings.join(' ')).toContain('ADMIN_API_KEY');
    expect(warnings.join(' ')).toContain('ADMIN_PASSWORD');
    expect(warnings.join(' ')).toContain('WEBHOOK_SECRET');
  });

  it('returns no warnings when strong secrets are configured', () => {
    const env = {
      ...DEV_ENV,
      ADMIN_API_KEY: 'x'.repeat(40),
      ADMIN_PASSWORD: 'a-strong-production-password-99!',
      WEBHOOK_SECRET: 'y'.repeat(40),
    } as unknown as Env;
    expect(getBootstrapWarnings(env)).toEqual([]);
  });

  it('warns when only some secrets are rotated', () => {
    const env = {
      ...DEV_ENV,
      ADMIN_API_KEY: 'x'.repeat(40),
    } as unknown as Env;
    const warnings = getBootstrapWarnings(env);
    expect(warnings.length).toBe(2);
    expect(warnings.join(' ')).not.toContain('ADMIN_API_KEY');
  });
});