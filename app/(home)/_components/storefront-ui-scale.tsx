'use client';

import {useEffect} from 'react';

const STOREFRONT_UI_CLASS = 'storefront-ui';

/** Applies storefront rem scale on <html> while this layout is mounted. */
export function StorefrontUiScale() {
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add(STOREFRONT_UI_CLASS);
    return () => {
      root.classList.remove(STOREFRONT_UI_CLASS);
    };
  }, []);

  return null;
}
