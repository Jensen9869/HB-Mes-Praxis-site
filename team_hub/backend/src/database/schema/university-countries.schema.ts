import {
  sqliteTable,
  text,
  integer,
  index,
  uniqueIndex,
} from 'drizzle-orm/sqlite-core';
import { universityRegions } from './university-regions.schema.js';

export const universityCountries = sqliteTable(
  'university_countries',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    regionId: integer('region_id')
      .notNull()
      .references(() => universityRegions.id, {
        onDelete: 'restrict',
      }),
    name: text('name').notNull(),
    slug: text('slug').notNull(),
    iso2: text('iso2'),
    iso3: text('iso3'),
    description: text('description'),
    displayOrder: integer('display_order').notNull().default(0),
    isActive: integer('is_active', { mode: 'boolean' }).notNull().default(true),
    publicVisible: integer('public_visible', { mode: 'boolean' }).notNull().default(true),
    createdAt: text('created_at').notNull().$defaultFn(() => new Date().toISOString()),
    updatedAt: text('updated_at').notNull().$defaultFn(() => new Date().toISOString()),
  },
  (table) => [
    uniqueIndex('university_countries_region_slug_unique').on(
      table.regionId,
      table.slug,
    ),
    index('university_countries_region_id_idx').on(table.regionId),
    index('university_countries_region_active_public_order_idx').on(
      table.regionId,
      table.isActive,
      table.publicVisible,
      table.displayOrder,
    ),
    index('university_countries_iso2_idx').on(table.iso2),
    index('university_countries_iso3_idx').on(table.iso3),
  ],
);

export type UniversityCountry = typeof universityCountries.$inferSelect;
export type NewUniversityCountry = typeof universityCountries.$inferInsert;
