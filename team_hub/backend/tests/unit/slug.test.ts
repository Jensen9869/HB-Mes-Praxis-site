import { describe, expect, it } from 'vitest';
import {
  buildUniqueEntitySlug,
  buildUniqueSlug,
  slugify,
} from '../../src/shared/utils/slug.js';

describe('slugify', () => {
  it('lowercases and hyphenates', () => {
    expect(slugify('Web Development')).toBe('web-development');
  });

  it('strips diacritics', () => {
    expect(slugify('Tšireletso')).toBe('tsireletso');
  });

  it('removes punctuation and collapses whitespace', () => {
    expect(slugify('Mergers & Acquisitions  -  Final')).toBe('mergers-acquisitions-final');
  });

  it('handles leading/trailing hyphens', () => {
    expect(slugify('  --Cyber Security--  ')).toBe('cyber-security');
  });

  it('returns empty string for blank input', () => {
    expect(slugify('   ')).toBe('');
  });
});

describe('buildUniqueSlug', () => {
  it('combines first and last name', () => {
    expect(buildUniqueSlug('Tsireletso', 'Thatho', [])).toBe('tsireletso-thatho');
  });

  it('appends a numeric suffix on collision', () => {
    const existing = ['tsireletso-thatho'];
    expect(buildUniqueSlug('Tsireletso', 'Thatho', existing)).toBe(
      'tsireletso-thatho-2',
    );
  });

  it('falls back when the result is empty', () => {
    expect(buildUniqueSlug('', '', [])).toBe('member');
  });
});

describe('buildUniqueEntitySlug', () => {
  it('builds a slug from a name', () => {
    expect(buildUniqueEntitySlug('BM Blueprint', [])).toBe('bm-blueprint');
  });

  it('appends a suffix until unique', () => {
    const existing = ['hr', 'hr-2'];
    expect(buildUniqueEntitySlug('HR', existing)).toBe('hr-3');
  });
});