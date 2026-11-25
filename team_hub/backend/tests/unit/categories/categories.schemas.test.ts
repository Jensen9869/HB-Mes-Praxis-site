import { describe, expect, it } from 'vitest';
import {
  CATEGORY_SLUGS,
  SEED_CATEGORIES,
} from '../../../src/shared/constants/categories.js';
import {
  categoryIdParamsSchema,
  categorySlugParamsSchema,
  createCategorySchema,
  updateCategorySchema,
} from '../../../src/modules/categories/categories.schemas.js';
import { buildUniqueEntitySlug } from '../../../src/shared/utils/slug.js';

describe('categories constants', () => {
  it('defines the five documented categories', () => {
    expect(SEED_CATEGORIES.map((c) => c.name)).toEqual([
      'BM Associates',
      'BM Alumni',
      'BM Partners',
      'BM Founders',
      'BM Employees',
    ]);
  });

  it('marks only BM Employees as hidden from the public', () => {
    const hidden = SEED_CATEGORIES.filter((c) => !c.isPublic);
    expect(hidden).toHaveLength(1);
    expect(hidden[0]!.slug).toBe(CATEGORY_SLUGS.EMPLOYEES);
  });

  it('keeps slugs in sync with the CATEGORY_SLUGS map', () => {
    expect(CATEGORY_SLUGS.ASSOCIATES).toBe('associates');
    expect(CATEGORY_SLUGS.ALUMNI).toBe('alumni');
    expect(CATEGORY_SLUGS.PARTNERS).toBe('partners');
    expect(CATEGORY_SLUGS.FOUNDERS).toBe('founders');
    expect(CATEGORY_SLUGS.EMPLOYEES).toBe('employees');
  });
});

describe('categories schemas', () => {
  it('accepts a valid create payload and defaults to public', () => {
    const parsed = createCategorySchema.safeParse({ name: 'BM Founders' });
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.public_visibility).toBe(true);
      expect(parsed.data.display_order).toBe(0);
    }
  });

  it('allows a category to be hidden', () => {
    const parsed = createCategorySchema.safeParse({
      name: 'BM Employees',
      public_visibility: false,
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.public_visibility).toBe(false);
    }
  });

  it('rejects a blank name and partial updates are valid', () => {
    expect(createCategorySchema.safeParse({ name: '   ' }).success).toBe(false);
    expect(updateCategorySchema.safeParse({ description: 'Updated' }).success).toBe(
      true,
    );
  });

  it('validates params', () => {
    expect(categoryIdParamsSchema.safeParse({ id: '5' }).success).toBe(true);
    expect(categorySlugParamsSchema.safeParse({ slug: 'alumni' }).success).toBe(
      true,
    );
  });
});

describe('categories slug generation', () => {
  it('builds a prefixed category slug', () => {
    expect(buildUniqueEntitySlug('BM Partners', [])).toBe('bm-partners');
  });

  it('increments the suffix on collision', () => {
    expect(buildUniqueEntitySlug('BM Founders', ['bm-founders'])).toBe(
      'bm-founders-2',
    );
  });
});