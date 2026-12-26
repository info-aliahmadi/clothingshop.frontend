'use client';

import * as React from 'react';
import {ThemeProvider as NextThemesProvider} from 'next-themes';

/**
 * next-themes injects an inline <script> for FOUC prevention. React 19 / Next 16
 * warn when that script is rendered as a client component child. Keep a normal
 * script on the server (so it runs in the HTML), and on the client mark it as
 * non-executable JSON so React does not treat it as a live script tag.
 */
export function ThemeProvider({
  children,
  ...props
}: React.ComponentProps<typeof NextThemesProvider>) {
  const scriptProps =
    typeof window === 'undefined'
      ? {suppressHydrationWarning: true}
      : ({
          type: 'application/json',
          suppressHydrationWarning: true,
        } as const);

  return (
    <NextThemesProvider {...props} scriptProps={scriptProps}>
      {children}
    </NextThemesProvider>
  );
}
