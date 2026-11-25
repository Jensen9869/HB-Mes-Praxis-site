import { count, eq } from 'drizzle-orm';
import type { DbClient } from '../../database/client.js';
import { getEnv } from '../../config/env.js';
import { categories, groups, people, teams } from '../../database/schema/index.js';

export interface DashboardStats {
  totalTeams: number;
  totalGroups: number;
  totalPeople: number;
  totalAssociates: number;
  totalAlumni: number;
  totalPartners: number;
  totalFounders: number;
  activeMembers: number;
  apiEnvironment: string;
}

export function createStatsService(db: DbClient) {
  async function getStats(): Promise<DashboardStats> {
    const [teamsResult, groupsResult, peopleResult, activeResult, categoryRows] =
      await Promise.all([
        db
          .select({ n: count() })
          .from(teams)
          .where(eq(teams.isActive, true)),
        db
          .select({ n: count() })
          .from(groups)
          .where(eq(groups.isActive, true)),
        db.select({ n: count() }).from(people),
        db
          .select({ n: count() })
          .from(people)
          .where(eq(people.isActive, true)),
        db
          .select({ slug: categories.slug, n: count() })
          .from(people)
          .leftJoin(categories, eq(people.categoryId, categories.id))
          .where(eq(people.isActive, true))
          .groupBy(categories.slug),
      ]);

    const byCategory = new Map(categoryRows.map((row) => [row.slug, row.n]));
    const countFor = (slug: string) => byCategory.get(slug) ?? 0;

    return {
      totalTeams: teamsResult[0]?.n ?? 0,
      totalGroups: groupsResult[0]?.n ?? 0,
      totalPeople: peopleResult[0]?.n ?? 0,
      totalAssociates: countFor('associates'),
      totalAlumni: countFor('alumni'),
      totalPartners: countFor('partners'),
      totalFounders: countFor('founders'),
      activeMembers: activeResult[0]?.n ?? 0,
      apiEnvironment: getEnv().NODE_ENV,
    };
  }

  return { getStats };
}

export type StatsService = ReturnType<typeof createStatsService>;