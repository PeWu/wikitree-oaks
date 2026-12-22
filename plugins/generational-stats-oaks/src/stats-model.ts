/**
 * Pure demographic computation engine for Generational Statistics, ported from
 * WikiTree's `views/stats/stats.js` and `views/shared/Utils.js`.
 */
import type { NormalizedWikiTreePerson } from 'wikitree-bridge';
import type { StatsMessages } from './i18n.js';

export type StatsMode = 'ancestors' | 'descendants';
export type GenderFilter = '' | 'Male' | 'Female';

export interface AdjustedDate {
  date: string; // YYYY-MM-DD or 0000-00-00
  annotation: string; // "", "~", "<", ">", "<~", ">~"
  display: string;
}

export interface AnnotatedAge {
  age: number | null;
  annotation: string;
  annotatedAge: string;
  sortValue: number;
}

export interface StatsPersonEntry {
  person: NormalizedWikiTreePerson;
  displayName: string;
  oaksId: string;
  isDirectAncestor: boolean;
  isDuplicate: boolean;
  birth: AdjustedDate;
  marriage: AdjustedDate;
  death: AdjustedDate;
  ageAtMarriage: AnnotatedAge;
  ageAtDeath: AnnotatedAge;
  childrenCount: number;
  siblingsCount: number;
}

export interface GenerationRowStats {
  degree: number;
  generationNumber: number;
  relationLabel: string;
  profileCount: number;
  uniqueCount: number;
  expectedCount: number;
  withBirthYear: number;
  earliestBirthYear: number | null;
  latestBirthYear: number | null;
  avgBirthYear: number | null;
  avgMarriageAge: number | null;
  genLength: number | null;
  avgLifespan: number | null;
  avgChildren: number | null;
  avgSiblings: number | null;
  people: StatsPersonEntry[];
}

export interface OldestRecord {
  displayName: string;
  oaksId: string;
  age: AnnotatedAge;
}

export interface StatsReport {
  rootName: string;
  rootOaksId: string;
  mode: StatsMode;
  gender: GenderFilter;
  includeSiblings: boolean;
  rows: GenerationRowStats[];
  overallAvgGenLength: number | null;
  overallAvgLifespan: number | null;
  oldestOverall: OldestRecord | null;
  oldestMale: OldestRecord | null;
  oldestFemale: OldestRecord | null;
}

export interface ComputeStatsOptions {
  incompleteRelatives?: boolean;
  people: ReadonlyMap<number, NormalizedWikiTreePerson>;
  rootNumericId: number;
  maxGenerations: number;
  mode: StatsMode;
  gender: GenderFilter;
  includeSiblings: boolean;
  messages: StatsMessages;
}

const ANNOTATIONS = ['', '<', '>', '~', '<~', '>~'] as const;
const DIFF_MATRIX: readonly (readonly string[])[] = [
  ['', '<', '>', '~', '<~', '>~'],
  ['>', '~', '>', '>~', '~', '>~'],
  ['<', '<', '~', '<~', '<~', '~'],
  ['~', '<~', '>~', '~', '<~', '>~'],
  ['>~', '~', '>~', '>~', '~', '>~'],
  ['<~', '<~', '~', '<~', '<~', '~'],
];

/**
 * Normalizes a partial or uncertain WikiTree date (including decade fallbacks) into an
 * ISO midpoint date with certainty annotation (`""`, `"~"`, `"<"`, `">"`, `"<~"`, `">~"`).
 */
