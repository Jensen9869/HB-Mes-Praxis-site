import { z } from 'zod';
import { optionalMediaUrlSchema } from '../../shared/utils/url-validation.js';

const emptyToNull = (value: unknown): unknown =>
  typeof value === 'string' && value.trim() === '' ? null : value;

const optionalTrimmedString = (max: number) =>
  z.preprocess(emptyToNull, z.string().trim().max(max).nullish());

const optionalId = z.preprocess(
  emptyToNull,
  z.coerce.number().int().positive().nullish(),
);

const lifecycleDate = z.preprocess(
  emptyToNull,
  z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'must be YYYY-MM-DD')
    .nullish(),
);

function validateLifecycleDates(
  data: { start_date?: string | null; expected_end_date?: string | null },
  ctx: z.RefinementCtx,
) {
  if (data.start_date && data.expected_end_date && data.expected_end_date < data.start_date) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['expected_end_date'],
      message: 'expected_end_date must not be earlier than start_date',
    });
  }
}

const basePersonSchema = z.object({
  first_name: z.string().trim().min(1).max(100),
  last_name: z.string().trim().max(100).default(''),
  team_id: optionalId,
  group_id: optionalId,
  category: optionalTrimmedString(180),
  role: optionalTrimmedString(200),
  bio: optionalTrimmedString(5000),
  photo_url: optionalMediaUrlSchema,
  linkedin_url: optionalMediaUrlSchema,
  is_lead: z.boolean().default(false),
  is_active: z.boolean().default(true),
  display_order: z.coerce.number().int().min(0).default(0),
  start_date: lifecycleDate,
  expected_end_date: lifecycleDate,
});

export const createPersonSchema = basePersonSchema.superRefine(validateLifecycleDates);

export const updatePersonSchema = basePersonSchema.partial().superRefine(validateLifecycleDates);

export const peopleQuerySchema = z.object({
  team: z.string().trim().max(180).optional(),
  team_id: z.coerce.number().int().positive().optional(),
  team_slug: z.string().trim().max(180).optional(),
  group: z.string().trim().max(200).optional(),
  group_id: z.coerce.number().int().positive().optional(),
  status: z.string().trim().max(180).optional(),
  category: z.string().trim().max(180).optional(),
  search: z.string().trim().max(200).optional(),
  q: z.string().trim().max(200).optional(),
  is_active: z.enum(['true', 'false']).optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
});

export const personIdParamsSchema = z.object({
  id: z.coerce.number().int().positive(),
});

export const personSlugParamsSchema = z.object({
  slug: z.string().min(1).max(200),
});

export const personIdOrSlugParamsSchema = z.object({
  idOrSlug: z.string().min(1).max(200),
});

/**
 * Engagement completion (spec sections 6-8). When `continues_with_bm` is
 * true the person keeps their active role and only the completion date is
 * recorded; otherwise they transition to Alumni with their former
 * team/group preserved.
 */
export const completeEngagementSchema = z.object({
  continues_with_bm: z.boolean().default(false),
  completion_date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'completion_date must be YYYY-MM-DD')
    .optional(),
});

export const restorePersonSchema = z
  .object({
    team_id: z.preprocess(emptyToNull, z.coerce.number().int().positive()),
    group_id: z.preprocess(emptyToNull, z.coerce.number().int().positive().nullish()),
    category: z.string().trim().min(1).max(180),
    start_date: lifecycleDate,
    expected_end_date: lifecycleDate,
  })
  .superRefine(validateLifecycleDates);

/**
 * Internal create shape consumed by the service and the webhook pipeline.
 * The public REST API submits snake_case payloads that the controller
 * maps into this camelCase shape.
 */
export interface CreatePersonInput {
  firstName: string;
  lastName: string;
  teamId: number | null;
  groupId: number | null;
  categoryId: number | null;
  role: string | null;
  bio: string | null;
  photoUrl: string | null;
  linkedinUrl: string | null;
  isLead: boolean;
  isActive: boolean;
  displayOrder: number;
  // Lifecycle/sync fields are optional so admin-facing callers are unaffected;
  // the integration pipeline supplies them (spec sections 4-6, 10).
  sourceSystem?: string | null;
  startDate?: string | null;
  expectedEndDate?: string | null;
  completionDate?: string | null;
  lastSyncedAt?: string | null;
}

export type UpdatePersonInput = Partial<CreatePersonInput>;
export type CreatePersonPayload = z.infer<typeof createPersonSchema>;
export type UpdatePersonPayload = z.infer<typeof updatePersonSchema>;
export type CompleteEngagementPayload = z.infer<typeof completeEngagementSchema>;
export type RestorePersonPayload = z.infer<typeof restorePersonSchema>;
export type PeopleQueryInput = z.infer<typeof peopleQuerySchema>;