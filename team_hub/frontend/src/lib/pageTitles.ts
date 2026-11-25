import { env } from '../config/env';

/**
 * Path → tab title map for the app shell.
 *
 * The document title is set on every route change as:
 *   "<Page Title> — <APP_NAME>"
 * Unmatched paths fall back to "Page Not Found — <APP_NAME>".
 */
export const APP_NAME = env.APP_NAME;

const PATH_TITLES: Record<string, string> = {
  '/': 'Home',
  '/search': 'Search',
  '/privacy-policy': 'Privacy Policy',
  '/security': 'Security',
  '/terms': 'Terms of Service',
  '/teamhub': 'TeamHub',
  '/teamhub/teams': 'Teams',
  '/teamhub/people': 'Person',
  '/teamhub/associates': 'Associates',
  '/teamhub/alumni': 'Alumni',
  '/teamhub/partners': 'Partners',
  '/teamhub/partners/university': 'University Partners',
  '/teamhub/founders': 'Founders',
  '/teamhub/search': 'Search',
  '/admin': 'Admin Dashboard',
  '/admin/login': 'Admin Login',
  '/admin/forgot-password': 'Forgot Password',
  '/admin/reset-password': 'Reset Password',
  '/admin/confirm-email': 'Confirm Email',
  '/admin/people': 'People',
  '/admin/people/new': 'Add Person',
  '/admin/teams': 'Teams Management',
  '/admin/groups': 'Groups Management',
  '/admin/admins': 'Admin Users',
  '/admin/audit-logs': 'Audit Logs',
  '/admin/change-password': 'Change Password',
  '/admin/guide': 'Admin Guide',
  '/admin/university-regions': 'University Regions',
  '/admin/university-countries': 'University Countries',
  '/admin/university-partners': 'University Partners',
};

const FALLBACK_TITLE = 'Page Not Found';

const MATCHER_KEYS = Object.keys(PATH_TITLES).sort((a, b) => b.length - a.length);

/** Resolves a pathname to its page title ("Page Not Found" when no route matches). */
export function resolvePageTitle(pathname: string): string {
  const path = pathname.length > 1 && pathname.endsWith('/') ? pathname.slice(0, -1) : pathname;
  const match = MATCHER_KEYS.find((key) => path === key || path.startsWith(`${key}/`));
  return match ? PATH_TITLES[match] : FALLBACK_TITLE;
}

/** Full document title for a pathname: "<Page Title> — <APP_NAME>". */
export function buildPageTitle(pathname: string): string {
  return `${resolvePageTitle(pathname)} — ${APP_NAME}`;
}
