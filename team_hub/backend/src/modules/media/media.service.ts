import type { Request } from 'express';
import { AppError, ErrorCodes } from '../../shared/errors/index.js';
import {
  buildPaginationMeta,
  getPagination,
} from '../../shared/utils/pagination.js';
import { getLogger } from '../../shared/utils/logger.js';
import type { AuditLogger } from '../../shared/utils/audit.js';
import type { MediaRepository } from './media.repository.js';
import type { StorageService, StorageFileInput } from './storage.service.js';
import type { MediaRecord } from './media.types.js';

const logger = getLogger();

export function createMediaService(
  repo: MediaRepository,
  storage: StorageService,
  audit: AuditLogger,
) {
  async function upload(
    file: Express.Multer.File | undefined,
    altText: string | null,
    actor: string,
    baseUrl: string,
  ): Promise<MediaRecord> {
    if (!file) {
      throw new AppError(
        'No file uploaded. Send an image as multipart field "file".',
        400,
        ErrorCodes.BAD_REQUEST,
      );
    }

    const input: StorageFileInput = {
      buffer: file.buffer,
      originalName: file.originalname,
      mimeType: file.mimetype,
    };
    const stored = await storage.save(input);
    const url = stored.url.startsWith('/') ? `${baseUrl}${stored.url}` : stored.url;

    const record = await repo.create({
      fileName: file.originalname,
      mimeType: file.mimetype,
      size: file.size,
      storageKey: stored.key,
      url,
      altText,
    });

    await audit.log({
      actorId: actor,
      action: 'media.uploaded',
      entityType: 'media',
      entityId: record.id,
      metadata: { storageKey: stored.key, url },
    });

    return record;
  }

  async function list(query: Record<string, unknown>) {
    const pagination = getPagination(query);
    const [rows, total] = await Promise.all([
      repo.findAll(pagination),
      repo.countAll(),
    ]);
    const data = rows.map((row): MediaRecord => ({
      id: row.id,
      filename: row.fileName,
      mimeType: row.mimeType,
      size: row.size,
      storageKey: row.storageKey,
      url: row.url,
      altText: row.altText,
      createdAt: row.createdAt,
    }));
    return { data, meta: buildPaginationMeta(total, pagination) };
  }

  async function getById(id: number): Promise<MediaRecord> {
    const row = await repo.findById(id);
    if (!row) {
      throw new AppError('Media not found.', 404, ErrorCodes.NOT_FOUND);
    }
    return {
      id: row.id,
      filename: row.fileName,
      mimeType: row.mimeType,
      size: row.size,
      storageKey: row.storageKey,
      url: row.url,
      altText: row.altText,
      createdAt: row.createdAt,
    };
  }

  async function remove(id: number, actor: string): Promise<void> {
    const row = await repo.findById(id);
    if (!row) {
      throw new AppError('Media not found.', 404, ErrorCodes.NOT_FOUND);
    }
    await repo.remove(id);
    await storage.delete(row.storageKey).catch((error) => {
      // The database record is already removed; a storage cleanup failure
      // should not fail the request.
      logger.warn({ err: error, storageKey: row.storageKey }, 'Storage delete failed');
    });
    await audit.log({
      actorId: actor,
      action: 'media.deleted',
      entityType: 'media',
      entityId: id,
    });
  }

  return { upload, list, getById, remove };
}

export type MediaService = ReturnType<typeof createMediaService>;

export function getRequestBaseUrl(req: Request): string {
  const forwardedProto = req.header('x-forwarded-proto');
  const proto = forwardedProto ?? req.protocol;
  return `${proto}://${req.get('host')}`;
}