import {
  sqliteTable,
  text,
  integer,
  index,
} from 'drizzle-orm/sqlite-core';

export const universityRegions = sqliteTable(
  'university_regions',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    name: text('name').notNull(),
    slug: text('slug').notNull().unique(),
    description: text('description'),
    displayOrder: integer('display_order').notNull().default(0),
    isActive: integer('is_active', { mode: 'boolean' }).notNull().default(true),
    publicVisible: integer('public_visible', { mode: 'boolean' }).notNull().default(true),
    createdAt: text('created_at').notNull().$defaultFn(() => new Date().toISOString()),
    updatedAt: text('updated_at').notNull().$defaultFn(() => new Date().toISOString()),
  },
  (table) => [
    index('university_regions_active_public_order_idx').on(
      table.isActive,
      table.publicVisible,
      table.displayOrder,
    ),
  ],
);

export type UniversityRegion = typeof universityRegions.$inferSelect;
export type NewUniversityRegion = typeof universityRegions.$inferInsert;
