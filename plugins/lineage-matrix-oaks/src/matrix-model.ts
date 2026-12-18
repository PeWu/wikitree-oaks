/**
 * Pure orthogonal Lineage Matrix layout engine ported from WikiTree's
 * `views/lineageMatrix/LineageMatrixView.js`. Computes generations, interleaved union
 * columns, elbow connectors, markers, and hover lineage-path highlight groups.
 */
import type { NormalizedWikiTreePerson } from 'wikitree-bridge';
import type { Messages } from './i18n.js';

export type MatrixColumn =
  | {
      type: 'generation';
      generationNumber: number;
      people: NormalizedWikiTreePerson[];
    }
  | {
      type: 'family';
      generationNumber: number;
      person: NormalizedWikiTreePerson;
      spouseId: string;
      spouse: NormalizedWikiTreePerson | null;
      children: NormalizedWikiTreePerson[];
    };

export interface GenerationRowEntry {
  person: NormalizedWikiTreePerson;
  isSpouse: boolean;
  row: number;
}

export interface ConnectorCell {
  col: number;
  row: number;
  sides: Set<'top' | 'right' | 'bottom' | 'left'>;
  kind?: 'parent' | 'spouse' | 'child';
  personId?: string;
  label?: string;
}

export interface PersonHighlightGroup {
  keys: Set<string>;
  personIds: Set<string>;
}

export interface LineageMatrixLayout {
  rootId: string;
  generations: Array<[number, NormalizedWikiTreePerson[]]>;
  columns: MatrixColumn[];
  rowCount: number;
  rowsByGeneration: Map<number, GenerationRowEntry[]>;
  connectors: Map<string, ConnectorCell>;
  highlights: Map<string, PersonHighlightGroup>;
  parentLinks: Map<string, { parentId: string; keys: Set<string> }>;
  generationColumnIndex: Map<number, number>;
}

export interface SpouseEntry {
  id: string;
  person: NormalizedWikiTreePerson | null;
}

/**
 * Extracts a numeric birth year for chronological sorting, returning `MAX_SAFE_INTEGER`
 * when unknown so undated individuals sort after dated ones.
 */
export function extractBirthYear(
  person: Partial<NormalizedWikiTreePerson> | null | undefined,
): number {
  const raw = person?.BirthDate;
  if (!raw || raw.startsWith('0000')) return Number.MAX_SAFE_INTEGER;
  const year = Number.parseInt(raw, 10);
  return Number.isFinite(year) && year > 0 ? year : Number.MAX_SAFE_INTEGER;
}

/**
 * Formats a compact birth–death year span (e.g. `"1867–1934"`, `"1954–"`, `"–1890"`).
 */
export function formatShortYears(
  person: Partial<NormalizedWikiTreePerson> | null | undefined,
): string {
  const by = extractBirthYear(person);
  const bStr = by !== Number.MAX_SAFE_INTEGER ? String(by) : '';
  const dRaw = person?.DeathDate;
  const dy = dRaw && !dRaw.startsWith('0000') ? Number.parseInt(dRaw, 10) : NaN;
  const dStr = Number.isFinite(dy) && dy > 0 ? String(dy) : '';
  if (bStr && dStr) return `${bStr}–${dStr}`;
  if (bStr) return `${bStr}–`;
  if (dStr) return `–${dStr}`;
  return '';
}

/**
 * Returns the preferred short display label for a person ID from the loaded map.
 */
export function getPersonLabel(
  people: ReadonlyMap<string, NormalizedWikiTreePerson>,
  id: string,
): string {
  const person = people.get(String(id));
  return person?.ShortName || person?.LongNamePrivate || person?.Name || `Profile ${id}`;
}

/**
 * Computes a sortable marriage date key, placing undated marriages last.
 */
function marriageKey(spouse: NormalizedWikiTreePerson | null | undefined): string {
  const date = spouse?.marriage_date;
  return date && date !== '0000-00-00' ? date : '9999';
}

/**
 * Extracts and chronologically sorts all spouse entries recorded on a person.
 */
