/**
 * Unit tests for Generational Statistics demographic calculations, XSS-safe SVG
 * export, and settings parsing.
 */
import { describe, expect, it } from 'vitest';
import { normalizeWikiTreePerson, type NormalizedWikiTreePerson } from 'wikitree-bridge';
import { renderStatsToSvg } from './export.js';
import { getMessages } from './i18n.js';
import { buildSettingsSchema, parseSettings } from './settings.js';
import { computeGenerationalStats } from './stats-model.js';

function makeThreeGenPeople(): Map<number, NormalizedWikiTreePerson> {
  const child = normalizeWikiTreePerson({
    Id: 1,
    Name: 'I1',
    FirstName: 'Łukasz',
    LastNameAtBirth: 'Kowalski',
    Gender: 'Male',
    BirthDate: '1982-05-14',
    Father: 2,
    Mother: 3,
  });
  const father = normalizeWikiTreePerson({
    Id: 2,
    Name: 'I2',
    FirstName: 'Piotr',
    LastNameAtBirth: 'Kowalski',
    Gender: 'Male',
    BirthDate: '1954-11-03',
    Father: 4,
    Mother: 5,
    Spouses: { '3': { Id: 3, Name: 'I3', marriage_date: '1979-06-14' } },
  });
  const mother = normalizeWikiTreePerson({
    Id: 3,
    Name: 'I3',
    FirstName: 'Anna <script>',
    LastNameAtBirth: 'Nowak',
    Gender: 'Female',
    BirthDate: '1956-08-22',
    Spouses: { '2': { Id: 2, Name: 'I2', marriage_date: '1979-06-14' } },
  });
  const grandFather = normalizeWikiTreePerson({
    Id: 4,
    Name: 'I4',
    FirstName: 'Jan',
    LastNameAtBirth: 'Kowalski',
    Gender: 'Male',
    BirthDate: '1924-00-00',
    DeathDate: '1998-01-12',
    Spouses: { '5': { Id: 5, Name: 'I5', marriage_date: '1951-00-00' } },
  });
  const grandMother = normalizeWikiTreePerson({
    Id: 5,
    Name: 'I5',
    FirstName: 'Maria',
    LastNameAtBirth: 'Żółć',
    Gender: 'Female',
    BirthDate: '1927-00-00',
    DeathDate: '2005-00-00',
  });

  return new Map([
    [1, child],
    [2, father],
    [3, mother],
    [4, grandFather],
    [5, grandMother],
  ]);
}

describe('Generational Statistics', () => {
  it('computes ancestor generational metrics, marriage age, generation length, and oldest relative', () => {
    const report = computeGenerationalStats({
      people: makeThreeGenPeople(),
      rootNumericId: 1,
      maxGenerations: 5,
      mode: 'ancestors',
      gender: '',
      includeSiblings: false,
      messages: getMessages('en'),
    });

    expect(report.rows).toHaveLength(3);
    expect(report.rows[0]?.uniqueCount).toBe(1);
    expect(report.rows[1]?.uniqueCount).toBe(2);
    expect(report.rows[1]?.avgMarriageAge).toBe(24); // Piotr 24.6 + Anna 22.8 -> round(23.7) = 24
    expect(report.rows[2]?.avgLifespan).toBe(76); // Jan ~73.5, Maria ~78 -> avg 76
    expect(report.oldestOverall?.displayName).toBe('Maria Żółć');
    expect(report.overallAvgGenLength).toBeGreaterThan(25);
  });

  it('computes descendant mode and escapes XML in SVG export', () => {
    const report = computeGenerationalStats({
      people: makeThreeGenPeople(),
      rootNumericId: 4,
      maxGenerations: 5,
      mode: 'descendants',
      gender: '',
      includeSiblings: false,
      messages: getMessages('en'),
    });

    expect(report.rows).toHaveLength(3);
    expect(report.rows[0]?.avgChildren).toBe(1);
    const svg = renderStatsToSvg(report, 'light', getMessages('en'));
    expect(svg).toContain('<svg ');
    expect(svg).not.toContain('<script>');
  });

  it('parses settings and builds localized Polish schema', () => {
    expect(parseSettings(undefined)).toEqual({
      mode: 'ancestors',
      generations: 5,
      gender: '',
      includeSiblings: false,
    });
    expect(
      parseSettings({
        mode: 'descendants',
        generations: '8',
        gender: 'Female',
        includeSiblings: true,
      }),
    ).toEqual({
      mode: 'descendants',
      generations: 8,
      gender: 'Female',
      includeSiblings: true,
    });
    expect(buildSettingsSchema('pl').sections[0]?.title).toBe('Statystyki pokoleniowe');
  });
});

it('counts birthdays, retains precision for sorting, and annotates estimates and bounds', async () => {
  const { computeAgeAtEvent, formAdjustedDate } = await import('./stats-model.js');
  const age = (start: string, end: string) =>
    computeAgeAtEvent(formAdjustedDate(start), formAdjustedDate(end));
  expect(age('1900-01-01', '1901-01-01').annotatedAge).toBe('1');
  expect(age('2000-02-29', '2001-02-28').annotatedAge).toBe('0');
  expect(age('2000-02-29', '2001-03-01').annotatedAge).toBe('1');
  expect(age('1900-02-01', '1970-02-02').sortValue).toBeGreaterThan(
    age('1900-02-01', '1970-02-01').sortValue,
  );
  expect(age('1900-00-00', '1970-02-02').annotatedAge).toContain('~');
  expect(formAdjustedDate('1900-03-12', '', 'before').display).toBe('<1900-03-12');
});
it('pools lifespans once per profile and counts distinct half siblings independently of row inclusion', () => {
  const people = makeThreeGenPeople();
  people.get(3)!.Father = 4;
  for (const [id, years] of [
    [1, 30],
    [2, 60],
    [3, 60],
    [4, 70],
  ] as const) {
    const p = people.get(id)!;
    p.BirthDate = '1900-01-01';
    p.DeathDate = `${1900 + years}-01-01`;
  }
  people.get(5)!.DeathDate = '0000-00-00';
  people.get(5)!.DeathDateDecade = 'unknown';
  people.set(6, normalizeWikiTreePerson({ Id: 6, Name: 'I6', Father: 2 }));
  const options = {
    people,
    rootNumericId: 1,
    maxGenerations: 4,
    mode: 'ancestors' as const,
    gender: '' as const,
    includeSiblings: false,
    messages: getMessages('en'),
  };
  const report = computeGenerationalStats(options);
  expect(report.overallAvgLifespan).toBe(55);
  expect(report.rows[0]?.avgSiblings).toBe(1);
  expect(report.rows[0]?.uniqueCount).toBe(1);
  expect(computeGenerationalStats({ ...options, includeSiblings: true }).rows[0]?.uniqueCount).toBe(
    2,
  );
  expect(
    computeGenerationalStats({ ...options, incompleteRelatives: true }).rows[1]?.avgChildren,
  ).toBeNull();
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
    expect(bundle.relationName(4, 'ancestors', true).length).toBeGreaterThan(0);
  }
  expect(getMessages('fr_FR.UTF-8').lang).toBe('fr');
  expect(getMessages('xx-YY').lang).toBe('en');
  expect(getMessages(undefined).lang).toBe('en');
});
