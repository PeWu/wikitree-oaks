/**
 * Shared locale resolution and pluralization helpers for WikiTree OAKS plugins.
 */

export const SUPPORTED_LOCALES = [
  'bg',
  'cs',
  'de',
  'en',
  'es',
  'fi',
  'fr',
  'hu',
  'it',
  'nl',
  'pl',
  'pt',
  'ru',
  'sv',
  'uk',
] as const;

export type SupportedLocale = (typeof SUPPORTED_LOCALES)[number];

const SUPPORTED_LOCALE_SET: ReadonlySet<string> = new Set(SUPPORTED_LOCALES);

/**
 * Extracts the primary language subtag from a BCP 47 / POSIX locale string
 * and returns a supported locale, falling back to `'en'`.
 */
export function resolveLocale(locale: string | undefined): SupportedLocale {
  const tag = locale
    ?.trim()
    .split(/[-_.@]/)[0]
    ?.toLowerCase();
  if (tag && SUPPORTED_LOCALE_SET.has(tag)) {
    return tag as SupportedLocale;
  }
  return 'en';
}

/** Polish pluralization for non-negative integers. */
export function pluralPl(n: number, one: string, few: string, many: string): string {
  if (n === 1) return one;
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
  return many;
}

/** Czech pluralization for non-negative integers. */
export function pluralCs(n: number, one: string, few: string, many: string): string {
  if (n === 1) return one;
  if (n >= 2 && n <= 4) return few;
  return many;
}

/** East Slavic (Russian, Ukrainian) pluralization for non-negative integers. */
export function pluralEastSlavic(n: number, one: string, few: string, many: string): string {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
  return many;
}
