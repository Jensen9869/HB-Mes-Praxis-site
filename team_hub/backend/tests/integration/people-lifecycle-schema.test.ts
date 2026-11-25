import { eq } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { people } from '../../src/database/schema/index.js';
import { insertPerson } from '../fixtures/people.fixture.js';
import {
  createTestApp,
  resetAllTables,
  type TestApp,
} from '../helpers/test-app.js';

/**
 * Member lifecycle schema (production spec sections 4-8).
 *
 * The people table must carry the lifecycle/identity fields added by
 * migration 0006 with safe defaults for pre-existing rows, and external
 * records must be identified by the (source_system, external_id) pair so
 * repeated CRM deliveries can never create duplicate people.
 */
describe('People lifecycle schema', () => {
  let t: TestApp;

  beforeAll(async () => {
    t = await createTestApp();
    await resetAllTables(t.handle);
  });

  afterAll(async () => {
    await t.handle.sqlite.close();
  });

  it('defaults new lifecycle columns to NULL for rows created without them', async () => {
    const person = await insertPerson(t.handle.db, {
      firstName: 'Alex',
      lastName: 'Dalley',
      slug: 'alex-dalley',
    });

    const rows = await t.handle.db
      .select()
      .from(people)
      .where(eq(people.id, person.id))
      .limit(1);
    const row = rows[0]!;

    expect(row.sourceSystem).toBeNull();
    expect(row.externalId).toBeNull();
    expect(row.startDate).toBeNull();
    expect(row.expectedEndDate).toBeNull();
    expect(row.completionDate).toBeNull();
    expect(row.alumniSince).toBeNull();
    expect(row.formerTeamId).toBeNull();
    expect(row.formerGroupId).toBeNull();
    expect(row.lastSyncedAt).toBeNull();
  });

  it('round-trips lifecycle values through insert and select', async () => {
    const inserted = await t.handle.db
      .insert(people)
      .values({
        firstName: 'John',
        lastName: 'Smith',
        slug: 'john-smith',
        sourceSystem: 'crm',
        externalId: 'CRM-12345',
        startDate: '2026-01-15T00:00:00.000Z',
        expectedEndDate: '2026-07-31T00:00:00.000Z',
        lastSyncedAt: '2026-08-01T10:00:00.000Z',
      })
      .returning();

    const rows = await t.handle.db
      .select()
      .from(people)
      .where(eq(people.id, inserted[0]!.id))
      .limit(1);
    const row = rows[0]!;

    expect(row.sourceSystem).toBe('crm');
    expect(row.externalId).toBe('CRM-12345');
    expect(row.startDate?.slice(0, 10)).toBe('2026-01-15');
    expect(row.expectedEndDate?.slice(0, 10)).toBe('2026-07-31');
    expect(row.lastSyncedAt).not.toBeNull();
  });

  it('rejects a duplicate (source_system, external_id) pair', async () => {
    await t.handle.db.insert(people).values({
      firstName: 'First',
      lastName: 'Person',
      slug: 'first-person',
      sourceSystem: 'crm',
      externalId: 'CRM-999',
    });

    await expect(
      t.handle.db.insert(people).values({
        firstName: 'Second',
        lastName: 'Person',
        slug: 'second-person',
        sourceSystem: 'crm',
        externalId: 'CRM-999',
      }),
    ).rejects.toThrow();
  });

  it('allows the same external id from different source systems', async () => {
    await t.handle.db.insert(people).values({
      firstName: 'Crm',
      lastName: 'User',
      slug: 'crm-user',
      sourceSystem: 'crm',
      externalId: 'REC-1',
    });

    const inserted = await t.handle.db
      .insert(people)
      .values({
        firstName: 'Hr',
        lastName: 'User',
        slug: 'hr-user',
        sourceSystem: 'hr',
        externalId: 'REC-1',
      })
      .returning();

    expect(inserted[0]!.id).toBeGreaterThan(0);
  });

  it('allows multiple rows without any external identity (NULLs are distinct)', async () => {
    const a = await insertPerson(t.handle.db, {
      firstName: 'Local',
      lastName: 'One',
      slug: 'local-one',
    });
    const b = await insertPerson(t.handle.db, {
      firstName: 'Local',
      lastName: 'Two',
      slug: 'local-two',
    });

    expect(a.id).toBeGreaterThan(0);
    expect(b.id).toBeGreaterThan(0);
  });
});
