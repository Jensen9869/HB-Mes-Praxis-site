import { getEnv } from './env.js';

export type StorageProviderType = 'local' | 's3' | 'gcs' | 'azure' | 'r2';

export interface StorageConfig {
  provider: StorageProviderType;
  uploadDir: string;
  maxFileSizeBytes: number;
  publicBaseUrl: string;
  /** S3-compatible object storage settings; present when provider is 's3'. */
  s3?: {
    bucket: string;
    accessKeyId: string;
    secretAccessKey: string;
    endpoint: string;
    region: string;
    forcePathStyle: boolean;
  };
}

/**
 * Storage provider configuration. The provider is abstracted behind the
 * media module's storage service so switching to object storage (S3/GCS/
 * Azure) later requires only configuration - no application logic changes.
 */
export function getStorageConfig(): StorageConfig {
  const env = getEnv();
  const s3 =
    env.STORAGE_PROVIDER === 's3'
      ? {
          bucket: env.S3_BUCKET as string,
          accessKeyId: env.S3_ACCESS_KEY_ID as string,
          secretAccessKey: env.S3_SECRET_ACCESS_KEY as string,
          endpoint: env.S3_ENDPOINT as string,
          region: env.S3_REGION,
          forcePathStyle: env.S3_FORCE_PATH_STYLE,
        }
      : undefined;
  return {
    provider: env.STORAGE_PROVIDER,
    uploadDir: env.UPLOAD_DIR,
    maxFileSizeBytes: env.MAX_FILE_SIZE_MB * 1024 * 1024,
    publicBaseUrl: env.PUBLIC_BASE_URL?.replace(/\/$/, '') ?? '',
    s3,
  };
}