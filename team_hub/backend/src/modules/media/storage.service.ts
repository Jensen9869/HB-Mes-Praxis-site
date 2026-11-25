import { randomUUID } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {
  DeleteObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { AppError, ErrorCodes } from '../../shared/errors/index.js';
import { getLogger } from '../../shared/utils/logger.js';
import { getStorageConfig, type StorageConfig } from '../../config/storage.config.js';

export interface StoredFile {
  key: string;
  url: string;
}

export interface StorageFileInput {
  buffer: Buffer;
  originalName: string;
  mimeType: string;
}

export interface StorageService {
  /** Persists an uploaded file and returns its storage key + public URL. */
  save(file: StorageFileInput): Promise<StoredFile>;
  /** Removes a stored file by key. Safe to call for missing files. */
  delete(key: string): Promise<void>;
}

const logger = getLogger();

const EXT_BY_MIME: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
  'image/avif': '.avif',
};

function buildStorageKey(file: StorageFileInput): string {
  const ext = EXT_BY_MIME[file.mimeType.toLowerCase()] ?? '.img';
  return `${Date.now()}-${randomUUID()}${ext}`;
}

function createLocalStorageService(config: StorageConfig): StorageService {
  const uploadDir = path.resolve(process.cwd(), config.uploadDir);
  try { fs.mkdirSync(uploadDir, { recursive: true }); } catch { /* Workers have no filesystem */ }

  return {
    async save(file) {
      const key = buildStorageKey(file);
      // const ext = path.extname(file.originalName).toLowerCase();
      // const safeExt = ext.match(/\.(jpe?g|png|webp|gif|avif)$/i) ? ext : '.img';
      // const key = `${Date.now()}-${randomUUID()}${safeExt}`;
      const destination = path.join(uploadDir, key);
      fs.writeFileSync(destination, file.buffer);
      logger.debug({ key, size: file.buffer.length }, 'Stored file locally');
      return { key, url: `/uploads/${key}` };
    },
    async delete(key) {
      const safeKey = path.basename(key);
      const destination = path.join(uploadDir, safeKey);
      if (fs.existsSync(destination)) {
        fs.unlinkSync(destination);
      }
    },
  };
}

function createS3StorageService(config: StorageConfig): StorageService {
  const s3 = config.s3;
  if (!s3) {
    throw new AppError(
      'S3 storage selected but credentials are missing.',
      500,
      ErrorCodes.STORAGE_ERROR,
    );
  }
  const client = new S3Client({
    region: s3.region,
    endpoint: s3.endpoint,
    forcePathStyle: s3.forcePathStyle,
    credentials: {
      accessKeyId: s3.accessKeyId,
      secretAccessKey: s3.secretAccessKey,
    },
  });

  return {
    async save(file) {
      const key = buildStorageKey(file);
      // const ext = path.extname(file.originalName).toLowerCase();
      // const safeExt = ext.match(/\.(jpe?g|png|webp|gif|avif)$/i) ? ext : '.img';
      // const key = `${Date.now()}-${randomUUID()}${safeExt}`;
      try {
        await client.send(
          new PutObjectCommand({
            Bucket: s3.bucket,
            Key: key,
            Body: file.buffer,
            ContentType: file.mimeType,
            CacheControl: 'public, max-age=31536000, immutable',
          }),
        );
      } catch (error) {
        logger.error({ err: error, key }, 'Failed to store file in S3-compatible storage');
        throw new AppError(
          'File storage failed.',
          500,
          ErrorCodes.STORAGE_ERROR,
        );
      }
      const url = config.publicBaseUrl
        ? `${config.publicBaseUrl}/${key}`
        : `${s3.endpoint}/${s3.bucket}/${key}`;
      logger.debug({ key, size: file.buffer.length }, 'Stored file in S3-compatible storage');
      return { key, url };
    },
    async delete(key) {
      try {
        await client.send(
          new DeleteObjectCommand({ Bucket: s3.bucket, Key: key }),
        );
      } catch (error) {
        logger.warn({ err: error, key }, 'Failed to delete file from S3-compatible storage');
      }
    },
  };
}

function createUnavailableStorageService(provider: string): StorageService {
  return {
    async save() {
      throw new AppError(
        `Storage provider "${provider}" is not configured. Set STORAGE_PROVIDER and provider credentials, or use "local".`,
        500,
        ErrorCodes.STORAGE_ERROR,
      );
    },
    async delete() {
      // Nothing stored; nothing to delete.
    },
  };
}

/**
 * Storage provider factory. The provider is selected from the environment
 * (STORAGE_PROVIDER). Local disk is the default; object storage providers
 * (S3/GCS/Azure) plug in here when their credentials are available.
 */

export function createR2StorageService(
  bucket: R2Bucket,
): StorageService {
  return {
    async save(file) {
      const key = buildStorageKey(file);
      // const ext = path.extname(file.originalName).toLowerCase();
      // const safeExt = /\.(jpe?g|png|webp|gif|avif)$/i.test(ext)
      //   ? ext
      //   : '.img';

      // const key = `${Date.now()}-${randomUUID()}${safeExt}`;

      try {
        await bucket.put(key, file.buffer, {
          httpMetadata: {
            contentType: file.mimeType,
          },
        });
      } catch (error) {
        logger.error({ err: error, key }, 'Failed to store file in R2');
        throw new AppError(
          'File storage failed.',
          500,
          ErrorCodes.STORAGE_ERROR,
        );
      }

      return {
        key,
        url: `/api/v1/media/files/${key}`,
      };
    },

    async delete(key) {
      await bucket.delete(key);
    },
  };
}




export function createStorageService(
  bucket?: R2Bucket,
): StorageService {
  const config = getStorageConfig();

  if (config.provider === 'r2') {
    if (!bucket) {
      throw new AppError(
        'R2 storage selected but MEDIA_BUCKET is not available.',
        500,
        ErrorCodes.STORAGE_ERROR,
      );
    }

    return createR2StorageService(bucket);
  }

  switch (config.provider) {
    case 'local':
      return createLocalStorageService(config);
    case 's3':
      return createS3StorageService(config);
    case 'gcs':
    case 'azure':
      return createUnavailableStorageService(config.provider);
    default:
      return createLocalStorageService(config);
  }
}