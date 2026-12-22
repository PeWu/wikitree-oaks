/**
 * English and Polish localization catalogs for the Lineage Matrix plugin UI.
 */

export type SupportedLocale = 'en' | 'pl';

export interface Messages {
  lang: 'en' | 'pl';
  title: string;
  loading: string;
  loadingGenerations: (n: number) => string;
  statusSummary: (generations: number, people: number) => string;
  emptyNoRoot: string;
  emptyLoadError: (id: string) => string;
  warningSpouses: string;
  noDescendantsHint: string;
  jumpToFather: (name: string) => string;
  jumpToMother: (name: string) => string;
  makeRootTitle: string;
  focusPersonTitle: string;
  unknownSpouse: string;
  spouseLabel: string;
  genderMale: string;
  genderFemale: string;
  genderUnknown: string;
  legendParent: string;
  legendSpouse: string;
  legendChild: string;
  zoomIn: string;
  zoomOut: string;
  zoomFit: string;
  zoomReset: string;
  generationHeader: (n: number) => string;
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

const EN: Messages = {
  lang: 'en',
  title: 'Lineage Matrix',
  loading: 'Loading family matrix…',
  loadingGenerations: (n) => `Loading ${n} generations…`,
  statusSummary: (g, p) =>
    `${g} ${g === 1 ? 'generation' : 'generations'} · ${p} ${p === 1 ? 'person' : 'people'}`,
  emptyNoRoot: 'Select a person to display their Lineage Matrix.',
  emptyLoadError: (id) => `Unable to load family data for profile ${id}.`,
  warningSpouses: 'Some spouse profiles could not be loaded.',
  noDescendantsHint: 'No descendants recorded for this person.',
  jumpToFather: (name) => `↑ Father: ${name}`,
  jumpToMother: (name) => `↑ Mother: ${name}`,
  makeRootTitle: 'Make this person the starting point',
  focusPersonTitle: 'Set as root person',
  unknownSpouse: 'an unknown co-parent',
  spouseLabel: 'Spouse',
  genderMale: 'Male',
  genderFemale: 'Female',
  genderUnknown: 'Gender not specified',
  legendParent: 'Parent',
  legendSpouse: 'Spouse',
  legendChild: 'Child',
  zoomIn: 'Zoom in',
  zoomOut: 'Zoom out',
  zoomFit: 'Fit to view',
  zoomReset: 'Reset zoom',
  generationHeader: (n) => `Gen ${n}`,
};

const PL: Messages = {
  lang: 'pl',
  title: 'Macierz potomków',
  loading: 'Wczytywanie macierzy rodziny…',
  loadingGenerations: (n) => `Wczytywanie ${n} pokoleń…`,
  statusSummary: (g, p) =>
    `${g} ${pluralPl(g, 'pokolenie', 'pokolenia', 'pokoleń')} · ${p} ${pluralPl(p, 'osoba', 'osoby', 'osób')}`,
  emptyNoRoot: 'Wybierz osobę, aby wyświetlić macierz potomków.',
  emptyLoadError: (id) => `Nie udało się wczytać danych rodziny dla profilu ${id}.`,
  warningSpouses: 'Nie udało się wczytać części profili małżonków.',
  noDescendantsHint: 'Brak zapisanych potomków dla tej osoby.',
  jumpToFather: (name) => `↑ Ojciec: ${name}`,
  jumpToMother: (name) => `↑ Matka: ${name}`,
  makeRootTitle: 'Ustaw tę osobę jako punkt początkowy',
  focusPersonTitle: 'Ustaw jako osobę główną',
  unknownSpouse: 'nieznany drugi rodzic',
  spouseLabel: 'Małżonek',
  genderMale: 'Mężczyzna',
  genderFemale: 'Kobieta',
  genderUnknown: 'Nieznana płeć',
  legendParent: 'Rodzic',
  legendSpouse: 'Małżonek',
  legendChild: 'Dziecko',
  zoomIn: 'Powiększ',
  zoomOut: 'Pomniejsz',
  zoomFit: 'Dopasuj widok',
  zoomReset: 'Resetuj powiększenie',
  generationHeader: (n) => `Pok. ${n}`,
};

/**
 * Returns the localized message bundle for the given BCP 47 locale tag,
 * falling back to English for unsupported locales.
 */
export function getMessages(locale: string | undefined): Messages {
  const norm = (locale ?? 'en').toLowerCase();
  if (norm.startsWith('pl')) return PL;
  return EN;
}
