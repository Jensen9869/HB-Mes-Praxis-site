import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { insertTeam } from '../fixtures/teams.fixture.js';
import { insertGroup } from '../fixtures/groups.fixture.js';
import { insertCategory, insertPerson } from '../fixtures/people.fixture.js';
import {
  createTestApp,
  resetAllTables,
  type TestApp,
} from '../helpers/test-app.js';

const ADMIN_KEY =
  process.env.ADMIN_API_KEY ?? 'bm-teamhub-dev-admin-key-change-me';

/**
 * Public alumni directory (production spec sections 8 and 10): alumni
 * grouped by former team, active associates excluded.
 */
describe('Alumni directory API', () => {
  let t: TestApp;
  let johnId: number;

  beforeAll(async () => {
    t = await createTestApp();
    await resetAllTables(t.handle);

    await insertCategory(t.handle.db, { name: 'BM Associates', slug: 'associates' });
    await insertCategory(t.handle.db, { name: 'BM Alumni', slug: 'alumni' });

    const web = await insertTeam(t.handle.db, {
      name: 'Web Development',
      slug: 'web-development',
    });
    const ma = await insertTeam(t.handle.db, {
      name: 'Mergers & Acquisitions',
      slug: 'mergers-acquisitions',
    });
    const groupA = await insertGroup(t.handle.db, {
      teamId: web.id,
      name: 'Group A',
      slug: 'group-a',
    });

    // Active associate - must NOT appear in the alumni view.
    await insertPerson(t.handle.db, {
      firstName: 'Active',
      lastName: 'Associate',
      slug: 'active-associate',
      teamId: web.id,
      groupId: groupA.id,
    });

    // Alumni from Web Development.
    johnId = (
      await insertPerson(t.handle.db, {
        firstName: 'John',
        lastName: 'Smith',
        slug: 'john-smith',
        teamId: web.id,
        groupId: groupA.id,
      })
    ).id;

    // Alumni from M&A without a group.
    await insertPerson(t.handle.db, {
      firstName: 'Ma',
      lastName: 'Leaver',
      slug: 'ma-leaver',
      teamId: ma.id,
    });

    // Alumni with no recorded former team.
    await insertPerson(t.handle.db, {
      firstName: 'No',
      lastName: 'Team',
      slug: 'no-team-alumni',
    });

    await request(t.app)
      .post(`/api/v1/people/${johnId}/complete-engagement`)
      .set('Authorization', `Bearer ${ADMIN_KEY}`)
      .send({ completion_date: '2026-10-02' })
      .expect(200);
  });

  afterAll(async () => {
    await t.handle.sqlite.close();
  });

  async function completeBySlug(slug: string): Promise<void> {
    const found = await request(t.app)
      .get(`/api/v1/people/slug/${slug}`)
      .expect(200);
    await request(t.app)
      .post(`/api/v1/people/${found.body.data.id}/complete-engagement`)
      .set('Authorization', `Bearer ${ADMIN_KEY}`)
      .send({ completion_date: '2026-10-02' })
      .expect(200);
  }

  it('groups alumni by former team with an unassigned bucket', async () => {
    await completeBySlug('ma-leaver');
    await completeBySlug('no-team-alumni');

    for (const path of ['/api/v1/alumni', '/api/v1/people/alumni']) {
      const res = await request(t.app).get(path).expect(200);

      expect(res.body.data.total).toBe(3);
      expect(res.body.data.teams).toHaveLength(2);

      const bySlug = new Map(
        res.body.data.teams.map((g: { team_slug: string }) => [g.team_slug, g]),
      ) as Map<string, { team_slug: string; team_name: string; members: Array<{ slug: string }> }>;

      const web = bySlug.get('web-development')!;
      expect(web.team_name).toBe('Web Development');
      expect(web.members.map((m: { slug: string }) => m.slug)).toEqual([
        'john-smith',
      ]);

      const ma = bySlug.get('mergers-acquisitions')!;
      expect(ma.members.map((m: { slug: string }) => m.slug)).toEqual([
        'ma-leaver',
      ]);

      expect(res.body.data.unassigned.map((m: { slug: string }) => m.slug)).toEqual([
        'no-team-alumni',
      ]);
    }
  });

  it('excludes active associates from the alumni view', async () => {
    const res = await request(t.app).get('/api/v1/alumni').expect(200);
    const allSlugs = [
      ...res.body.data.teams.flatMap((g: { members: Array<{ slug: string }> }) =>
        g.members.map((m) => m.slug),
      ),
      ...res.body.data.unassigned.map((m: { slug: string }) => m.slug),
    ];
    expect(allSlugs).not.toContain('active-associate');
  });

  it('never exposes internal sync or HR metadata on public reads', async () => {
    const res = await request(t.app)
      .get(`/api/v1/people/slug/john-smith`)
      .expect(200);

    const wire = res.body.data;
    expect(wire.source_system).toBeUndefined();
    expect(wire.external_id).toBeUndefined();
    expect(wire.last_synced_at).toBeUndefined();
    expect(wire.start_date).toBeUndefined();
    expect(wire.expected_end_date).toBeUndefined();

    // Public-safe alumni history IS present.
    expect(wire.former_team_slug).toBe('web-development');
    expect(wire.completion_date).toBe('2026-10-02');
    void johnId;
  });
});
