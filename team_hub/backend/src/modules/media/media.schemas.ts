import { z } from 'zod';

export const mediaQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
});

export const mediaIdParamsSchema = z.object({
  id: z.coerce.number().int().positive(),
});