/**
 * English and Polish localization catalogs for the Surnames List plugin UI.
 */

export interface SurnamesMessages {
  lang: 'en' | 'pl';
  title: string;
  paternal: string;
  maternal: string;
  loading: string;
  emptyNoRoot: string;
  emptyError: (id: string) => string;
  summary: (uniqueCount: number, knownAncestors: number) => string;
  genLabel: (gen: number) => string;
  uniqueSurnamesLabel: string;
  heading: (name: string) => string;
  focusHint: string;
}

/**
 * Selects the grammatically correct Polish noun form for a non-negative integer count.
 */
function pluralPl(n: number, one: string, few: string, many: string): string {
  if (n === 1) return one;
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
  return many;
}

const EN: SurnamesMessages = {
  lang: 'en',
  title: 'Ancestor Surnames',
  paternal: 'Paternal',
  maternal: 'Maternal',
  loading: 'Gathering ancestor surnames…',
  emptyNoRoot: 'Select a person to display their ancestor surnames.',
  emptyError: (id) => `Unable to load ancestors for profile ${id}.`,
  summary: (u, k) =>
    `${u} unique ${u === 1 ? 'surname' : 'surnames'} · ${k} known ${k === 1 ? 'profile' : 'profiles'}`,
  genLabel: (g) => (g === 0 ? 'Root' : `Gen ${g}`),
  uniqueSurnamesLabel: 'Unique surnames:',
  heading: (name) => `Ancestor Surnames for ${name}`,
  focusHint: 'Click to select · double-click to set as root',
};

const PL: SurnamesMessages = {
  lang: 'pl',
  title: 'Nazwiska przodków',
  paternal: 'Ze strony ojca',
  maternal: 'Ze strony matki',
  loading: 'Zbieranie nazwisk przodków…',
  emptyNoRoot: 'Wybierz osobę, aby wyświetlić nazwiska jej przodków.',
  emptyError: (id) => `Nie udało się wczytać przodków dla profilu ${id}.`,
  summary: (u, k) =>
    `${u} ${pluralPl(u, 'unikalne nazwisko', 'unikalne nazwiska', 'unikalnych nazwisk')} · ${k} ${pluralPl(k, 'znany profil', 'znane profile', 'znanych profili')}`,
  genLabel: (g) => (g === 0 ? 'Korzeń' : `Pok. ${g}`),
  uniqueSurnamesLabel: 'Unikalne nazwiska:',
  heading: (name) => `Nazwiska przodków: ${name}`,
  focusHint: 'Kliknij, aby zaznaczyć · kliknij dwukrotnie, aby ustawić jako korzeń',
};

/**
 * Returns the localized message bundle for the given BCP 47 locale tag,
 * falling back to English for unsupported locales.
 */
export function getMessages(locale: string | undefined): SurnamesMessages {
  return (locale ?? 'en').toLowerCase().startsWith('pl') ? PL : EN;
}
