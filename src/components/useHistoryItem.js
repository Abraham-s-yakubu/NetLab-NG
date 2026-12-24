import { useEffect, useState } from 'react';

/**
 * Which item of a list is open on a page. It is noted in history under `name`,
 * so the phone's back button returns to the list.
 */
export function useHistoryItem(name, items, page) {
  const fromHistory = () => {
    const id = window.history.state?.[name];
    return items.some((item) => item.id === id) ? id : null;
  };
  const [openId, setOpenId] = useState(fromHistory);

  useEffect(() => {
    const onHistory = () => setOpenId(fromHistory());
    window.addEventListener('popstate', onHistory);
    return () => window.removeEventListener('popstate', onHistory);
  });

  const open = (id) => {
    window.history.pushState({ [name]: id }, '', `#${page}`);
    setOpenId(id);
  };

  // Moving to the next item replaces this one, so back still leads to the list.
  const replace = (id) => {
    window.history.replaceState({ [name]: id }, '', `#${page}`);
    setOpenId(id);
  };

  const close = () => window.history.back();

  return { openId, open, replace, close };
}
