import CONFIG from '@root/config';

/** Brand name for the active locale; falls back to the Latin name. */
export function appNameForLocale(locale?: string | null): string {
  if (locale) {
    const name = CONFIG.APP_NAME_BY_LOCALE[locale];
    if (name) return name;
  }
  return CONFIG.APP_NAME;
}
