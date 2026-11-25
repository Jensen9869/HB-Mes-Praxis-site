import {
  sqliteTable,
  text,
  integer,
  index,
  uniqueIndex,
} from 'drizzle-orm/sqlite-core';
import { teams } from './teams.schema.js';
import { groups } from './groups.schema.js';
import { categories } from './categories.schema.js';

export const people = sqliteTable(
  'people',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    firstName: text('first_name').notNull(),
    lastName: text('last_name').notNull().default(''),
    slug: text('slug').notNull().unique(),
    externalId: text('external_id'),
    sourceSystem: text('source_system'),
    teamId: integer('team_id').references(() => teams.id, { onDelete: 'set null' }),
    groupId: integer('group_id').references(() => groups.id, { onDelete: 'set null' }),
    categoryId: integer('category_id').references(() => categories.id, {
      onDelete: 'set null',
    }),
    role: text('role'),
    bio: text('bio'),
    photoUrl: text('photo_url'),
    linkedinUrl: text('linkedin_url'),
    startDate: text('start_date'),
    expectedEndDate: text('expected_end_date'),
    completionDate: text('completion_date'),
    alumniSince: text('alumni_since'),
    formerTeamId: integer('former_team_id').references(() => teams.id, {
      onDelete: 'set null',
    }),
    formerGroupId: integer('former_group_id').references(() => groups.id, {
      onDelete: 'set null',
    }),
    lastSyncedAt: text('last_synced_at'),
    isLead: integer('is_lead', { mode: 'boolean' }).notNull().default(false),
    isActive: integer('is_active', { mode: 'boolean' }).notNull().default(true),
    displayOrder: integer('display_order').notNull().default(0),
    createdAt: text('created_at').notNull().$defaultFn(() => new Date().toISOString()),
    updatedAt: text('updated_at').notNull().$defaultFn(() => new Date().toISOString()),
  },
  (table) => [
    index('people_team_id_idx').on(table.teamId),
    index('people_group_id_idx').on(table.groupId),
    index('people_category_id_idx').on(table.categoryId),
    index('people_is_active_idx').on(table.isActive),
    index('people_display_order_idx').on(table.displayOrder),
    index('people_former_team_id_idx').on(table.formerTeamId),
    index('people_expected_end_date_idx').on(table.expectedEndDate),
    index('people_alumni_since_idx').on(table.alumniSince),
    uniqueIndex('people_source_external_unique').on(
      table.sourceSystem,
      table.externalId,
    ),
  ],
);

export type Person = typeof people.$inferSelect;
export type NewPerson = typeof people.$inferInsert;
