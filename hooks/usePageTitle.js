import { useEffect } from 'react';
import { appSettings } from '../config/appSettings.js';

/**
 * Set document title for the current page. Use in page components.
 * @param {string} title - Page title (e.g. "Browse services"); app name is appended.
 */
export function usePageTitle(title) {
  useEffect(() => {
    const full = title ? `${title} · ${appSettings.appName}` : appSettings.appName;
    document.title = full;
    return () => {
      document.title = appSettings.appName;
    };
  }, [title]);
}
