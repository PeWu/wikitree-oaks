/**
 * Unit tests for Surnames List paternal/maternal splitting, multi-line XSS-safe SVG
 * export, Polish pluralization, and settings parsing.
 */
import { describe, expect, it } from 'vitest';
import { normalizeWikiTreePerson, type NormalizedWikiTreePerson } from 'wikitree-bridge';
import { renderSurnamesToSvg } from './export.js';
import { getMessages } from './i18n.js';
import { buildSettingsSchema, parseSettings } from './settings.js';
import { buildSurnamesModel } from './surnames-model.js';

describe('Surnames List', () => {
  it('splits paternal/maternal generations and marks first occurrences vs repeats', () => {
    const people = new Map<number, NormalizedWikiTreePerson>([
      [
        1,
        normalizeWikiTreePerson({
          Id: 1,
          Name: 'I1',
          FirstName: 'Łukasz',
          LastNameAtBirth: 'Kowalski',
          Father: 2,
          Mother: 3,
        }),
      ],
      [
        2,
        normalizeWikiTreePerson({
          Id: 2,
          Name: 'I2',
          FirstName: 'Piotr',
          LastNameAtBirth: 'Kowalski',
          Father: 4,
          Mother: 5,
        }),
      ],
      [
        3,
        normalizeWikiTreePerson({ Id: 3, Name: 'I3', FirstName: 'Anna', LastNameAtBirth: 'Nowak' }),
      ],
      [
        4,
        normalizeWikiTreePerson({
          Id: 4,
          Name: 'I4',
          FirstName: 'Jan',
          LastNameAtBirth: 'Kowalski',
        }),
      ],
      [
        5,
        normalizeWikiTreePerson({
          Id: 5,
          Name: 'I5',
          FirstName: 'Maria',
          LastNameAtBirth: 'Żółć <script>',
        }),
      ],
    ]);

    const model = buildSurnamesModel(people, 1, 6);
    expect(model.rootSlot.isNew).toBe(true);
    expect(model.rows).toHaveLength(2);
    expect(model.rows[0]?.paternal[0]?.isNew).toBe(false); // Kowalski already seen on root
    expect(model.rows[0]?.maternal[0]?.isNew).toBe(true); // Nowak is new
    expect(model.rows[1]?.paternal[1]?.isNew).toBe(true); // Żółć is new
    expect(model.uniqueSurnames.map((u) => u.surname)).toEqual([
      'Kowalski',
      'Nowak',
      'Żółć <script>',
    ]);

    const svg = renderSurnamesToSvg(model, true, 'light', getMessages('en'));
    expect(svg).toContain('<svg ');
    expect(svg).not.toContain('<script>');
    expect(svg).toContain('&lt;script&gt;');
    expect(svg).toContain('GEN 1');
    expect(svg).toContain('GEN 2');
  });

  it('parses settings and formats Polish plural counts accurately', () => {
    expect(parseSettings(undefined)).toEqual({ generations: 6, showUnknowns: true });
    expect(parseSettings({ generations: '4', showUnknowns: false })).toEqual({
      generations: 4,
      showUnknowns: false,
    });
    expect(parseSettings({ generations: '99' }).generations).toBe(6);

    expect(buildSettingsSchema('pl').sections[0]?.title).toBe('Nazwiska przodków');
    const pl = getMessages('pl');
    expect(pl.summary(1, 1)).toBe('1 unikalne nazwisko · 1 znany profil');
    expect(pl.summary(3, 4)).toBe('3 unikalne nazwiska · 4 znane profile');
    expect(pl.summary(7, 11)).toBe('7 unikalnych nazwisk · 11 znanych profili');
  });
});

it('counts distinct profiles and groups only recorded surnames', () => {
  const profiles = [
    { Id: 1, Name: 'I1', FirstName: 'Given', Father: 2, Mother: 3 },
    { Id: 2, Name: 'I2', Father: 4 },
    { Id: 3, Name: 'I3', LastNameAtBirth: '  ', LastNameCurrent: ' Lee ', Father: 4 },
    { Id: 4, Name: 'I4', LastNameAtBirth: 'Lee' },
  ];
  const model = buildSurnamesModel(
    new Map(profiles.map((p) => [p.Id, normalizeWikiTreePerson(p)])),
    1,
    4,
  );
  expect(model.knownCount).toBe(4);
  expect(model.uniqueSurnames).toEqual([expect.objectContaining({ surname: 'Lee', count: 3 })]);
  for (const show of [true, false]) {
    const svg = renderSurnamesToSvg(model, show, 'light', getMessages('en'));
    expect(svg).toContain('[?]');
    expect(svg).not.toContain('I2');
  }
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
    expect(bundle.summary(2, 5).length).toBeGreaterThan(0);
  }
  expect(getMessages('uk-UA').lang).toBe('uk');
  expect(getMessages('xx-YY').lang).toBe('en');
  expect(getMessages(undefined).lang).toBe('en');
});
