import { z } from 'zod';
import { optionalMediaUrlSchema } from '../../shared/utils/url-validation.js';

const emptyToNull = (value: unknown): unknown =>
  typeof value === 'string' && value.trim() === '' ? null : value;

const optionalTrimmedString = (max: number) =>
  z.preprocess(emptyToNull, z.string().trim().max(max).nullish());

const optionalDate = z.preprocess(
  emptyToNull,
  z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'must be YYYY-MM-DD')
    .nullish(),
);

// ---------------------------------------------------------------------------
// Region
// ---------------------------------------------------------------------------

const baseRegionSchema = z.object({
  name: z.string().trim().min(1).max(150),
  slug: optionalTrimmedString(180),
  description: optionalTrimmedString(10000),
  display_order: z.coerce.number().int().min(0).default(0),
  is_active: z.boolean().default(true),
  public_visible: z.boolean().default(true),
});

export const createRegionSchema = baseRegionSchema;

export const updateRegionSchema = baseRegionSchema.partial();

// ---------------------------------------------------------------------------
// Country
// ---------------------------------------------------------------------------

const baseCountrySchema = z.object({
  region_id: z.coerce.number().int().positive(),
  name: z.string().trim().min(1).max(150),
  slug: optionalTrimmedString(180),
  iso2: z.preprocess(
    emptyToNull,
    z.string().trim().length(2).nullish(),
  ),
  iso3: z.preprocess(
    emptyToNull,
    z.string().trim().length(3).nullish(),
  ),
  description: optionalTrimmedString(10000),
  display_order: z.coerce.number().int().min(0).default(0),
  is_active: z.boolean().default(true),
  public_visible: z.boolean().default(true),
});

export const createCountrySchema = baseCountrySchema;

export const updateCountrySchema = baseCountrySchema.partial();

// ---------------------------------------------------------------------------
// University Partner
// ---------------------------------------------------------------------------

function validatePartnershipDates(
  data: { partnership_start_date?: string | null; partnership_end_date?: string | null },
  ctx: z.RefinementCtx,
) {
  if (
    data.partnership_start_date &&
    data.partnership_end_date &&
    data.partnership_end_date < data.partnership_start_date
  ) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['partnership_end_date'],
      message: 'partnership_end_date must not be earlier than partnership_start_date',
    });
  }
}

const baseUniversitySchema = z.object({
  country_id: z.coerce.number().int().positive(),
  name: z.string().trim().min(1).max(255),
  slug: optionalTrimmedString(280),
  logo_url: optionalMediaUrlSchema,
  website_url: z.preprocess(
    emptyToNull,
    z
      .string()
      .trim()
      .max(1000)
      .refine((v) => !v || /^https?:\/\//i.test(v), {
        message: 'Must be an absolute URL.',
      })
      .nullish(),
  ),
  description: optionalTrimmedString(10000),
  student_count: z.preprocess(
    emptyToNull,
    z.coerce.number().int().min(0).nullish(),
  ),
  partnership_status: z
    .enum(['active', 'pending', 'ended'])
    .default('active'),
  partnership_start_date: optionalDate,
  partnership_end_date: optionalDate,
  display_order: z.coerce.number().int().min(0).default(0),
  is_active: z.boolean().default(true),
  public_visible: z.boolean().default(true),
});

export const createUniversitySchema =
  baseUniversitySchema.superRefine(validatePartnershipDates);

export const updateUniversitySchema = baseUniversitySchema
  .partial()
  .superRefine(validatePartnershipDates);

// ---------------------------------------------------------------------------
// Query / params schemas
// ---------------------------------------------------------------------------

export const regionIdParamsSchema = z.object({
  id: z.coerce.number().int().positive(),
});

export const regionSlugParamsSchema = z.object({
  regionSlug: z.string().min(1).max(180),
});

export const countryIdParamsSchema = z.object({
  id: z.coerce.number().int().positive(),
});

export const countrySlugParamsSchema = z.object({
  regionSlug: z.string().min(1).max(180),
  countrySlug: z.string().min(1).max(180),
});

export const universityIdParamsSchema = z.object({
  id: z.coerce.number().int().positive(),
});

export const universitySlugParamsSchema = z.object({
  regionSlug: z.string().min(1).max(180),
  countrySlug: z.string().min(1).max(180),
  universitySlug: z.string().min(1).max(280),
});

// ---------------------------------------------------------------------------
// Admin listing query schemas
// ---------------------------------------------------------------------------

export const adminRegionsQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  page_size: z.coerce.number().int().positive().max(100).default(20),
  search: z.string().trim().max(200).optional(),
  active: z.enum(['true', 'false']).optional(),
  public_visible: z.enum(['true', 'false']).optional(),
});

export const adminCountriesQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  page_size: z.coerce.number().int().positive().max(100).default(20),
  search: z.string().trim().max(200).optional(),
  region: z.coerce.number().int().positive().optional(),
  active: z.enum(['true', 'false']).optional(),
  public_visible: z.enum(['true', 'false']).optional(),
});

export const adminUniversitiesQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  page_size: z.coerce.number().int().positive().max(100).default(20),
  search: z.string().trim().max(200).optional(),
  region: z.coerce.number().int().positive().optional(),
  country: z.coerce.number().int().positive().optional(),
  active: z.enum(['true', 'false']).optional(),
  public_visible: z.enum(['true', 'false']).optional(),
  partnership_status: z.enum(['active', 'pending', 'ended']).optional(),
});

// ---------------------------------------------------------------------------
// Input types (snake_case wire format → camelCase internal)
// ---------------------------------------------------------------------------

export interface CreateRegionInput {
  name: string;
  slug?: string | null;
  description?: string | null;
  displayOrder: number;
  isActive: boolean;
  publicVisible: boolean;
}

export interface CreateCountryInput {
  regionId: number;
  name: string;
  slug?: string | null;
  iso2?: string | null;
  iso3?: string | null;
  description?: string | null;
  displayOrder: number;
  isActive: boolean;
  publicVisible: boolean;
}

export interface CreateUniversityInput {
  countryId: number;
  name: string;
  slug?: string | null;
  logoUrl?: string | null;
  websiteUrl?: string | null;
  description?: string | null;
  studentCount?: number | null;
  partnershipStatus: string;
  partnershipStartDate?: string | null;
  partnershipEndDate?: string | null;
  externalId?: string | null;
  sourceSystem?: string | null;
  displayOrder: number;
  isActive: boolean;
  publicVisible: boolean;
}

export type UpdateRegionInput = Partial<CreateRegionInput>;
export type UpdateCountryInput = Partial<CreateCountryInput>;
export type UpdateUniversityInput = Partial<CreateUniversityInput>;

export type CreateRegionPayload = z.infer<typeof createRegionSchema>;
export type UpdateRegionPayload = z.infer<typeof updateRegionSchema>;
export type CreateCountryPayload = z.infer<typeof createCountrySchema>;
export type UpdateCountryPayload = z.infer<typeof updateCountrySchema>;
export type CreateUniversityPayload = z.infer<typeof createUniversitySchema>;
export type UpdateUniversityPayload = z.infer<typeof updateUniversitySchema>;
export type AdminRegionsQuery = z.infer<typeof adminRegionsQuerySchema>;
export type AdminCountriesQuery = z.infer<typeof adminCountriesQuerySchema>;
export type AdminUniversitiesQuery = z.infer<typeof adminUniversitiesQuerySchema>;
