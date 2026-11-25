import { z } from 'zod';
import { optionalMediaUrlSchema } from '../../shared/utils/url-validation.js';

const emptyToNull = (value: unknown): unknown =>
  typeof value === 'string' && value.trim() === '' ? null : value;

export const createTeamSchema = z.object({
  name: z.string().trim().min(1).max(150),
  description: z.preprocess(emptyToNull, z.string().trim().max(5000).nullish()),
  photo_url: optionalMediaUrlSchema,
  project_lead_id: z.preprocess(emptyToNull, z.coerce.number().int().positive().nullish()),
  capabilities: z
    .array(z.string().trim().min(1).max(100))
    .max(50)
    .default([]),
  display_order: z.coerce.number().int().min(0).default(0),
  is_active: z.boolean().default(true),
});

export const updateTeamSchema = createTeamSchema.partial();

export const teamSlugParamsSchema = z.object({
  slug: z.string().min(1).max(180),
});

export const teamIdParamsSchema = z.object({
  id: z.coerce.number().int().positive(),
});

export type CreateTeamInput = z.infer<typeof createTeamSchema>;
export type UpdateTeamInput = z.infer<typeof updateTeamSchema>;