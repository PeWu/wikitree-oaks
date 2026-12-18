/**
 * Pure paternal/maternal ancestor surname model ported from WikiTree's
 * `views/surnames/surnames.js`. Splits generations into father's and mother's
 * sides, tracks first-appearance uniqueness, and trims empty trailing generations.
 */
import type { NormalizedWikiTreePerson } from 'wikitree-bridge';

export interface SurnameSlot {
  person: NormalizedWikiTreePerson | null;
  surname: string;
  normalizedKey: string;
  oaksId: string | null;
  displayName: string;
  isNew: boolean;
  generation: number;
}

export interface SurnameGenerationRow {
  generation: number;
  paternal: SurnameSlot[];
  maternal: SurnameSlot[];
  hasAnyKnown: boolean;
}

export interface SurnamesModel {
  rootName: string;
  rootSlot: SurnameSlot;
  rows: SurnameGenerationRow[];
  uniqueSurnames: Array<{
    surname: string;
    normalizedKey: string;
    count: number;
    firstGen: number;
  }>;
  knownCount: number;
}

/**
 * Extracts the birth (or current) surname for display, falling back to ShortName/Name.
 */
function extractSurname(p: NormalizedWikiTreePerson | null): string {
  if (!p) return '';
  return (p.LastNameAtBirth || p.LastNameCurrent || '').trim() || p.ShortName || p.Name;
}

/**
 * Computes the paternal/maternal ancestor surname generations, matching
 * `wikitree-dynamic-tree/views/surnames/surnames.js` semantics while trimming
 * completely empty trailing generations automatically.
 */
export function buildSurnamesModel(
  people: ReadonlyMap<number, NormalizedWikiTreePerson>,
  rootNumericId: number,
  maxGeneration: number,
): SurnamesModel {
  const root = people.get(rootNumericId) ?? null;
  const seen = new Map<string, { surname: string; count: number; firstGen: number }>();

  const registerSlot = (p: NormalizedWikiTreePerson | null, generation: number): SurnameSlot => {
    if (!p) {
      return {
        person: null,
        surname: '[?]',
        normalizedKey: '',
        oaksId: null,
        displayName: '',
        isNew: false,
        generation,
      };
    }
    const surname = extractSurname(p);
    const normalizedKey = surname.toLocaleLowerCase();
    const existing = seen.get(normalizedKey);
    const isNew = !existing && Boolean(normalizedKey);
    if (normalizedKey) {
      if (existing) {
        existing.count += 1;
      } else {
        seen.set(normalizedKey, { surname, count: 1, firstGen: generation });
      }
    }
    return {
      person: p,
      surname,
      normalizedKey,
      oaksId: p.Name || String(p.Id),
      displayName: p.ShortName || p.LongNamePrivate || p.Name,
      isNew,
      generation,
    };
  };

  let knownCount = root ? 1 : 0;
  const rootSlot = registerSlot(root, 0);

  const getParent = (p: NormalizedWikiTreePerson | null, field: 'Father' | 'Mother') => {
    if (!p) return null;
    const pid = p[field];
    return pid > 0 ? (people.get(pid) ?? null) : null;
  };

  const rows: SurnameGenerationRow[] = [];
  let paternal: Array<NormalizedWikiTreePerson | null> = [getParent(root, 'Father')];
  let maternal: Array<NormalizedWikiTreePerson | null> = [getParent(root, 'Mother')];

  for (let gen = 1; gen <= maxGeneration; gen++) {
    const hasAnyKnown = paternal.some(Boolean) || maternal.some(Boolean);
    if (!hasAnyKnown) break;

    const patSlots: SurnameSlot[] = [];
    const nextPat: Array<NormalizedWikiTreePerson | null> = [];
    for (const p of paternal) {
      if (p) knownCount++;
      patSlots.push(registerSlot(p, gen));
      nextPat.push(getParent(p, 'Father'), getParent(p, 'Mother'));
    }

    const matSlots: SurnameSlot[] = [];
    const nextMat: Array<NormalizedWikiTreePerson | null> = [];
    for (const p of maternal) {
      if (p) knownCount++;
      matSlots.push(registerSlot(p, gen));
      nextMat.push(getParent(p, 'Father'), getParent(p, 'Mother'));
    }

    rows.push({ generation: gen, paternal: patSlots, maternal: matSlots, hasAnyKnown });
    paternal = nextPat;
    maternal = nextMat;
  }

  const uniqueSurnames = [...seen.entries()]
    .map(([normalizedKey, info]) => ({ normalizedKey, ...info }))
    .sort((a, b) => a.firstGen - b.firstGen || a.surname.localeCompare(b.surname));

  return {
    rootName: root?.ShortName || root?.LongNamePrivate || root?.Name || String(rootNumericId),
    rootSlot,
    rows,
    uniqueSurnames,
    knownCount,
  };
}
