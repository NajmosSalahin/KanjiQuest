import { useEffect } from 'react';

const SUFFIX = ' · Kanji Garden';

/** Keep document.title in sync with the current route. */
export function useDocumentTitle(title) {
  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.title = title ? `${title}${SUFFIX}` : 'Kanji Garden';
  }, [title]);
}