export function getSpouseEntries(
  person: NormalizedWikiTreePerson | null | undefined,
): SpouseEntry[] {
  if (!person?.Spouses) return [];
  const entries: SpouseEntry[] = [];
  for (const [key, spouse] of Object.entries(person.Spouses)) {
    const spouseId = spouse?.Id != null && spouse.Id > 0 ? spouse.Id : key;
    if (spouseId == null || String(spouseId) === String(person.Id)) continue;
    entries.push({
      id: String(spouseId),
      person: typeof spouse === 'object' ? spouse : null,
    });
  }
  return entries.sort((a, b) => marriageKey(a.person).localeCompare(marriageKey(b.person)));
}

/**
 * Finds and chronologically sorts all direct children of `parentId` present in `people`.
 */
function getChildrenOf(
  people: ReadonlyMap<string, NormalizedWikiTreePerson>,
  parentId: string,
): NormalizedWikiTreePerson[] {
  return [...people.values()]
    .filter(
      (person) =>
        String(person.Id) !== parentId &&
        (String(person.Father || '') === parentId || String(person.Mother || '') === parentId),
    )
    .sort(
      (a, b) =>
        extractBirthYear(a) - extractBirthYear(b) ||
        getPersonLabel(people, String(a.Id)).localeCompare(
          getPersonLabel(people, String(b.Id)),
          undefined,
          { sensitivity: 'base' },
        ),
    );
}

/**
 * Resolves all spouses of `person` (from explicit `Spouses` plus inferred co-parents in
 * the next generation).
 */
function getGenerationSpouses(
  people: ReadonlyMap<string, NormalizedWikiTreePerson>,
  person: NormalizedWikiTreePerson,
  nextGenerationPeople: NormalizedWikiTreePerson[],
): NormalizedWikiTreePerson[] {
  const spouses = new Map<string, NormalizedWikiTreePerson>();
  for (const { id, person: spouse } of getSpouseEntries(person)) {
    const resolved = people.get(id) ?? spouse;
    if (resolved) spouses.set(id, resolved);
  }
  const personId = String(person.Id);
  for (const child of nextGenerationPeople) {
    if (String(child.Father || '') !== personId && String(child.Mother || '') !== personId) {
      continue;
    }
    const spouseId =
      String(child.Father || '') === personId
        ? String(child.Mother || '')
        : String(child.Father || '');
    if (spouseId && spouseId !== '0' && spouseId !== personId && !spouses.has(spouseId)) {
      const resolved = people.get(spouseId);
      if (resolved) {
        spouses.set(spouseId, resolved);
      }
    }
  }
  return [...spouses.values()];
}

/**
 * Groups a person's next-generation children by co-parent union.
 */
function getUnions(
  people: ReadonlyMap<string, NormalizedWikiTreePerson>,
  person: NormalizedWikiTreePerson,
  nextGenerationPeople: NormalizedWikiTreePerson[],
  childIds: Set<string>,
): Array<{
  spouseId: string;
  spouse: NormalizedWikiTreePerson | null;
  children: NormalizedWikiTreePerson[];
}> {
  const personId = String(person.Id);
  const spouses = new Map<string, NormalizedWikiTreePerson | null>(
    getSpouseEntries(person).map((s) => [s.id, people.get(s.id) ?? s.person]),
  );
  const children = nextGenerationPeople.filter(
    (child) => String(child.Father || '') === personId || String(child.Mother || '') === personId,
  );

  for (const child of children) {
    const otherParent =
      String(child.Father || '') === personId
        ? String(child.Mother || '')
        : String(child.Father || '');
    if (otherParent && otherParent !== '0' && !spouses.has(otherParent)) {
      spouses.set(otherParent, people.get(otherParent) ?? null);
    }
  }

  const hasUnassignedChildren = children.some((child) => {
    const otherParent =
      String(child.Father || '') === personId
        ? String(child.Mother || '')
        : String(child.Father || '');
    return !otherParent || otherParent === '0';
  });

  if (children.length && (!spouses.size || (spouses.size > 1 && hasUnassignedChildren))) {
    spouses.set('', null);
  }

  return [...spouses].map(([spouseId, spouse]) => ({
    spouseId,
    spouse,
    children: children.filter((child) => {
      if (!childIds.has(String(child.Id))) return false;
      const otherParent =
        String(child.Father || '') === personId
          ? String(child.Mother || '')
          : String(child.Father || '');
      const validOther = otherParent && otherParent !== '0' ? otherParent : '';
      return validOther ? spouseId === validOther : !spouseId || spouses.size === 1;
    }),
  }));
}

