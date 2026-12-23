import { useEffect } from 'react';

/** Sets the tab title while the calling page is shown, then restores the previous one. */
export const useDocumentTitle = (title: string) => {
  useEffect(() => {
    const previousTitle = document.title;
    document.title = title;
    return () => {
      document.title = previousTitle;
    };
  }, [title]);
};
