import { env } from '../config/env';

/**
 * Resolve an image URL for the browser.
 *
 * The backend stores uploaded imagery as root-relative paths (e.g.
 * `/uploads/photo.jpg`). Resolving those against the API origin keeps them
 * working no matter which host the API base points at (localhost, LAN IP or
 * a production domain). Absolute URLs (Unsplash seed photos, data/blob URIs)
 * pass through unchanged.
 */
export function resolveImageUrl(url: string | null | undefined): string {
  if (!url) return '';
  if (/^(https?:)?\/\//i.test(url) || url.startsWith('data:') || url.startsWith('blob:')) {
    return url;
  }
  if (url.startsWith('/')) {
    try {
      return `${new URL(env.API_BASE_URL).origin}${url}`;
    } catch {
      return url;
    }
  }
  return url;
}