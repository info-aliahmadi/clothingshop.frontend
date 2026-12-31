import type { ReactNode } from 'react';
import SettingsNavigation from './_components/SettingsNavigation';

export default function SettingsLayout({children}: {children: ReactNode}) {
  return <SettingsNavigation>{children}</SettingsNavigation>;
}