/**
 * Computes the complete orthogonal Lineage Matrix layout (generations, union columns,
 * elbow connectors, diamonds/circles/stars, and hover lineage highlight sets).
 */
export function buildLineageMatrixLayout(
  people: ReadonlyMap<string, NormalizedWikiTreePerson>,
  rootId: string,
  maxGenerations: number,
  messages: Messages,
): LineageMatrixLayout {
  const generationsList: NormalizedWikiTreePerson[][] = [];
  const shown = new Set<string>([rootId]);
  const rootPerson = people.get(rootId);
  let currentGeneration: NormalizedWikiTreePerson[] = rootPerson ? [rootPerson] : [];

  while (currentGeneration.length && generationsList.length < maxGenerations) {
    generationsList.push(currentGeneration);
    if (generationsList.length >= maxGenerations) break;
    const nextGeneration: NormalizedWikiTreePerson[] = [];
    for (const person of currentGeneration) {
      for (const child of getChildrenOf(people, String(person.Id))) {
        const childId = String(child.Id);
        if (shown.has(childId)) continue;
        shown.add(childId);
        nextGeneration.push(child);
      }
    }
    nextGeneration.sort(
      (a, b) =>
        extractBirthYear(a) - extractBirthYear(b) ||
        getPersonLabel(people, String(a.Id)).localeCompare(
          getPersonLabel(people, String(b.Id)),
          undefined,
          { sensitivity: 'base' },
        ),
    );
    currentGeneration = nextGeneration;
  }

  const generations: Array<[number, NormalizedWikiTreePerson[]]> = generationsList.map(
    (genPeople, idx) => [idx + 1, genPeople],
  );

  const columns: MatrixColumn[] = [];
  const rowByPersonId = new Map<string, number>();
  const rowsByGeneration = new Map<number, GenerationRowEntry[]>();
  const spouseRowByUnion = new Map<string, number>();
  let nextRow = 1;

  for (const [generationNumber, generationPeople] of generations) {
    columns.push({ type: 'generation', generationNumber, people: generationPeople });
    const generationRows: GenerationRowEntry[] = [];
    const nextGenerationPeople = generations[generationNumber]?.[1] ?? [];

    for (const person of generationPeople) {
      const personId = String(person.Id);
      rowByPersonId.set(personId, nextRow);
      generationRows.push({ person, isSpouse: false, row: nextRow++ });

      for (const spouse of getGenerationSpouses(people, person, nextGenerationPeople)) {
        generationRows.push({ person: spouse, isSpouse: true, row: nextRow });
        spouseRowByUnion.set(`${person.Id}|${spouse.Id}`, nextRow);
        nextRow++;
      }
    }
    rowsByGeneration.set(generationNumber, generationRows);

    if (generationNumber < generations.length) {
      const childIds = new Set(nextGenerationPeople.map((p) => String(p.Id)));
      for (const person of generationPeople) {
        for (const union of getUnions(people, person, nextGenerationPeople, childIds).filter(
          (u) => u.children.length > 0,
        )) {
          columns.push({
            type: 'family',
            generationNumber,
            person,
            spouseId: union.spouseId,
            spouse: (union.spouseId ? people.get(union.spouseId) : null) ?? union.spouse,
            children: union.children,
          });
        }
      }
    }
  }

  const connectors = new Map<string, ConnectorCell>();
  const highlights = new Map<string, PersonHighlightGroup>();
  const parentLinks = new Map<string, { parentId: string; keys: Set<string> }>();
  const generationColumnIndex = new Map<number, number>();

  columns.forEach((column, colIdx) => {
    if (column.type === 'generation') {
      generationColumnIndex.set(column.generationNumber, colIdx);
    }
  });

  const connect = (
    col: number,
    row: number,
    ...sides: Array<'top' | 'right' | 'bottom' | 'left'>
  ) => {
    const key = `${col},${row}`;
    let cell = connectors.get(key);
    if (!cell) {
      cell = { col, row, sides: new Set() };
      connectors.set(key, cell);
    }
    for (const side of sides) cell.sides.add(side);
  };

  const setMarker = (
    col: number,
    row: number,
    marker: { kind: 'parent' | 'spouse' | 'child'; personId?: string; label: string },
  ) => {
    const key = `${col},${row}`;
    let cell = connectors.get(key);
    if (!cell) {
      cell = { col, row, sides: new Set() };
      connectors.set(key, cell);
    }
    cell.kind = marker.kind;
    cell.personId = marker.personId;
    cell.label = marker.label;
  };

  columns.forEach((column, colIdx) => {
    if (column.type !== 'family') return;
    const parentId = String(column.person.Id);
    const parentRow = rowByPersonId.get(parentId);
    const childColumn = generationColumnIndex.get(column.generationNumber + 1);
    if (parentRow == null || childColumn == null) return;

    const childRows = column.children
      .map((child) => rowByPersonId.get(String(child.Id)))
      .filter((r): r is number => r != null);
    if (childRows.length === 0) return;

    const lastRow = Math.max(...childRows);
    const genCol = generationColumnIndex.get(column.generationNumber) ?? 0;

    for (let col = genCol + 1; col < colIdx; col++) {
      connect(col, parentRow, 'bottom');
    }

    const spouseRow = spouseRowByUnion.get(`${column.person.Id}|${column.spouseId}`);
    const nextRows = rowsByGeneration.get(column.generationNumber + 1) ?? [];
    const columnEnd = Math.max(
      lastRow,
      nextRows.length ? nextRows[nextRows.length - 1]!.row : lastRow,
    );
    for (let row = parentRow; row <= columnEnd; row++) {
      connect(colIdx, row, 'right');
    }

    const parentName = getPersonLabel(people, parentId);
    const spouseName = column.spouse?.ShortName || messages.unknownSpouse;

    setMarker(colIdx, parentRow, {
      kind: 'parent',
      personId: parentId,
      label: `${parentName} & ${spouseName}`,
    });

    if (spouseRow != null) {
      setMarker(colIdx, spouseRow, {
        kind: 'spouse',
        label: `${column.spouse?.ShortName || messages.spouseLabel}`,
      });
    }

    let highlight = highlights.get(parentId);
    if (!highlight) {
      highlight = { keys: new Set(), personIds: new Set() };
      highlights.set(parentId, highlight);
    }
    for (let row = parentRow; row <= lastRow; row++) {
      highlight.keys.add(`${colIdx},${row}`);
    }
    for (let col = genCol + 1; col < colIdx; col++) {
      highlight.keys.add(`${col},${parentRow}`);
    }

    for (let i = 0; i < column.children.length; i++) {
      const child = column.children[i]!;
      const row = rowByPersonId.get(String(child.Id));
      if (row == null) continue;
      const keys = new Set<string>();
      for (let col = genCol + 1; col < colIdx; col++) keys.add(`${col},${parentRow}`);
      for (let r = parentRow; r <= row; r++) keys.add(`${colIdx},${r}`);
      for (let col = colIdx; col < childColumn; col++) {
        highlight.keys.add(`${col},${row}`);
        keys.add(`${col},${row}`);
        connect(col, row, 'bottom');
      }
      highlight.personIds.add(String(child.Id));
      parentLinks.set(String(child.Id), { parentId, keys });
      setMarker(colIdx, row, {
        kind: 'child',
        label: `${getPersonLabel(people, String(child.Id))}`,
      });
    }
  });

  return {
    rootId,
    generations,
    columns,
    rowCount: Math.max(0, nextRow - 1),
    rowsByGeneration,
    connectors,
    highlights,
    parentLinks,
    generationColumnIndex,
  };
}
