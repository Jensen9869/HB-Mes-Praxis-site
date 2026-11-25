/**
 * Deterministic initials for avatar placeholders (production spec section
 * 23). Derived generically from whatever name a person has - e.g.
 * "Tsireletso Thatho" -> "TT", "Alex Dalley" -> "AD", "Tanki" -> "TA".
 *
 * Rules:
 *  - multiple words: initial of the FIRST word + initial of the LAST word
 *    (middle names are ignored)
 *  - single word: first two characters
 *  - empty/blank: empty string (callers fall back to an icon)
 */
export function getInitials(displayName?: string | null): string {
  if (!displayName) {
    return '';
  }
  const words = displayName.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) {
    return '';
  }
  if (words.length === 1) {
    const word = words[0]!;
    return word.slice(0, 2).toUpperCase();
  }
  const firstInitial = words[0]!.charAt(0);
  const lastInitial = words[words.length - 1]!.charAt(0);
  return `${firstInitial}${lastInitial}`.toUpperCase();
}
