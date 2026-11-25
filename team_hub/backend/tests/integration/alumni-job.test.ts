import { eq } from 'drizzle-orm';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { DbClient } from '../../src/database/client.js';
import { people } from '../../src/database/schema/index.js';
import { createAuditLogger } from '../../src/shared/utils/audit.js';
import { createPeopleService, type PeopleService } from '../../src/modules/people/people.service.js';
import { runAlumniTransition } from '../../src/jobs/alumni-transition.job.js';
import { insertTeam } from '../fixtures/teams.fixture.js';
import { insertGroup } from '../fixtures/groups.fixture.js';
import { insertCategory } from '../fixtures/people.fixture.js';
import {
  createTestApp,
  resetAllTables,
  type TestApp,
} from '../helpers/test-app.js';

const ADMIN_KEY =
  process.env.ADMIN_API_KEY ?? 'bm-teamhub-dev-admin-key-change-me';

function daysFromNow(days: number): string {
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();
}

/**
 * Scheduled alumni transition job (production spec section 28).
 *
 * Eligibility: expected end date passed + no recorded completion (a
 * completion date is continuation evidence) + still active + not already
 * Alumni. The sweep must be idempotent.
 */
describe('Alumni transition job', () => {
  let t: TestApp;
  let service: PeopleService;

  function makeService(db: DbClient): PeopleService {
    return createPeopleService(db, createAuditLogger(db));
  }

  async function insertEngagement(data: {
    firstName: string;
    lastName: string;
    slug: string;
    teamId?: number | null;
    groupId?: number | null;
    categoryId?: number | null;
    expectedEndDate?: string | null;
    isActive?: boolean;
  }) {
    const inserted = await t.handle.db
      .insert(people)
      .values({
        firstName: data.firstName,
        lastName: data.lastName,
        slug: data.slug,
        teamId: data.teamId ?? null,
        groupId: data.groupId ?? null,
        categoryId: data.categoryId ?? null,
        expectedEndDate: data.expectedEndDate ?? null,
        isActive: data.isActive ?? true,
      })
      .returning();
    return inserted[0]!.id;
  }

  async function getPerson(id: number) {
    const rows = await t.handle.db
      .select()
      .from(people)
      .where(eq(people.id, id))
      .limit(1);
    return rows[0]!;
  }

  beforeAll(async () => {
    t = await createTestApp();
    await resetAllTables(t.handle);
    service = makeService(t.handle.db);
  });

  afterAll(async () => {
    await t.handle.sqlite.close();
  });

  it('transitions engagements whose expected end date passed with no continuation', async () => {
    const team = await insertTeam(t.handle.db, {
      name: 'Web Development',
      slug: 'web-development',
    });
    const group = await insertGroup(t.handle.db, {
      teamId: team.id,
      name: 'Group A',
      slug: 'group-a',
    });
    await insertCategory(t.handle.db, { name: 'BM Associates', slug: 'associates' });
    await insertCategory(t.handle.db, { name: 'BM Alumni', slug: 'alumni' });
    const id = await insertEngagement({
      firstName: 'Past',
      lastName: 'Engagement',
      slug: 'past-engagement',
      teamId: team.id,
      groupId: group.id,
      expectedEndDate: daysFromNow(-10),
    });

    const result = await runAlumniTransition(t.handle.db, service);

    expect(result.transitioned).toBe(1);
    const row = await getPerson(id);
    expect(row.alumniSince).not.toBeNull();
    expect(row.completionDate).not.toBeNull();
    expect(row.formerTeamId).toBe(team.id);
    expect(row.formerGroupId).toBe(group.id);
    expect(row.teamId).toBeNull();
    expect(row.groupId).toBeNull();
  });

  it('never transitions people with continuation evidence (recorded completion)', async () => {
    const team = await insertTeam(t.handle.db, {
      name: 'Connect CRM',
      slug: 'connect-crm',
    });
    const category = await insertCategory(t.handle.db, {
      name: 'BM Employees',
      slug: 'employees',
    });
    const id = await insertEngagement({
      firstName: 'Continuing',
      lastName: 'Member',
      slug: 'continuing-member',
      teamId: team.id,
      categoryId: category.id,
      expectedEndDate: daysFromNow(-5),
    });

    // Explicit continuation through the lifecycle API records a completion
    // date while keeping the member active - that is continuation evidence.
    await request(t.app)
      .post(`/api/v1/people/${id}/complete-engagement`)
      .set('Authorization', `Bearer ${ADMIN_KEY}`)
      .send({ continues_with_bm: true })
      .expect(200);

    const result = await runAlumniTransition(t.handle.db, service);

    expect(result.transitioned).toBe(0);
    const row = await getPerson(id);
    expect(row.completionDate).not.toBeNull();
    expect(row.alumniSince).toBeNull();
    expect(row.teamId).toBe(team.id);
  });

  it('skips future end dates, inactive people, and existing alumni', async () => {
    await insertEngagement({
      firstName: 'Future',
      lastName: 'Engagement',
      slug: 'future-engagement',
      expectedEndDate: daysFromNow(30),
    });
    await insertEngagement({
      firstName: 'Inactive',
      lastName: 'Person',
      slug: 'inactive-person',
      expectedEndDate: daysFromNow(-3),
      isActive: false,
    });

    const result = await runAlumniTransition(t.handle.db, service);

    expect(result.transitioned).toBe(0);
  });

  it('is idempotent: a second sweep transitions nothing new', async () => {
    const second = await runAlumniTransition(t.handle.db, service);
    expect(second.transitioned).toBe(0);
  });
});
