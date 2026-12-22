/**
 * English and Polish localization catalogs for the Generational Statistics plugin UI.
 */

export interface StatsMessages {
  lang: 'en' | 'pl';
  title: string;
  ancestors: string;
  descendants: string;
  loading: string;
  emptyNoRoot: string;
  emptyError: (id: string) => string;
  summaryTitle: (rootName: string, modeLabel: string) => string;
  avgGenLength: string;
  avgLifespan: string;
  oldestRelative: string;
  oldestMale: string;
  oldestFemale: string;
  yearsOld: (age: string) => string;
  yearsUnit: string;
  colGen: string;
  colRelation: string;
  colProfiles: string;
  colWithBirth: string;
  colEarliest: string;
  colLatest: string;
  colAvgBirth: string;
  colAvgMarrAge: string;
  colGenLength: string;
  colAvgLifespan: string;
  colAvgChildren: string;
  colAvgSiblings: string;
  drilldownHint: string;
  closeDrilldown: string;
  drillColName: string;
  drillColBirth: string;
  drillColMarrAge: string;
  drillColMarriage: string;
  drillColDeathAge: string;
  drillColDeath: string;
  drillColChildren: string;
  drillColSiblings: string;
  focusPerson: string;
  relationName: (
    degree: number,
    mode: 'ancestors' | 'descendants',
    withSiblings: boolean,
  ) => string;
}

const EN: StatsMessages = {
  lang: 'en',
  title: 'Generational Statistics',
  ancestors: 'Ancestors',
  descendants: 'Descendants',
  loading: 'Calculating generational statistics…',
  emptyNoRoot: 'Select a person to compute generational statistics.',
  emptyError: (id) => `Unable to load profiles for ${id}.`,
  summaryTitle: (rootName, modeLabel) => `Statistics for ${rootName} (${modeLabel})`,
  avgGenLength: 'Avg. Generation Length',
  avgLifespan: 'Avg. Lifespan',
  oldestRelative: 'Oldest Relative',
  oldestMale: 'Oldest Male',
  oldestFemale: 'Oldest Female',
  yearsOld: (age) => `${age} yrs`,
  yearsUnit: 'yrs',
  colGen: 'Gen',
  colRelation: 'Relation',
  colProfiles: 'Profiles',
  colWithBirth: 'w/ Birth Yr',
  colEarliest: 'Earliest',
  colLatest: 'Latest',
  colAvgBirth: 'Avg Birth',
  colAvgMarrAge: 'Marr. Age',
  colGenLength: 'Gen Len',
  colAvgLifespan: 'Lifespan',
  colAvgChildren: 'Children',
  colAvgSiblings: 'Siblings',
  drilldownHint: 'Click a relation to inspect people in that generation.',
  closeDrilldown: 'Close',
  drillColName: 'Name',
  drillColBirth: 'Birth',
  drillColMarrAge: 'Marr. Age',
  drillColMarriage: 'Marriage',
  drillColDeathAge: 'Lifespan',
  drillColDeath: 'Death',
  drillColChildren: 'Children',
  drillColSiblings: 'Siblings',
  focusPerson: 'Set as root',
  relationName(degree, mode, withSiblings) {
    const sibSuffix = mode === 'ancestors' && withSiblings ? ' & siblings' : '';
    if (degree === 0) return mode === 'ancestors' && withSiblings ? 'Self & siblings' : 'Self';
    if (mode === 'ancestors') {
      if (degree === 1) return `Parents${sibSuffix}`;
      if (degree === 2) return `Grandparents${sibSuffix}`;
      if (degree === 3) return `Great-Grandparents${sibSuffix}`;
      return `${degree - 2}× Great-Grandparents${sibSuffix}`;
    }
    if (degree === 1) return 'Children';
    if (degree === 2) return 'Grandchildren';
    if (degree === 3) return 'Great-Grandchildren';
    return `${degree - 2}× Great-Grandchildren`;
  },
};

const PL: StatsMessages = {
  lang: 'pl',
  title: 'Statystyki pokoleniowe',
  ancestors: 'Przodkowie',
  descendants: 'Potomkowie',
  loading: 'Obliczanie statystyk pokoleniowych…',
  emptyNoRoot: 'Wybierz osobę, aby obliczyć statystyki pokoleniowe.',
  emptyError: (id) => `Nie udało się wczytać profili dla ${id}.`,
  summaryTitle: (rootName, modeLabel) => `Statystyki dla: ${rootName} (${modeLabel})`,
  avgGenLength: 'Śr. długość pokolenia',
  avgLifespan: 'Śr. długość życia',
  oldestRelative: 'Najstarsza osoba',
  oldestMale: 'Najstarszy mężczyzna',
  oldestFemale: 'Najstarsza kobieta',
  yearsOld: (age) => `${age} lat`,
  yearsUnit: 'lat',
  colGen: 'Pok.',
  colRelation: 'Relacja',
  colProfiles: 'Profile',
  colWithBirth: 'Z rokiem ur.',
  colEarliest: 'Najwcz. ur.',
  colLatest: 'Najpóźn. ur.',
  colAvgBirth: 'Śr. rok ur.',
  colAvgMarrAge: 'Śr. wiek śl.',
  colGenLength: 'Dł. pokol.',
  colAvgLifespan: 'Śr. życie',
  colAvgChildren: 'Śr. dzieci',
  colAvgSiblings: 'Śr. rodz.',
  drilldownHint: 'Kliknij relację, aby zobaczyć osoby w danym pokoleniu.',
  closeDrilldown: 'Zamknij',
  drillColName: 'Osoba',
  drillColBirth: 'Urodzenie',
  drillColMarrAge: 'Wiek śl.',
  drillColMarriage: 'Ślub',
  drillColDeathAge: 'Wiek',
  drillColDeath: 'Śmierć',
  drillColChildren: 'Dzieci',
  drillColSiblings: 'Rodz.',
  focusPerson: 'Ustaw jako korzeń',
  relationName(degree, mode, withSiblings) {
    const sibSuffix = mode === 'ancestors' && withSiblings ? ' i rodzeństwo' : '';
    if (degree === 0)
      return mode === 'ancestors' && withSiblings ? 'Osoba główna i rodzeństwo' : 'Osoba główna';
    if (mode === 'ancestors') {
      if (degree === 1) return `Rodzice${sibSuffix}`;
      if (degree === 2) return `Dziadkowie${sibSuffix}`;
      if (degree === 3) return `Pradziadkowie${sibSuffix}`;
      return `${degree - 2}× Pradziadkowie${sibSuffix}`;
    }
    if (degree === 1) return 'Dzieci';
    if (degree === 2) return 'Wnuki';
    if (degree === 3) return 'Prawnuki';
    return `${degree - 2}× Prawnuki`;
  },
};

/**
 * Returns the localized message bundle for the given BCP 47 locale tag,
 * falling back to English for unsupported locales.
 */
export function getMessages(locale: string | undefined): StatsMessages {
  return (locale ?? 'en').toLowerCase().startsWith('pl') ? PL : EN;
}
