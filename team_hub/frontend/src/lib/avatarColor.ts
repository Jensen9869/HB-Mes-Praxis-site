/**
 * Google-inspired deterministic avatar colors.
 * Same person/name always maps to the same bright, professional
 * background so initials remain consistent across every page
 * (Team pages, Directory, Groups, Associates, Alumni, Search,
 * Profiles, Admin) without any random re-render.
 */
export const AVATAR_COLORS = [
  '#4285F4', // Google Blue
  '#EA4335', // Google Red
  '#34A853', // Google Green
  '#FB8C00', // Google Orange (high-contrast substitute for yellow)
  '#AB47BC', // Purple
  '#00ACC1', // Cyan
  '#3949AB', // Indigo
  '#E91E63', // Pink
  '#009688', // Teal
  '#F4511E', // Deep Orange
  '#7CB342', // Light Green
  '#5E35B1', // Deep Purple
  '#039BE5', // Light Blue
  '#8E24AA', // Purple accent
  '#43A047', // Green dark
  '#EF6C00', // Amber-Orange
] as const;

function hashString(value: string): number {
  let hash = 0;
  for (let i = 0; i < value.length; i++) {
    // djb2-style: hash * 31 + char
    hash = ((hash << 5) - hash + value.charCodeAt(i)) | 0;
  }
  return Math.abs(hash);
}

/**
 * Deterministic color for a given display name.
 * Normalizes to trimmed lower-case so "Alex Dalley" and
 * "  alex dalley " map identically. Falls back to a neutral
 * gray only for empty input (callers show icon instead).
 */
export function getAvatarColor(displayName?: string | null): string {
  if (!displayName || displayName.trim() === '') {
    return '#9E9E9E';
  }
  const normalized = displayName.trim().toLowerCase();
  const hash = hashString(normalized);
  return AVATAR_COLORS[hash % AVATAR_COLORS.length] as string;
}