export function formAdjustedDate(date: string | undefined, decade = '', status = ''): AdjustedDate {
  let theDate = (date || '').trim() || '0000-00-00';
  let annotation = '';
  let display = theDate;

  if (theDate === '0000-00-00' || !/^\d{4}-\d{2}-\d{2}$/.test(theDate)) {
    const cleanDecade = (decade || '').trim();
    if (cleanDecade && cleanDecade !== 'unknown' && /^\d{3,4}0s$/.test(cleanDecade)) {
      theDate = cleanDecade.replace(/0s$/, '5-01-01');
      annotation = '~';
      display = cleanDecade;
    } else {
      return { date: '0000-00-00', annotation: '', display: '' };
    }
  }

  const bits = theDate.split('-');
  const yr = bits[0] ?? '0000';
  const mo = bits[1] ?? '00';
  const dy = bits[2] ?? '00';

  if (yr === '0000') {
    return { date: '0000-00-00', annotation: '', display: '' };
  }

  if (mo === '00') {
    theDate = `${yr}-07-02`;
    annotation = '~';
    display = yr;
  } else if (dy === '00') {
    theDate = `${yr}-${mo}-15`;
    annotation = '~';
    display = `${yr}-${mo}`;
  }

  if (status) {
    if ((status === 'certain' || status === '') && annotation !== '~') {
      annotation = '';
    } else if (status === 'guess') {
      annotation = '~';
    } else if (status === 'before') {
      annotation = `<${annotation}`;
    } else if (status === 'after') {
      annotation = `>${annotation}`;
    } else if (annotation !== '~') {
      annotation = '~';
    }
  }

  return { date: theDate, annotation, display: annotation + display };
}

/**
 * Finds the earliest dated marriage recorded across a person's spouses.
 */
function getEarliestMarriageDate(person: NormalizedWikiTreePerson): AdjustedDate {
  if (!person.Spouses) return { date: '0000-00-00', annotation: '', display: '' };

  let bestRaw = '0000-00-00';
  let bestStatus = '';
  let bestTime = Number.POSITIVE_INFINITY;

  for (const spouse of Object.values(person.Spouses)) {
    const raw =
      (typeof spouse.marriage_date === 'string' && spouse.marriage_date) ||
      (typeof (spouse as Record<string, unknown>).MarriageDate === 'string' &&
        String((spouse as Record<string, unknown>).MarriageDate)) ||
      '0000-00-00';
    const adj = formAdjustedDate(raw);
    if (adj.date === '0000-00-00') continue;
    const t = Date.parse(`${adj.date}T00:00:00Z`);
    if (Number.isFinite(t) && t < bestTime) {
      bestTime = t;
      bestRaw = raw;
      bestStatus = spouse.DataStatus?.MarriageDate ?? spouse.DataStatus?.marriage_date ?? '';
    }
  }

  return formAdjustedDate(bestRaw, '', bestStatus);
}

/**
 * Computes decimal years elapsed between two ISO dates, rejecting implausible outliers.
 */
function calculateDecimalAge(startIso: string, endIso: string): number | null {
  const s = Date.parse(`${startIso}T00:00:00Z`);
  const e = Date.parse(`${endIso}T00:00:00Z`);
  if (!Number.isFinite(s) || !Number.isFinite(e)) return null;
  const years = (e - s) / (365.2425 * 24 * 60 * 60 * 1000);
  if (years < 0 || years > 130) return null;
  return years;
}

/**
 * Propagates date-certainty annotations across a `end - start` interval.
 */
function statusOfDiff(startAnn: string, endAnn: string): string {
  const si = ANNOTATIONS.indexOf(startAnn as (typeof ANNOTATIONS)[number]);
  const ei = ANNOTATIONS.indexOf(endAnn as (typeof ANNOTATIONS)[number]);
  if (si >= 0 && ei >= 0) return DIFF_MATRIX[si]![ei]!;
  return '~';
}

/**
 * Computes an annotated age (with certainty prefix and stable sort key) at an event date.
 */
export function computeAgeAtEvent(birth: AdjustedDate, event: AdjustedDate): AnnotatedAge {
  if (birth.date === '0000-00-00' || event.date === '0000-00-00') {
    return { age: null, annotation: '', annotatedAge: '', sortValue: -9999 };
  }
  const age = calculateDecimalAge(birth.date, event.date);
  if (age === null) {
    return { age: null, annotation: '', annotatedAge: '', sortValue: -9999 };
  }
  // Feb 29 anniversaries fall on March 1 in non-leap years.
  const whole =
    Number(event.date.slice(0, 4)) -
    Number(birth.date.slice(0, 4)) -
    Number(event.date.slice(5) < birth.date.slice(5));
  const ann = statusOfDiff(birth.annotation, event.annotation);
  return {
    age,
    annotation: ann,
    annotatedAge: `${ann}${whole}`,
    sortValue: age,
  };
}

