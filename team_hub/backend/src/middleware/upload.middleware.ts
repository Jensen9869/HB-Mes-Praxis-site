import { randomUUID } from 'node:crypto';
import path from 'node:path';
import multer from 'multer';
import { getStorageConfig } from '../config/storage.config.js';
import { AppError, ErrorCodes } from '../shared/errors/index.js';
import { HttpStatus } from '../shared/constants/http-status.js';

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif',
]);

const ALLOWED_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif', '.avif']);

function mimeToExt(mime: string): string {
  switch (mime) {
    case 'image/jpeg':
      return 'jpg';
    case 'image/png':
      return 'png';
    case 'image/webp':
      return 'webp';
    case 'image/gif':
      return 'gif';
    case 'image/avif':
      return 'avif';
    default:
      return 'bin';
  }
}

/**
 * File upload handling for profile images.
 *
 * Uses memory storage so the file buffer is handed to the storage service
 * (local disk now, object storage bucket later). The upload flow mirrors the
 * production flow: upload -> storage -> URL -> database.
 */
export function createUploadMiddleware() {
  const config = getStorageConfig();

  const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
      fileSize: config.maxFileSizeBytes,
      files: 1,
    },
    fileFilter: (_req, file, cb) => {
      if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
        cb(
          new AppError(
            'Only image files (JPEG, PNG, WebP, GIF, AVIF) are allowed.',
            HttpStatus.UNSUPPORTED_MEDIA_TYPE,
            ErrorCodes.UNSUPPORTED_MEDIA_TYPE,
          ),
        );
        return;
      }
      cb(null, true);
    },
  });

  return {
    single: upload.single('file'),
    /** Builds a unique storage key for an uploaded file. */
    generateStorageKey(originalName: string, mime: string): string {
      const ext = path.extname(originalName).toLowerCase();
      const safeExt = ALLOWED_EXTENSIONS.has(ext)
        ? ext
        : `.${mimeToExt(mime)}`;
      return `${Date.now()}-${randomUUID()}${safeExt}`;
    },
  };
}