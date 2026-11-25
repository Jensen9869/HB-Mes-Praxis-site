import {
  sqliteTable,
  text,
  integer,
  index,
  uniqueIndex,
} from 'drizzle-orm/sqlite-core';
import { universityCountries } from './university-countries.schema.js';

export const universityPartners = sqliteTable(
  'university_partners',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    countryId: integer('country_id')
      .notNull()
      .references(() => universityCountries.id, {
        onDelete: 'restrict',
      }),
    name: text('name').notNull(),
    slug: text('slug').notNull(),
    logoUrl: text('logo_url'),
    websiteUrl: text('website_url'),
    description: text('description'),
    studentCount: integer('student_count'),
    partnershipStatus: text('partnership_status')
      .notNull()
      .default('active'),
    partnershipStartDate: text('partnership_start_date'),
    partnershipEndDate: text('partnership_end_date'),
    externalId: text('external_id'),
    sourceSystem: text('source_system'),
    displayOrder: integer('display_order').notNull().default(0),
    isActive: integer('is_active', { mode: 'boolean' }).notNull().default(true),
    publicVisible: integer('public_visible', { mode: 'boolean' }).notNull().default(true),
    createdAt: text('created_at').notNull().$defaultFn(() => new Date().toISOString()),
    updatedAt: text('updated_at').notNull().$defaultFn(() => new Date().toISOString()),
  },
  (table) => [
    uniqueIndex('university_partners_country_slug_unique').on(
      table.countryId,
      table.slug,
    ),
    index('university_partners_country_id_idx').on(table.countryId),
    index('university_partners_country_active_public_order_idx').on(
      table.countryId,
      table.isActive,
      table.publicVisible,
      table.displayOrder,
    ),
    index('university_partners_partnership_status_idx').on(
      table.partnershipStatus,
    ),
    index('university_partners_source_external_idx').on(
      table.sourceSystem,
      table.externalId,
    ),
  ],
);

export type UniversityPartner = typeof universityPartners.$inferSelect;
export type NewUniversityPartner = typeof universityPartners.$inferInsert;
