import { z } from 'zod';

/**
 * Optional media/photo URL. Accepts both absolute URLs and root-relative
 * paths (e.g. `/uploads/photo.jpg`), because media uploads may return a
 * root-relative path when no public base URL is configured. CRUD payloads
 * that store uploaded imagery must tolerate either form.
 */
const emptyToNull = (value: unknown): unknown =>
  typeof value === 'string' && value.trim() === '' ? null : value;

export const optionalMediaUrlSchema = z.preprocess(
  emptyToNull,
  z
    .string()
    .trim()
    .max(500)
    .refine((value) => /^(https?:\/\/|\/)/i.test(value), {
      message: 'Must be an absolute URL or a root-relative path.',
    })
    .nullish(),
);