/**
 * Converts a display name (or any text) into a URL-safe slug.
 * Handles diacritics, strips punctuation and collapses whitespace.
 */
export function slugify(value: string): string {
  return value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Builds a unique slug for a person from first + last name by appending
 * `-2`, `-3`, ... until the value does not collide with `existingSlugs`.
 */
export function buildUniqueSlug(
  firstName: string,
  lastName: string,
  existingSlugs: string[],
): string {
  const base = slugify(`${firstName} ${lastName}`.trim()) || 'member';
  const taken = new Set(existingSlugs);

  if (!taken.has(base)) {
    return base;
  }

  let candidate = base;
  let counter = 2;
  while (taken.has(candidate)) {
    candidate = `${base}-${counter}`;
    counter += 1;
  }
  return candidate;
}

/**
 * Builds a globally-unique slug for a team/group/category by appending a
 * suffix until the value does not collide with `existingSlugs`.
 */
export function buildUniqueEntitySlug(
  name: string,
  existingSlugs: string[],
): string {
  const base = slugify(name) || 'item';
  const taken = new Set(existingSlugs);

  if (!taken.has(base)) {
    return base;
  }

  let candidate = base;
  let counter = 2;
  while (taken.has(candidate)) {
    candidate = `${base}-${counter}`;
    counter += 1;
  }
  return candidate;
}