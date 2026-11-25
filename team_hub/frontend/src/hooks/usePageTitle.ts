import { useEffect } from 'react';

const APP_NAME = 'BM TeamHub';

/**
 * Sets the browser tab title for the current page.
 *
 * Usage: usePageTitle('Partners') → "Partners | BM TeamHub"
 * Pass null to use just the app name: "BM TeamHub"
 */
export function usePageTitle(pageName: string | null): void {
  useEffect(() => {
    document.title = pageName ? `${pageName} | ${APP_NAME}` : APP_NAME;
    return () => {
      document.title = APP_NAME;
    };
  }, [pageName]);
}
