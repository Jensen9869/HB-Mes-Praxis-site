import { z } from 'zod';

const emptyToNullForRequired = (value: unknown): unknown =>
  typeof value === 'string' && value.trim() === '' ? undefined : value;

const emptyToNull = (value: unknown): unknown =>
  typeof value === 'string' && value.trim() === '' ? null : value;

export const createGroupSchema = z.object({
  team_id: z.preprocess(emptyToNullForRequired, z.coerce.number().int().positive()),
  name: z.string().trim().min(1).max(150),
  description: z.preprocess(emptyToNull, z.string().trim().max(5000).nullish()),
  display_order: z.coerce.number().int().min(0).default(0),
  is_active: z.boolean().default(true),
});

export const updateGroupSchema = createGroupSchema.partial();

export const groupQuerySchema = z.object({
  team_id: z.coerce.number().int().positive().optional(),
  team: z.string().trim().max(180).optional(),
  is_active: z.enum(['true', 'false']).optional(),
});

export const groupIdParamsSchema = z.object({
  id: z.coerce.number().int().positive(),
});

export const groupSlugParamsSchema = z.object({
  slug: z.string().min(1).max(200),
});

export const groupIdOrSlugParamsSchema = z.object({
  idOrSlug: z.string().min(1).max(200),
});

export type CreateGroupInput = z.infer<typeof createGroupSchema>;
export type UpdateGroupInput = z.infer<typeof updateGroupSchema>;
export type GroupQueryInput = z.infer<typeof groupQuerySchema>;