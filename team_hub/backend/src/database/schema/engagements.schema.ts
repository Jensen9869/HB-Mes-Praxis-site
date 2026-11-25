import {
  sqliteTable,
  text,
  integer,
  index,
} from 'drizzle-orm/sqlite-core';
import { people } from './people.schema.js';
import { teams } from './teams.schema.js';
import { groups } from './groups.schema.js';
import { categories } from './categories.schema.js';

/**
 * Engagement history — preserves every completed alumni engagement
 * and every admin restore / new engagement as an immutable record.
 */
export const engagements = sqliteTable(
  'engagements',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    personId: integer('person_id')
      .notNull()
      .references(() => people.id, { onDelete: 'cascade' }),
    teamId: integer('team_id').references(() => teams.id, { onDelete: 'set null' }),
    groupId: integer('group_id').references(() => groups.id, { onDelete: 'set null' }),
    categoryId: integer('category_id').references(() => categories.id, {
      onDelete: 'set null',
    }),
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
    lifecycleState: text('lifecycle_state').notNull().default('active'),
    lifecycleReason: text('lifecycle_reason'),
    createdAt: text('created_at').notNull().$defaultFn(() => new Date().toISOString()),
  },
  (table) => [
    index('engagements_person_id_idx').on(table.personId),
    index('engagements_team_id_idx').on(table.teamId),
  ],
);

export type Engagement = typeof engagements.$inferSelect;
export type NewEngagement = typeof engagements.$inferInsert;
