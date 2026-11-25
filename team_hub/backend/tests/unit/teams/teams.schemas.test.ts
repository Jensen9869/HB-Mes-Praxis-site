import { describe, expect, it } from 'vitest';
import {
  createTeamSchema,
  teamIdParamsSchema,
  teamSlugParamsSchema,
  updateTeamSchema,
} from '../../../src/modules/teams/teams.schemas.js';
import { buildUniqueEntitySlug } from '../../../src/shared/utils/slug.js';

describe('teams schemas', () => {
  it('accepts a valid create payload and applies defaults', () => {
    const parsed = createTeamSchema.safeParse({ name: '  Ether  ' });
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.name).toBe('Ether');
      expect(parsed.data.display_order).toBe(0);
      expect(parsed.data.is_active).toBe(true);
      expect(parsed.data.capabilities).toEqual([]);
      expect(parsed.data.description).toBeUndefined();
    }
  });

  it('rejects a missing or blank name', () => {
    expect(createTeamSchema.safeParse({}).success).toBe(false);
    expect(createTeamSchema.safeParse({ name: '   ' }).success).toBe(false);
  });

  it('rejects a non-URL photo', () => {
    expect(
      createTeamSchema.safeParse({ name: 'HR', photo_url: 'not-a-url' }).success,
    ).toBe(false);
    expect(
      createTeamSchema.safeParse({
        name: 'HR',
        photo_url: 'https://cdn.bm.dev/team.png',
      }).success,
    ).toBe(true);
  });

  it('accepts root-relative banner paths from uploads', () => {
    expect(
      createTeamSchema.safeParse({ name: 'QA', photo_url: '/uploads/team-banner.png' })
        .success,
    ).toBe(true);
    expect(
      updateTeamSchema.safeParse({ photo_url: '/uploads/another-banner.png' }).success,
    ).toBe(true);
  });

  it('allows partial updates', () => {
    const parsed = updateTeamSchema.safeParse({ description: 'People operations' });
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.name).toBeUndefined();
    }
  });

  it('parses numeric params', () => {
    expect(teamIdParamsSchema.safeParse({ id: '3' }).success).toBe(true);
    expect(teamIdParamsSchema.safeParse({ id: 0 }).success).toBe(false);
    expect(teamSlugParamsSchema.safeParse({ slug: 'ether' }).success).toBe(true);
  });
});

describe('teams slug generation', () => {
  it('builds a unique slug from a team name', () => {
    expect(buildUniqueEntitySlug('Mergers & Acquisitions', [])).toBe(
      'mergers-acquisitions',
    );
  });

  it('increments the suffix on collision', () => {
    expect(buildUniqueEntitySlug('HR', ['hr', 'hr-2'])).toBe('hr-3');
  });

  it('handles a diacritic team name', () => {
    expect(buildUniqueEntitySlug('Équipe Web', [])).toBe('equipe-web');
  });
});