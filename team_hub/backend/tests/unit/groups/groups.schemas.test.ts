import { describe, expect, it } from 'vitest';
import {
  createGroupSchema,
  groupIdParamsSchema,
  groupQuerySchema,
  groupSlugParamsSchema,
  updateGroupSchema,
} from '../../../src/modules/groups/groups.schemas.js';
import { buildUniqueEntitySlug } from '../../../src/shared/utils/slug.js';

describe('groups schemas', () => {
  it('accepts a valid create payload', () => {
    const parsed = createGroupSchema.safeParse({ team_id: 1, name: 'Group A' });
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.team_id).toBe(1);
      expect(parsed.data.display_order).toBe(0);
      expect(parsed.data.is_active).toBe(true);
    }
  });

  it('rejects a group without a team', () => {
    expect(createGroupSchema.safeParse({ name: 'Orphan' }).success).toBe(false);
  });

  it('rejects a blank group name', () => {
    expect(createGroupSchema.safeParse({ team_id: 1, name: '' }).success).toBe(false);
  });

  it('rejects a non-positive team id', () => {
    expect(createGroupSchema.safeParse({ team_id: 0, name: 'A' }).success).toBe(false);
    expect(createGroupSchema.safeParse({ team_id: -2, name: 'A' }).success).toBe(false);
  });

  it('allows partial updates', () => {
    const parsed = updateGroupSchema.safeParse({ description: 'Rebranded' });
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.name).toBeUndefined();
    }
  });

  it('parses query filters and params', () => {
    expect(groupQuerySchema.safeParse({ team_id: '2' }).success).toBe(true);
    expect(groupQuerySchema.safeParse({ team: 'web-dev' }).success).toBe(true);
    expect(groupQuerySchema.safeParse({ is_active: 'false' }).success).toBe(true);
    expect(groupQuerySchema.safeParse({ team_id: 'x' }).success).toBe(false);
    expect(groupIdParamsSchema.safeParse({ id: '4' }).success).toBe(true);
    expect(groupSlugParamsSchema.safeParse({ slug: 'group-b' }).success).toBe(true);
  });
});

describe('groups slug generation', () => {
  it('builds a team-scoped group slug', () => {
    expect(buildUniqueEntitySlug('Group B', [])).toBe('group-b');
  });

  it('increments the suffix on collision', () => {
    expect(buildUniqueEntitySlug('Group A', ['group-a', 'group-a-2'])).toBe(
      'group-a-3',
    );
  });
});