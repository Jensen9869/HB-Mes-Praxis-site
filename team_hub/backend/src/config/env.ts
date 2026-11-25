import { z } from 'zod';

const booleanFromString = z
  .enum(['true', 'false'])
  .transform((value) => value === 'true');

const envSchema = z.object({
  NODE_ENV: z
    .enum(['development', 'test', 'production'])
    .default('development'),
  PORT: z.coerce.number().int().positive().default(3000),
  API_PREFIX: z.string().default('/api/v1'),
  LOG_LEVEL: z
    .enum(['trace', 'debug', 'info', 'warn', 'error', 'fatal'])
    .default('info'),

  // SQLite database configuration (used when D1 is not configured)
  DATABASE_URL: z.string().optional(),
  DB_NAME: z.string().default('teamhub.db'),
  DB_TEST_NAME: z.string().default('teamhub-tests.db'),
  SQLITE_DB_DIR: z.string().optional(),

  // Cloudflare D1 configuration (overrides SQLite when all three are set)
  CLOUDFLARE_ACCOUNT_ID: z.string().optional(),
  CLOUDFLARE_API_TOKEN: z.string().optional(),
  D1_DATABASE_ID: z.string().optional(),

  ADMIN_API_KEY: z.string().min(8).default('bm-teamhub-dev-admin-key-change-me'),
  ADMIN_EMAIL: z.string().email().default('admin@birthdaymessaging.com'),
  ADMIN_PASSWORD: z
    .string()
    .min(8)
    .default('bm-teamhub-dev-admin-password-change-me'),
  WEBHOOK_SECRET: z
    .string()
    .min(8)
    .default('bm-teamhub-dev-webhook-secret-change-me'),

  CORS_ORIGIN: z.string().default('*'),

  RATE_LIMIT_WINDOW_MS: z.coerce.number().int().positive().default(15 * 60 * 1000),
  RATE_LIMIT_MAX: z.coerce.number().int().positive().default(200),
  RATE_LIMIT_WRITE_MAX: z.coerce.number().int().positive().default(300),

  TRUST_PROXY: z.coerce
    .number()
    .int()
    .min(0)
    .default(process.env.NODE_ENV === 'production' ? 1 : 0),

  STORAGE_PROVIDER: z.enum(['local', 's3', 'gcs', 'azure', 'r2']).default('local'),
  UPLOAD_DIR: z.string().default('uploads'),
  MAX_FILE_SIZE_MB: z.coerce.number().int().positive().default(5),
  PUBLIC_BASE_URL: z.string().optional(),

  S3_BUCKET: z.string().optional(),
  S3_ACCESS_KEY_ID: z.string().optional(),
  S3_SECRET_ACCESS_KEY: z.string().optional(),
  S3_ENDPOINT: z.string().url().optional(),
  S3_REGION: z.string().default('auto'),
  S3_FORCE_PATH_STYLE: booleanFromString.default('true'),

  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.coerce.number().int().positive().default(587),
  SMTP_USER: z.string().optional(),
  SMTP_PASS: z.string().optional(),
  EMAIL_FROM: z.string().email().optional(),
  EMAIL_FROM_NAME: z.string().max(100).default('BM TeamHub'),
  EMAIL_LINK_BASE_URL: z.string().url().default('http://localhost:5173'),

  ALUMNI_JOB_ENABLED: booleanFromString.default('false'),
  ALUMNI_JOB_SCHEDULE: z.string().default('0 3 * * *'),

  OUTBOUND_WEBHOOK_URL: z.string().url().optional(),
  OUTBOUND_WEBHOOK_SIGNING_SECRET: z.string().optional(),
  WEBHOOK_TIMEOUT_MS: z.coerce.number().int().positive().default(10_000),
  WEBHOOK_MAX_RETRIES: z.coerce.number().int().min(0).default(3),
  WEBHOOK_RETRY_BACKOFF_MS: z.coerce.number().int().min(0).default(30_000),
});

export const isEmailConfigured = (env: Env): boolean =>
  Boolean(env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS);

export type Env = z.infer<typeof envSchema>;

let cached: Env | null = null;

const DEV_ADMIN_API_KEY = 'bm-teamhub-dev-admin-key-change-me';
const DEV_ADMIN_PASSWORD = 'bm-teamhub-dev-admin-password-change-me';
const DEV_WEBHOOK_SECRET = 'bm-teamhub-dev-webhook-secret-change-me';

function parseEnv(): Env {
  const result = envSchema.safeParse(process.env);
  if (!result.success) {
    const issues = result.error.issues
      .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
      .join('; ');
    throw new Error(`Invalid environment configuration: ${issues}`);
  }

  const env = result.data;
  if (env.NODE_ENV === 'production') {
    if (env.ADMIN_API_KEY === DEV_ADMIN_API_KEY) {
      throw new Error(
        'In production, ADMIN_API_KEY must be set to a strong, non-default value.',
      );
    }
    if (env.ADMIN_PASSWORD === DEV_ADMIN_PASSWORD) {
      throw new Error(
        'In production, ADMIN_PASSWORD must be set to a strong, non-default value.',
      );
    }
    if (env.WEBHOOK_SECRET === DEV_WEBHOOK_SECRET) {
      throw new Error(
        'In production, WEBHOOK_SECRET must be set to a strong, non-default value.',
      );
    }
  }

  if (
    env.STORAGE_PROVIDER === 's3' &&
    !(env.S3_BUCKET && env.S3_ACCESS_KEY_ID && env.S3_SECRET_ACCESS_KEY && env.S3_ENDPOINT)
  ) {
    throw new Error(
      'STORAGE_PROVIDER=s3 requires S3_BUCKET, S3_ACCESS_KEY_ID, S3_SECRET_ACCESS_KEY and S3_ENDPOINT to be set.',
    );
  }

  return env;
}

export function getEnv(): Env {
  if (!cached) {
    cached = parseEnv();
  }
  return cached;
}

export function isTest(): boolean {
  return getEnv().NODE_ENV === 'test';
}

export function isProduction(): boolean {
  return getEnv().NODE_ENV === 'production';
}
