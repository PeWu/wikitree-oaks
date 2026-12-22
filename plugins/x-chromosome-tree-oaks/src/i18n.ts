/**
 * Localized UI messages for `x-chromosome-tree-oaks` (English & Polish).
 */

export interface XTreeMessages {
  lang: 'en' | 'pl';
  title: string;
  randomizeBtn: string;
  loading: string;
  emptyNoRoot: string;
  emptyError: (id: string) => string;
  headingProbability: (name: string) => string;
  headingRandom: (name: string) => string;
  subtitleProbability: string;
  subtitleRandom: string;
  unknownAncestor: string;
  bornPrefix: string;
  diedPrefix: string;
  setAsRoot: string;
  closeDetail: string;
  ahnenLabel: (n: number) => string;
  zoomIn: string;
  zoomOut: string;
  zoomReset: string;
  zoomFit: string;
  legendMaternal: string;
  legendPaternal: string;
  legendRecombination: string;
}

const EN: XTreeMessages = {
  lang: 'en',
  title: 'X-Chromosome Tree',
  randomizeBtn: 'Randomize',
  loading: 'Building X-chromosome inheritance tree…',
  emptyNoRoot: 'Select a person to display their X-Chromosome Tree.',
  emptyError: (id) => `Unable to load ancestor data for profile ${id}.`,
  headingProbability: (name) => `X-Chromosome Probability Tree for ${name}`,
  headingRandom: (name) => `X-Chromosome Random Simulation for ${name}`,
  subtitleProbability:
    'Theoretical X-chromosome shares (50/50 maternal recombination per generation; fathers pass their X intact to daughters only).',
  subtitleRandom:
    'Simulated random X-chromosome inheritance path. Red ticks mark simulated maternal recombination crossovers.',
  unknownAncestor: 'Unknown',
  bornPrefix: 'b.',
  diedPrefix: 'd.',
  setAsRoot: 'Show chart for this person',
  closeDetail: 'Close',
  ahnenLabel: (n) => `Ahnentafel #${n}`,
  zoomIn: 'Zoom in',
  zoomOut: 'Zoom out',
  zoomReset: 'Reset zoom (100%)',
  zoomFit: 'Fit to view',
  legendMaternal: 'Maternal X (recombines)',
  legendPaternal: 'Paternal X (intact)',
  legendRecombination: 'Crossover point',
};

const PL: XTreeMessages = {
  lang: 'pl',
  title: 'Drzewo chromosomu X',
  randomizeBtn: 'Losuj ponownie',
  loading: 'Budowanie drzewa dziedziczenia chromosomu X…',
  emptyNoRoot: 'Wybierz osobę, aby wyświetlić drzewo chromosomu X.',
  emptyError: (id) => `Nie udało się wczytać przodków dla profilu ${id}.`,
  headingProbability: (name) => `Drzewo prawdopodobieństwa chromosomu X: ${name}`,
  headingRandom: (name) => `Symulacja dziedziczenia chromosomu X: ${name}`,
  subtitleProbability:
    'Teoretyczny udział chromosomu X (rekombinacja 50/50 u matki w każdym pokoleniu; ojciec przekazuje swój X bez zmian wyłącznie córkom).',
  subtitleRandom:
    'Losowa symulacja dziedziczenia chromosomu X. Czerwone kreski oznaczają punkty rekombinacji.',
  unknownAncestor: 'Nieznany',
  bornPrefix: 'ur.',
  diedPrefix: 'zm.',
  setAsRoot: 'Ustaw jako osobę główną',
  closeDetail: 'Zamknij',
  ahnenLabel: (n) => `Ahnentafel #${n}`,
  zoomIn: 'Powiększ',
  zoomOut: 'Pomniejsz',
  zoomReset: 'Przywróć 100%',
  zoomFit: 'Dopasuj widok',
  legendMaternal: 'Chromosom X matki (rekombinacja)',
  legendPaternal: 'Chromosom X ojca (w całości)',
  legendRecombination: 'Punkt rekombinacji',
};

/** Returns localized UI messages for the given BCP-47 locale tag. */
export function getMessages(locale: string | undefined): XTreeMessages {
  return (locale ?? 'en').toLowerCase().startsWith('pl') ? PL : EN;
}