/**
 * Returns the rounded arithmetic mean of `values`, or `null` when empty.
 */
function meanRounded(values: number[]): number | null {
  if (values.length === 0) return null;
  const sum = values.reduce((acc, v) => acc + v, 0);
  return Math.round(sum / values.length);
}

/**
 * Resolves the preferred display name for a normalized WikiTree person.
 */
function personDisplayName(p: NormalizedWikiTreePerson): string {
  return (
    p.BirthName ||
    p.BirthNamePrivate ||
    p.ShortName ||
    p.LongNamePrivate ||
    p.Name ||
    `Profile ${p.Id}`
  );
}

/**
 * Computes per-generation demographic metrics, pedigree collapse counts, oldest relatives,
 * and overall averages for Ancestors or Descendants mode.
 */
export function computeGenerationalStats(options: ComputeStatsOptions): StatsReport {
  const { people, rootNumericId, maxGenerations, mode, gender, includeSiblings, messages } =
    options;
  const root = people.get(rootNumericId);
  const maxDegree = Math.max(0, maxGenerations - 1);

  if (!root) {
    return {
      rootName: String(rootNumericId),
      rootOaksId: String(rootNumericId),
      mode,
      gender,
      includeSiblings,
      rows: [],
      overallAvgGenLength: null,
      overallAvgLifespan: null,
      oldestOverall: null,
      oldestMale: null,
      oldestFemale: null,
    };
  }

  // Build parent -> children and sibling indices from all loaded profiles + nested maps
  const parentsByChild = new Map<number, Set<number>>();
  const childrenByParent = new Map<number, Set<number>>();
  const siblingsByPerson = new Map<number, Set<number>>();
  const linkChild = (parentId: number, childId: number) => {
    if (!parentId || !childId || parentId === childId) return;
    let set = childrenByParent.get(parentId);
    if (!set) {
      set = new Set();
      childrenByParent.set(parentId, set);
    }
    set.add(childId);
    const parents = parentsByChild.get(childId) ?? new Set<number>();
    parents.add(parentId);
    parentsByChild.set(childId, parents);
  };
  const linkSibling = (a: number, b: number) => {
    if (!a || !b || a === b) return;
    let sa = siblingsByPerson.get(a);
    if (!sa) {
      sa = new Set();
      siblingsByPerson.set(a, sa);
    }
    sa.add(b);
  };

  for (const p of people.values()) {
    if (p.Father) linkChild(p.Father, p.Id);
    if (p.Mother) linkChild(p.Mother, p.Id);
    if (p.Children) {
      for (const ch of Object.values(p.Children)) {
        if (ch.Id) linkChild(p.Id, ch.Id);
      }
    }
    if (p.Parents) {
      for (const par of Object.values(p.Parents)) {
        if (par.Id) linkChild(par.Id, p.Id);
      }
    }
    if (p.Siblings) {
      for (const sib of Object.values(p.Siblings)) {
        if (sib.Id) {
          linkSibling(p.Id, sib.Id);
          linkSibling(sib.Id, p.Id);
        }
      }
    }
  }
  // Avoid materialising every pair of siblings in broad families.
  function siblingsOf(id: number) {
    const siblings = new Set(siblingsByPerson.get(id));
    for (const parent of parentsByChild.get(id) ?? [])
      for (const child of childrenByParent.get(parent) ?? []) if (child !== id) siblings.add(child);
    return siblings;
  }

  // Track generation occurrences: personId -> Map<degree, occurrenceCount>
  const generationsByPerson = new Map<number, Map<number, number>>();
  const directAncestors = new Set<number>();

  const addGen = (pid: number, deg: number) => {
    let map = generationsByPerson.get(pid);
    if (!map) {
      map = new Map();
      generationsByPerson.set(pid, map);
    }
    map.set(deg, (map.get(deg) ?? 0) + 1);
  };

  let highestDegree = 0;

  if (mode === 'ancestors') {
    directAncestors.add(root.Id);
    addGen(root.Id, 0);
    // BFS allowing pedigree collapse counting (bounded by maxDegree, guarded against cycles)
    const queue: Array<{ id: number; degree: number; path: Set<number> }> = [
      { id: root.Id, degree: 0, path: new Set([root.Id]) },
    ];
    while (queue.length > 0) {
      const { id, degree, path } = queue.shift()!;
      if (degree >= maxDegree) continue;
      const p = people.get(id);
      if (!p) continue;
      const parentIds = [p.Father, p.Mother].filter((pid) => pid > 0 && people.has(pid));
      for (const parId of parentIds) {
        if (path.has(parId)) continue;
        const nextDeg = degree + 1;
        highestDegree = Math.max(highestDegree, nextDeg);
        directAncestors.add(parId);
        addGen(parId, nextDeg);
        const nextPath = new Set(path);
        nextPath.add(parId);
        queue.push({ id: parId, degree: nextDeg, path: nextPath });
      }
    }

    if (includeSiblings) {
      const ancestorSnapshot = [...directAncestors];
      for (const ancId of ancestorSnapshot) {
        const degs = generationsByPerson.get(ancId);
        if (!degs) continue;
        const sibs = siblingsOf(ancId);
        if (!sibs) continue;
        for (const sibId of sibs) {
          if (directAncestors.has(sibId) || !people.has(sibId)) continue;
          for (const deg of degs.keys()) {
            let map = generationsByPerson.get(sibId);
            if (!map) {
              map = new Map();
              generationsByPerson.set(sibId, map);
            }
            if (!map.has(deg)) map.set(deg, 1);
          }
        }
      }
    }
  } else {
    // Descendants BFS
    const visited = new Set<number>([root.Id]);
    addGen(root.Id, 0);
    const queue: Array<{ id: number; degree: number }> = [{ id: root.Id, degree: 0 }];
    while (queue.length > 0) {
      const { id, degree } = queue.shift()!;
      if (degree >= maxDegree) continue;
      const children = childrenByParent.get(id);
      if (!children) continue;
      for (const chId of children) {
        if (visited.has(chId) || !people.has(chId)) continue;
        visited.add(chId);
        const nextDeg = degree + 1;
        highestDegree = Math.max(highestDegree, nextDeg);
        addGen(chId, nextDeg);
        queue.push({ id: chId, degree: nextDeg });
      }
    }
  }

  // Precompute entry metrics per person
  const entryCache = new Map<number, StatsPersonEntry>();
  const getEntry = (p: NormalizedWikiTreePerson): StatsPersonEntry => {
    const cached = entryCache.get(p.Id);
    if (cached) return cached;
    const birth = formAdjustedDate(p.BirthDate, p.BirthDateDecade, p.DataStatus?.BirthDate);
    const death = formAdjustedDate(p.DeathDate, p.DeathDateDecade, p.DataStatus?.DeathDate);
    const marriage = getEarliestMarriageDate(p);
    const gens = generationsByPerson.get(p.Id);
    const totalOcc = gens ? [...gens.values()].reduce((a, b) => a + b, 0) : 1;
    const entry: StatsPersonEntry = {
      person: p,
      displayName: personDisplayName(p),
      oaksId: p.Name || String(p.Id),
      isDirectAncestor: directAncestors.has(p.Id),
      isDuplicate: totalOcc > 1,
      birth,
      marriage,
      death,
      ageAtMarriage: computeAgeAtEvent(birth, marriage),
      ageAtDeath: computeAgeAtEvent(birth, death),
      childrenCount: childrenByParent.get(p.Id)?.size ?? 0,
      siblingsCount: siblingsOf(p.Id).size,
    };
    entryCache.set(p.Id, entry);
    return entry;
  };

  let oldestOverall: OldestRecord | null = null;
  let oldestMale: OldestRecord | null = null;
  let oldestFemale: OldestRecord | null = null;

  const pooledLifespans = new Map<number, number>();
  const rows: GenerationRowStats[] = [];

  for (let deg = 0; deg <= highestDegree; deg++) {
    const genPeople: StatsPersonEntry[] = [];
    let profileCount = 0;
    const birthYears: number[] = [];
    const marriageAges: number[] = [];
    const lifespans: number[] = [];
    const childCounts: number[] = [];
    const siblingCounts: number[] = [];

    for (const [pid, degMap] of generationsByPerson) {
      const occ = degMap.get(deg);
      if (!occ) continue;
      const p = people.get(pid);
      if (!p) continue;
      if (gender && p.Gender !== gender && p.Id !== root.Id) continue;

      const entry = getEntry(p);
      genPeople.push(entry);
      profileCount += occ;

      const by =
        entry.birth.date !== '0000-00-00' ? Number.parseInt(entry.birth.date.slice(0, 4), 10) : NaN;
      if (Number.isFinite(by) && by > 0) {
        birthYears.push(by);
      }
      if (entry.ageAtMarriage.age !== null && entry.ageAtMarriage.age >= 10) {
        marriageAges.push(entry.ageAtMarriage.age);
      }
      if (entry.ageAtDeath.age !== null && entry.ageAtDeath.age >= 0) {
        lifespans.push(entry.ageAtDeath.age);
        pooledLifespans.set(p.Id, entry.ageAtDeath.age);
        const rec: OldestRecord = {
          displayName: entry.displayName,
          oaksId: entry.oaksId,
          age: entry.ageAtDeath,
        };
        if (!oldestOverall || rec.age.sortValue > oldestOverall.age.sortValue) {
          oldestOverall = rec;
        }
        if (p.Gender === 'Male' && (!oldestMale || rec.age.sortValue > oldestMale.age.sortValue)) {
          oldestMale = rec;
        }
        if (
          p.Gender === 'Female' &&
          (!oldestFemale || rec.age.sortValue > oldestFemale.age.sortValue)
        ) {
          oldestFemale = rec;
        }
      }

      if (mode === 'descendants' || entry.isDirectAncestor) {
        childCounts.push(entry.childrenCount);
      }
      siblingCounts.push(entry.siblingsCount);
    }

    birthYears.sort((a, b) => a - b);
    genPeople.sort((a, b) => a.birth.date.localeCompare(b.birth.date));

    const avgBirth = meanRounded(birthYears);

    rows.push({
      degree: deg,
      generationNumber: deg + 1,
      relationLabel: messages.relationName(deg, mode, includeSiblings),
      profileCount,
      uniqueCount: genPeople.length,
      expectedCount: Math.pow(2, deg),
      withBirthYear: birthYears.length,
      earliestBirthYear: birthYears.length > 0 ? birthYears[0]! : null,
      latestBirthYear: birthYears.length > 0 ? birthYears[birthYears.length - 1]! : null,
      avgBirthYear: avgBirth,
      avgMarriageAge: meanRounded(marriageAges),
      genLength: null,
      avgLifespan: meanRounded(lifespans),
      avgChildren:
        options.incompleteRelatives || (deg === 0 && mode === 'ancestors')
          ? null
          : meanRounded(childCounts),
      avgSiblings:
        options.incompleteRelatives || (deg === 0 && mode === 'descendants')
          ? null
          : meanRounded(siblingCounts),
      people: genPeople,
    });
  }

  // Compute generation lengths between consecutive generations
  const genLengths: number[] = [];

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i]!;

    if (i > 0) {
      const prev = rows[i - 1]!;
      if (prev.avgBirthYear !== null && row.avgBirthYear !== null) {
        const diff =
          mode === 'ancestors'
            ? prev.avgBirthYear - row.avgBirthYear
            : row.avgBirthYear - prev.avgBirthYear;
        if (diff > 0) {
          row.genLength = diff;
          genLengths.push(diff);
        }
      }
    }
  }

  return {
    rootName: personDisplayName(root),
    rootOaksId: root.Name || String(root.Id),
    mode,
    gender,
    includeSiblings,
    rows,
    overallAvgGenLength: meanRounded(genLengths),
    overallAvgLifespan: meanRounded([...pooledLifespans.values()]),
    oldestOverall,
    oldestMale,
    oldestFemale,
  };
}
