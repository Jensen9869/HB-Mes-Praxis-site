import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { insertTeam } from '../fixtures/teams.fixture.js';
import { insertCategory, insertPerson } from '../fixtures/people.fixture.js';
import {
  createTestApp,
  resetAllTables,
  type TestApp,
} from '../helpers/test-app.js';

describe('Stats API', () => {
  let t: TestApp;

  beforeAll(async () => {
    t = await createTestApp();
    await resetAllTables(t.handle);

    await insertTeam(t.handle.db, { name: 'Web Dev', slug: 'web-dev' });
    await insertTeam(t.handle.db, { name: 'Ether', slug: 'ether' });

    const associates = await insertCategory(t.handle.db, {
      name: 'BM Associates',
      slug: 'associates',
    });
    const alumni = await insertCategory(t.handle.db, {
      name: 'BM Alumni',
      slug: 'alumni',
    });

    await insertPerson(t.handle.db, {
      firstName: 'Active',
      lastName: 'Member',
      slug: 'active-member',
      categoryId: associates.id,
    });
    await insertPerson(t.handle.db, {
      firstName: 'Inactive',
      lastName: 'Member',
      slug: 'inactive-member',
      categoryId: alumni.id,
      isActive: false,
    });
  });

  afterAll(async () => {
    await t.handle.sqlite.close();
  });

  it('GET /api/v1/stats returns dashboard counts', async () => {
    const res = await request(t.app).get('/api/v1/stats').expect(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toMatchObject({
      totalTeams: 2,
      totalGroups: 0,
      totalPeople: 2,
      totalAssociates: 1,
      totalAlumni: 0,
      totalPartners: 0,
      totalFounders: 0,
      activeMembers: 1,
    });
    expect(typeof res.body.data.apiEnvironment).toBe('string');
  });
});