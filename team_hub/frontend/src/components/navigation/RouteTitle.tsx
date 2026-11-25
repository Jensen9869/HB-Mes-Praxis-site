import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { buildPageTitle } from '../../lib/pageTitles';

/**
 * Sets document.title from the path→title map on every route change.
 *
 * IMPORTANT: mount this AFTER <Routes> so its effect runs after any
 * per-page usePageTitle effect and the map stays authoritative
 * (e.g. "/admin" → "Admin Dashboard — BM TeamHub").
 */
export function RouteTitle() {
  const { pathname } = useLocation();

  useEffect(() => {
    document.title = buildPageTitle(pathname);
  }, [pathname]);

  return null;
}

export default RouteTitle;
