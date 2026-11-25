import { z } from 'zod';

const emptyToNull = (value: unknown): unknown =>
  typeof value === 'string' && value.trim() === '' ? null : value;

export const createCategorySchema = z.object({
  name: z.string().trim().min(1).max(150),
  key: z.preprocess(emptyToNull, z.string().trim().max(180).nullish().optional()),
  tagline: z.preprocess(emptyToNull, z.string().trim().max(300).nullish()),
  description: z.preprocess(emptyToNull, z.string().trim().max(5000).nullish()),
  public_visibility: z.boolean().default(true),
  display_order: z.coerce.number().int().min(0).default(0),
});

export const updateCategorySchema = createCategorySchema.partial();

export const categoryIdParamsSchema = z.object({
  id: z.coerce.number().int().positive(),
});

export const categorySlugParamsSchema = z.object({
  slug: z.string().min(1).max(180),
});

export type CreateCategoryInput = z.infer<typeof createCategorySchema>;
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>;