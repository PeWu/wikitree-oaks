/**
 * Unit tests for Lineage Matrix layout computation, XSS-safe SVG export,
 * Polish pluralization, and settings parsing.
 */
import { describe, expect, it } from 'vitest';
import { normalizeWikiTreePerson, type NormalizedWikiTreePerson } from 'wikitree-bridge';
import { renderMatrixToSvg } from './export.js';
import { getMessages } from './i18n.js';
import { buildLineageMatrixLayout } from './matrix-model.js';
import { buildSettingsSchema, parseSettings } from './settings.js';

function makeFamilyPeople(): Map<string, NormalizedWikiTreePerson> {
  const jan = normalizeWikiTreePerson({
    Id: 1,
    Name: 'I1',
    FirstName: 'Jan',
    LastNameAtBirth: 'Kowalski',
    Gender: 'Male',
    BirthDate: '1900-01-01',
    DeathDate: '1975-05-05',
    Spouses: {
      '2': {
        Id: 2,
        Name: 'I2',
        FirstName: 'Maria',
        LastNameAtBirth: 'Nowak',
        Gender: 'Female',
        marriage_date: '1925-06-10',
      },
      '3': {
        Id: 3,
        Name: 'I3',
        FirstName: 'Zofia',
        LastNameAtBirth: 'Wiśniewska',
        Gender: 'Female',
        marriage_date: '1940-04-12',
      },
    },
  });
  const maria = normalizeWikiTreePerson({
    Id: 2,
    Name: 'I2',
    FirstName: 'Maria',
    LastNameAtBirth: 'Nowak',
    Gender: 'Female',
    BirthDate: '1904-02-02',
  });
  const zofia = normalizeWikiTreePerson({
    Id: 3,
    Name: 'I3',
    FirstName: 'Zofia',
    LastNameAtBirth: 'Wiśniewska',
    Gender: 'Female',
    BirthDate: '1912-09-09',
  });
  const piotr = normalizeWikiTreePerson({
    Id: 4,
    Name: 'I4',
    FirstName: 'Piotr',
    LastNameAtBirth: 'Kowalski',
    Gender: 'Male',
    BirthDate: '1928-03-14',
    Father: 1,
    Mother: 2,
  });
  const anna = normalizeWikiTreePerson({
    Id: 5,
    Name: 'I5',
    FirstName: 'Anna <script>alert(1)</script>',
    LastNameAtBirth: 'Kowalska',
    Gender: 'Female',
    BirthDate: '1942-11-20',
    Father: 1,
    Mother: 3,
  });
  const marek = normalizeWikiTreePerson({
    Id: 6,
    Name: 'I6',
    FirstName: 'Marek',
    LastNameAtBirth: 'Kowalski',
    Gender: 'Male',
    BirthDate: '1955-08-01',
    Father: 4,
  });

  return new Map<string, NormalizedWikiTreePerson>([
    ['1', jan],
    ['2', maria],
    ['3', zofia],
    ['4', piotr],
    ['5', anna],
    ['6', marek],
  ]);
}

