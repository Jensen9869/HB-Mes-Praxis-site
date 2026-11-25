import { describe, expect, it } from 'vitest';
import type { PersonRow } from '../../../src/modules/people/people.repository.js';
import { toPersonWire } from '../../../src/modules/people/people.mapper.js';
import {
  createPersonSchema,
  personIdParamsSchema,
  personSlugParamsSchema,
  updatePersonSchema,
} from '../../../src/modules/people/people.schemas.js';
import { buildUniqueSlug } from '../../../src/shared/utils/slug.js';

function makeRow(overrides: Partial<PersonRow> = {}): PersonRow {
  return {
    id: 1,
    firstName: 'Tsireletso',
    lastName: 'Thatho',
    slug: 'tsireletso-thatho',
    externalId: null,
    sourceSystem: null,
    teamId: 1,
    groupId: 2,
    categoryId: 3,
    role: 'Full-Stack Developer',
    bio: 'Builds BM digital products.',
    photoUrl: null,
    linkedinUrl: null,
    startDate: null,
    expectedEndDate: null,
    completionDate: null,
    alumniSince: null,
    formerTeamId: null,
    formerGroupId: null,
    lastSyncedAt: null,
    isLead: false,
    isActive: true,
    displayOrder: 1,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-02T00:00:00.000Z',
    teamName: 'Web Development',
    teamSlug: 'web-development',
    groupName: 'Group B',
    groupSlug: 'group-b',
    categoryName: 'BM Associates',
    categorySlug: 'associates',
    formerTeamName: null,
    formerTeamSlug: null,
    formerGroupName: null,
    formerGroupSlug: null,
    ...overrides,
  };
}

describe('people mapper', () => {
  it('maps a row to the flat snake_case wire shape', () => {
    const wire = toPersonWire(makeRow());
    expect(wire).toEqual({
      id: 1,
      first_name: 'Tsireletso',
      last_name: 'Thatho',
      slug: 'tsireletso-thatho',
      team_id: 1,
      team_name: 'Web Development',
      team_slug: 'web-development',
      group_id: 2,
      group_name: 'Group B',
      group_slug: 'group-b',
      role: 'Full-Stack Developer',
      bio: 'Builds BM digital products.',
      photo_url: null,
      linkedin_url: null,
      category: 'associates',
      category_name: 'BM Associates',
      is_lead: false,
      is_active: true,
      display_order: 1,
      former_team_id: null,
      former_team_name: null,
      former_team_slug: null,
      former_group_id: null,
      former_group_name: null,
      former_group_slug: null,
      completion_date: null,
      alumni_since: null,
      created_at: '2026-01-01T00:00:00.000Z',
      updated_at: '2026-01-02T00:00:00.000Z',
    });
  });

  it('nulls relation fields when references are absent', () => {
    const wire = toPersonWire(
      makeRow({
        teamId: null,
        teamName: null,
        teamSlug: null,
        groupId: null,
        groupName: null,
        groupSlug: null,
        categoryId: null,
        categoryName: null,
        categorySlug: null,
      }),
    );
    expect(wire.team_id).toBeNull();
    expect(wire.group_id).toBeNull();
    expect(wire.category).toBeNull();
  });

  it('surfaces lead and timestamp fields', () => {
    const wire = toPersonWire(makeRow({ isLead: true }));
    expect(wire.is_lead).toBe(true);
    expect(wire.is_active).toBe(true);
    expect(wire.created_at).toBe('2026-01-01T00:00:00.000Z');
    expect(wire.updated_at).toBe('2026-01-02T00:00:00.000Z');
  });
});

describe('people schemas', () => {
  it('requires a first_name and defaults the rest', () => {
    const parsed = createPersonSchema.safeParse({ first_name: 'Lineo' });
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.last_name).toBe('');
      expect(parsed.data.is_active).toBe(true);
      expect(parsed.data.is_lead).toBe(false);
      expect(parsed.data.display_order).toBe(0);
      expect(parsed.data.team_id).toBeUndefined();
    }
  });

  it('rejects a missing first_name', () => {
    expect(createPersonSchema.safeParse({ last_name: 'X' }).success).toBe(false);
  });

  it('rejects invalid URL fields', () => {
    expect(
      createPersonSchema.safeParse({
        first_name: 'A',
        linkedin_url: 'https://linkedin.com/in/a',
      }).success,
    ).toBe(true);
    expect(
      createPersonSchema.safeParse({ first_name: 'A', photo_url: 'nope' }).success,
    ).toBe(false);
  });

  it('accepts root-relative media paths from uploads', () => {
    expect(
      createPersonSchema.safeParse({
        first_name: 'Thabo',
        photo_url: '/uploads/1787246097119-b123b02c-ec21-4876-aec6-9af70c9ff7f8.jpg',
      }).success,
    ).toBe(true);
    expect(
      updatePersonSchema.safeParse({
        photo_url: '/uploads/another-rel.jpg',
        linkedin_url: 'https://linkedin.com/in/thabo',
      }).success,
    ).toBe(true);
  });

  it('coerces numeric relation fields', () => {
    const parsed = createPersonSchema.safeParse({ first_name: 'A', team_id: '3' });
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.team_id).toBe(3);
    }
  });

  it('allows partial updates and validates params', () => {
    expect(updatePersonSchema.safeParse({ role: 'Lead' }).success).toBe(true);
    expect(personIdParamsSchema.safeParse({ id: '7' }).success).toBe(true);
    expect(personIdParamsSchema.safeParse({ id: 'abc' }).success).toBe(false);
    expect(personSlugParamsSchema.safeParse({ slug: 'lineo' }).success).toBe(true);
  });
});

describe('people slug generation', () => {
  it('combines first and last name', () => {
    expect(buildUniqueSlug('Tanki', 'Rapulungoane', [])).toBe(
      'tanki-rapulungoane',
    );
  });

  it('falls back to member when there is no name', () => {
    expect(buildUniqueSlug('', '', [])).toBe('member');
  });

  it('appends a numeric suffix on collision', () => {
    expect(buildUniqueSlug('Lineo', '', ['lineo'])).toBe('lineo-2');
  });
});