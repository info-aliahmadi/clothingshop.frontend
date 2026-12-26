import '@(home)/globals.css';
import {ThemeProvider} from '@(home)/_components/theme-provider';
import NotFoundPage from '@(home)/_components/pages/not-found-page';
import CONFIG from '@root/config';
import {resolveThemeMode} from '@root/utils/resolver';

export default function GlobalNotFound() {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme={resolveThemeMode(CONFIG.DEFAULT_THEME)}
      enableSystem={false}
      disableTransitionOnChange={false}
    >
      <NotFoundPage />
    </ThemeProvider>
  );
}
