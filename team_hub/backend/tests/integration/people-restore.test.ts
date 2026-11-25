import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { eq } from 'drizzle-orm';
import { engagements, people, categories } from '../../src/database/schema/index.js';
import { insertTeam } from '../fixtures/teams.fixture.js';
import { insertGroup } from '../fixtures/groups.fixture.js';
import { insertCategory, insertPerson } from '../fixtures/people.fixture.js';
import { createTestApp, resetAllTables, type TestApp } from '../helpers/test-app.js';
import { createPeopleRepository } from '../../src/modules/people/people.repository.js';

async function ensureCategory(db: any, data: { name: string; slug: string }) {
  const existing = await db.select().from(categories).where(eq(categories.slug, data.slug)).limit(1);
  if (existing[0]) return existing[0];
  return insertCategory(db, data);
}

const ADMIN_KEY = process.env.ADMIN_API_KEY ?? 'bm-teamhub-dev-admin-key-change-me';

describe('Restore to Active & New Engagement', () => {
  let t: TestApp;

  beforeAll(async () => {
    t = await createTestApp();
    await resetAllTables(t.handle);
  });

  afterAll(async () => {
    await t.handle.sqlite.close();
  });

  it('Alumni -> Active via restore removes from alumni and preserves history', async () => {
    const teamWeb = await insertTeam(t.handle.db, { name: 'Web Development', slug: 'web-development' });
    const groupA = await insertGroup(t.handle.db, { teamId: teamWeb.id, name: 'Group A', slug: 'group-a' });
    const teamMa = await insertTeam(t.handle.db, { name: 'M&A', slug: 'ma' });
    const groupB = await insertGroup(t.handle.db, { teamId: teamMa.id, name: 'Group B', slug: 'group-b' });
    await ensureCategory(t.handle.db, { name: 'BM Associates', slug: 'associates' });
    await ensureCategory(t.handle.db, { name: 'BM Alumni', slug: 'alumni' });
    await ensureCategory(t.handle.db, { name: 'BM Partners', slug: 'partners' });

    const person = await insertPerson(t.handle.db, {
      firstName: 'Alex',
      lastName: 'Restore',
      slug: 'alex-restore',
      teamId: teamWeb.id,
      groupId: groupA.id,
    });
    await request(t.app)
      .post(`/api/v1/people/${person.id}/complete-engagement`)
      .set('Authorization', `Bearer ${ADMIN_KEY}`)
      .send({ completion_date: '2026-08-15' })
      .expect(200);

    const alumniBefore = await request(t.app).get('/api/v1/alumni').expect(200);
    const foundBefore = [...alumniBefore.body.data.teams.flatMap((g: any) => g.members), ...alumniBefore.body.data.unassigned].find((m: any) => m.slug === 'alex-restore');
    expect(foundBefore).toBeDefined();

    const restored = await request(t.app)
      .post(`/api/v1/people/${person.id}/restore`)
      .set('Authorization', `Bearer ${ADMIN_KEY}`)
      .send({ team_id: teamMa.id, group_id: groupB.id, category: 'associates', start_date: '2027-01-10', expected_end_date: '2027-06-10' })
      .expect(200);

    expect(restored.body.data.category).toBe('associates');
    expect(restored.body.data.team_id).toBe(teamMa.id);
    expect(restored.body.data.group_id).toBe(groupB.id);
    expect(restored.body.data.is_active).toBe(true);

    const alumniAfter = await request(t.app).get('/api/v1/alumni').expect(200);
    const foundAfter = [...alumniAfter.body.data.teams.flatMap((g: any) => g.members), ...alumniAfter.body.data.unassigned].find((m: any) => m.slug === 'alex-restore');
    expect(foundAfter).toBeUndefined();

    const history = await request(t.app).get(`/api/v1/people/${person.id}/engagements`).set('Authorization', `Bearer ${ADMIN_KEY}`).expect(200);
    expect(history.body.data.length).toBeGreaterThanOrEqual(2);
    const alumniEng = history.body.data.find((e: any) => e.lifecycle_state === 'alumni');
    expect(alumniEng).toBeDefined();
    expect(alumniEng.former_team_id).toBe(teamWeb.id);
    const rows = await t.handle.db.select().from(people).where(eq(people.id, person.id)).limit(1);
    expect(rows[0]!.startDate?.slice(0, 10)).toBe('2027-01-10');
    expect(rows[0]!.expectedEndDate?.slice(0, 10)).toBe('2027-06-10');
    expect(rows[0]!.completionDate).toBeNull();
    expect(rows[0]!.alumniSince).toBeNull();
  });

  it('rejects restore when not alumni', async () => {
    const team = await insertTeam(t.handle.db, { name: 'T1', slug: 't1-restore-not-alumni' });
    await ensureCategory(t.handle.db, { name: 'BM Associates2', slug: 'associates' });
    const person = await insertPerson(t.handle.db, { firstName: 'Not', lastName: 'Alumni', slug: 'not-alumni', teamId: team.id });
    const res = await request(t.app)
      .post(`/api/v1/people/${person.id}/restore`)
      .set('Authorization', `Bearer ${ADMIN_KEY}`)
      .send({ team_id: team.id, category: 'associates' })
      .expect(400);
    expect(res.body.error.code).toBe('BAD_REQUEST');
  });

  it('rejects unauthorized restore', async () => {
    const person = await insertPerson(t.handle.db, { firstName: 'Unauth', lastName: 'Restore', slug: 'unauth-restore' });
    await request(t.app).post(`/api/v1/people/${person.id}/restore`).send({ team_id: 1, category: 'associates' }).expect(401);
  });

  it('rejects invalid team/group on restore', async () => {
    const team = await insertTeam(t.handle.db, { name: 'TeamX', slug: 'teamx-restore' });
    const person = await insertPerson(t.handle.db, { firstName: 'Bad', lastName: 'Team', slug: 'bad-team-restore' });
    await ensureCategory(t.handle.db, { name: 'BM Alumni2', slug: 'alumni' });
    await request(t.app).post(`/api/v1/people/${person.id}/complete-engagement`).set('Authorization', `Bearer ${ADMIN_KEY}`).send({}).expect(200);
    await request(t.app)
      .post(`/api/v1/people/${person.id}/restore`)
      .set('Authorization', `Bearer ${ADMIN_KEY}`)
      .send({ team_id: 9999, category: 'associates' })
      .expect(400);
    const group = await insertGroup(t.handle.db, { teamId: team.id, name: 'Gx', slug: 'gx-restore' });
    const otherTeam = await insertTeam(t.handle.db, { name: 'Other', slug: 'other-restore' });
    await request(t.app)
      .post(`/api/v1/people/${person.id}/restore`)
      .set('Authorization', `Bearer ${ADMIN_KEY}`)
      .send({ team_id: otherTeam.id, group_id: group.id, category: 'associates' })
      .expect(400);
  });

  it('cron uses current engagement only, not stale previous', async () => {
    const team = await insertTeam(t.handle.db, { name: 'CronT', slug: 'cront-restore' });
    await ensureCategory(t.handle.db, { name: 'BM Associates3', slug: 'associates' });
    const person = await insertPerson(t.handle.db, { firstName: 'Cron', lastName: 'Current', slug: 'cron-current', teamId: team.id });
    await request(t.app).post(`/api/v1/people/${person.id}/complete-engagement`).set('Authorization', `Bearer ${ADMIN_KEY}`).send({ completion_date: '2026-07-01' }).expect(200);
    await request(t.app)
      .post(`/api/v1/people/${person.id}/restore`)
      .set('Authorization', `Bearer ${ADMIN_KEY}`)
      .send({ team_id: team.id, category: 'associates', start_date: '2027-01-10', expected_end_date: '2099-12-31' })
      .expect(200);
    const repo = createPeopleRepository(t.handle.db);
    const candidates = await repo.findAlumniTransitionCandidates('2026-08-25T00:00:00.000Z');
    const found = candidates.find((p) => p.id === person.id);
    expect(found).toBeUndefined();
    await request(t.app)
      .patch(`/api/v1/people/${person.id}`)
      .set('Authorization', `Bearer ${ADMIN_KEY}`)
      .send({ expected_end_date: '2026-08-20' })
      .expect(200);
    const candidates2 = await repo.findAlumniTransitionCandidates('2026-08-25T00:00:00.000Z');
    const found2 = candidates2.find((p) => p.id === person.id);
    expect(found2).toBeDefined();
  });

  it('new engagement via POST /new-engagement preserves history and does not overwrite', async () => {
    const team1 = await insertTeam(t.handle.db, { name: 'T1new', slug: 't1new-restore' });
    const team2 = await insertTeam(t.handle.db, { name: 'T2new', slug: 't2new-restore' });
    await ensureCategory(t.handle.db, { name: 'BM Associates4', slug: 'associates' });
    await ensureCategory(t.handle.db, { name: 'BM Alumni3', slug: 'alumni' });
    const person = await insertPerson(t.handle.db, { firstName: 'New', lastName: 'Eng', slug: 'new-eng', teamId: team1.id });
    await request(t.app).post(`/api/v1/people/${person.id}/complete-engagement`).set('Authorization', `Bearer ${ADMIN_KEY}`).send({}).expect(200);
    await request(t.app)
      .post(`/api/v1/people/${person.id}/new-engagement`)
      .set('Authorization', `Bearer ${ADMIN_KEY}`)
      .send({ team_id: team2.id, category: 'associates', start_date: '2027-01-10', expected_end_date: '2027-06-10' })
      .expect(200);
    const history = await request(t.app).get(`/api/v1/people/${person.id}/engagements`).set('Authorization', `Bearer ${ADMIN_KEY}`).expect(200);
    expect(history.body.data.length).toBeGreaterThanOrEqual(3);
    await request(t.app).post(`/api/v1/people/${person.id}/complete-engagement`).set('Authorization', `Bearer ${ADMIN_KEY}`).send({ completion_date: '2027-06-10' }).expect(200);
    const after = await request(t.app).get(`/api/v1/people/slug/new-eng`).expect(200);
    expect(after.body.data.category).toBe('alumni');
    expect(after.body.data.former_team_id).toBe(team2.id);
  });

  it('list engagements requires auth and returns history', async () => {
    const person = await insertPerson(t.handle.db, { firstName: 'Hist', lastName: 'List', slug: 'hist-list' });
    await request(t.app).get(`/api/v1/people/${person.id}/engagements`).expect(401);
    const res = await request(t.app).get(`/api/v1/people/${person.id}/engagements`).set('Authorization', `Bearer ${ADMIN_KEY}`).expect(200);
    expect(Array.isArray(res.body.data)).toBe(true);
  });
});