describe('Lineage Matrix layout & SVG export', () => {
  it('builds 3 generations with union columns, parent diamonds, spouse circles, and child stars', () => {
    const people = makeFamilyPeople();
    const layout = buildLineageMatrixLayout(people, '1', 5, getMessages('en'));

    expect(layout.generations.map(([g, list]) => [g, list.map((p) => p.Id)])).toEqual([
      [1, [1]],
      [2, [4, 5]],
      [3, [6]],
    ]);

    // Gen 1 + 2 union columns (Jan+Maria, Jan+Zofia) + Gen 2 + 1 union column (Piotr) + Gen 3
    expect(layout.columns.map((c) => c.type)).toEqual([
      'generation',
      'family',
      'family',
      'generation',
      'family',
      'generation',
    ]);

    const markers = [...layout.connectors.values()].filter((c) => c.kind);
    expect(markers.filter((m) => m.kind === 'parent')).toHaveLength(3);
    expect(markers.filter((m) => m.kind === 'spouse')).toHaveLength(2);
    expect(markers.filter((m) => m.kind === 'child')).toHaveLength(3);

    // Ancestor chain highlight for grandchild Marek (id 6) reaches Piotr (4) and Jan (1)
    expect(layout.parentLinks.get('6')?.parentId).toBe('4');
    expect(layout.parentLinks.get('4')?.parentId).toBe('1');
  });

  it('escapes untrusted XML/HTML characters safely in exported SVG', () => {
    const people = makeFamilyPeople();
    const layout = buildLineageMatrixLayout(people, '1', 5, getMessages('en'));
    const svg = renderMatrixToSvg(layout, people, {
      theme: 'light',
      showYears: true,
      compact: false,
      messages: getMessages('en'),
    });

    expect(svg).toContain('<svg ');
    expect(svg).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
    expect(svg).not.toContain('<script>');
    expect(svg).toContain('1900–1975');
    expect(svg).toContain('★');
  });

  it('parses settings and formats Polish plural counts accurately', () => {
    expect(parseSettings(undefined)).toEqual({ generations: 5, showYears: true, compact: false });
    expect(parseSettings({ generations: '8', showYears: false, compact: true })).toEqual({
      generations: 8,
      showYears: false,
      compact: true,
    });
    expect(parseSettings({ generations: '99' }).generations).toBe(5);

    expect(buildSettingsSchema('pl').sections[0]?.title).toBe('Macierz potomków');
    const pl = getMessages('pl');
    expect(pl.statusSummary(1, 1)).toBe('1 pokolenie · 1 osoba');
    expect(pl.statusSummary(3, 4)).toBe('3 pokolenia · 4 osoby');
    expect(pl.statusSummary(5, 12)).toBe('5 pokoleń · 12 osób');
  });
});

it.each([0, 1, 2])('separates unknown co-parents with %i recorded spouses', (n) => {
  const people = makeFamilyPeople();
  const root = people.get('1')!;
  root.Spouses = Object.fromEntries(Object.entries(root.Spouses!).slice(0, n));
  people.get('5')!.Mother = 0;
  if (!n) people.get('4')!.Mother = 0;
  const layout = buildLineageMatrixLayout(people, '1', 2, getMessages('en'));
  const unions = layout.columns.filter((c) => c.type === 'family');
  expect(unions.find((u) => !u.spouseId)?.children.map((c) => c.Id)).toEqual(n ? [5] : [4, 5]);
  if (n) expect(unions.find((u) => u.spouseId === '2')?.children.map((c) => c.Id)).toEqual([4]);
  expect([...layout.connectors.values()].some((c) => c.label?.includes('unknown co-parent'))).toBe(
    true,
  );
  const svg = renderMatrixToSvg(layout, people, {
    theme: 'light',
    messages: getMessages('en'),
    showYears: false,
    compact: false,
  });
  expect(svg).toContain('unknown co-parent');
  expect(svg.match(/★/g)).toHaveLength(2);
});

it('resolves all 15 locales cleanly with exact key parity against English', async () => {
  const { CATALOG, SUPPORTED_LOCALES } = await import('./i18n.js');
  const en = CATALOG.en;
  const enKeys = Object.keys(en).sort();
  expect(SUPPORTED_LOCALES).toHaveLength(15);
  for (const loc of SUPPORTED_LOCALES) {
    const bundle = getMessages(loc);
    expect(bundle.lang).toBe(loc);
    expect(Object.keys(bundle).sort()).toEqual(enKeys);
    for (const key of enKeys) {
      expect(typeof (bundle as unknown as Record<string, unknown>)[key]).toBe(
        typeof (en as unknown as Record<string, unknown>)[key],
      );
    }
    expect(buildSettingsSchema(loc).sections[0]?.title).toBe(bundle.title);
    expect(bundle.statusSummary(2, 5).length).toBeGreaterThan(0);
  }
  expect(getMessages('cs_CZ.UTF-8').lang).toBe('cs');
  expect(getMessages('xx-YY').lang).toBe('en');
  expect(getMessages(undefined).lang).toBe('en');
});
