import { describe, expect, it } from 'vitest';
import { normalizeWikiTreePerson, type NormalizedWikiTreePerson } from 'wikitree-bridge';
import { getMessages } from './i18n.js';
import {
  buildValidXAhnenNumbers,
  buildXTreeLayout,
  findNextXTreeNode,
  renderXTreeToSvg,
} from './xtree-model.js';

describe('WikiTree X-Chromosome Tree', () => {
  it('follows biological Fibonacci X-chromosome Ahnentafel rules for males and females', () => {
    // Male root: Gen1={1}, Gen2={3}, Gen3={6,7}, Gen4={13,14,15}
    expect(buildValidXAhnenNumbers(false, 4)).toEqual([1, 3, 6, 7, 13, 14, 15]);
    // Female root: Gen1={1}, Gen2={2,3}, Gen3={5,6,7}, Gen4={10,11,13,14,15}
    expect(buildValidXAhnenNumbers(true, 4)).toEqual([1, 2, 3, 5, 6, 7, 10, 11, 13, 14, 15]);
  });

  it('propagates probability and random chromosomes cleanly and escapes XML in SVG', () => {
    const people = new Map<number, NormalizedWikiTreePerson>([
      [
        1,
        normalizeWikiTreePerson({
          Id: 1,
          Name: 'I1',
          FirstName: 'Anna',
          LastNameAtBirth: 'Curie',
          Gender: 'Female',
          Father: 2,
          Mother: 3,
        }),
      ],
      [
        2,
        normalizeWikiTreePerson({
          Id: 2,
          Name: 'I2',
          FirstName: 'Pierre',
          LastNameAtBirth: 'Curie',
          Gender: 'Male',
          Father: 4,
          Mother: 5,
        }),
      ],
      [
        3,
        normalizeWikiTreePerson({
          Id: 3,
          Name: 'I3',
          FirstName: 'Marie <script>',
          LastNameAtBirth: 'Skłodowska',
          Gender: 'Female',
          Father: 6,
          Mother: 7,
        }),
      ],
      [
        4,
        normalizeWikiTreePerson({
          Id: 4,
          Name: 'I4',
          FirstName: 'Eugène',
          LastNameAtBirth: 'Curie',
          Gender: 'Male',
        }),
      ],
      [
        5,
        normalizeWikiTreePerson({
          Id: 5,
          Name: 'I5',
          FirstName: 'Sophie',
          LastNameAtBirth: 'Depouilly',
          Gender: 'Female',
        }),
      ],
      [
        6,
        normalizeWikiTreePerson({
          Id: 6,
          Name: 'I6',
          FirstName: 'Władysław',
          LastNameAtBirth: 'Skłodowski',
          Gender: 'Male',
        }),
      ],
      [
        7,
        normalizeWikiTreePerson({
          Id: 7,
          Name: 'I7',
          FirstName: 'Bronisława',
          LastNameAtBirth: 'Boguska',
          Gender: 'Female',
        }),
      ],
    ]);

    const prob = buildXTreeLayout({
      people,
      rootNumericId: 1,
      maxGenerations: 4,
      mode: 'probability',
      showUnknowns: false,
      seed: 42,
      unknownLabel: 'Unknown',
    });

    // Paternal grandfather (#4, Eugène) MUST be excluded from Anna's X-chromosome tree!
    expect(prob.nodesByAhnen.has(4)).toBe(false);
    // Paternal grandmother (#5), maternal grandfather (#6), maternal grandmother (#7) MUST be present!
    expect(prob.nodesByAhnen.has(5)).toBe(true);
    expect(prob.nodesByAhnen.has(6)).toBe(true);
    expect(prob.nodesByAhnen.has(7)).toBe(true);

    // Root female has 2 chromosome bars: chr1 (recombined from mother #3) & chr2 (intact from father #2 -> #5)
    const rootNode = prob.nodesByAhnen.get(1)!;
    expect(rootNode.chr1.length).toBeGreaterThanOrEqual(2);
    expect(rootNode.chr2.length).toBeGreaterThanOrEqual(1);

    const rand = buildXTreeLayout({
      people,
      rootNumericId: 1,
      maxGenerations: 4,
      mode: 'random',
      showUnknowns: false,
      seed: 123,
      unknownLabel: 'Unknown',
    });
    const svg = renderXTreeToSvg(rand, 'light', getMessages('en'), { standalone: true });
    expect(svg).toContain('<svg ');
    expect(svg).not.toContain('<script>');
    expect(svg).toContain('&lt;script&gt;');
  });
});

it.each([true, false])(
  'rejects unsupported scenarios and excludes explicit non-birth parents (placeholders %s)',
  (showUnknowns) => {
    const root = normalizeWikiTreePerson({ Id: 1, Name: 'I1', Father: 2, Mother: 3 });
    const people = new Map([
      [1, root],
      [2, normalizeWikiTreePerson({ Id: 2, Name: 'I2' })],
      [3, normalizeWikiTreePerson({ Id: 3, Name: 'I3' })],
    ]);
    const options = {
      people,
      rootNumericId: 1,
      maxGenerations: 3,
      mode: 'probability' as const,
      showUnknowns,
      seed: 42,
      unknownLabel: '?',
    };
    for (const gender of ['', 'X', 'Unknown']) {
      root.Gender = gender;
      expect(() => buildXTreeLayout(options)).toThrow();
    }
    root.Gender = 'Female';
    root.FatherPedigree = 'adopted';
    expect(buildXTreeLayout(options).nodesByAhnen.get(2)?.person).toBeFalsy();
    root.FatherPedigree = 'birth';
    expect(buildXTreeLayout(options).nodesByAhnen.get(2)?.person?.Id).toBe(2);
    root.Gender = 'Male';
    expect(buildXTreeLayout(options).nodesByAhnen.has(2)).toBe(false);
    expect(buildXTreeLayout(options).nodesByAhnen.get(3)?.person?.Id).toBe(3);
  },
);
it('limits segment traces to the ordered path between source and target', async () => {
  const { segmentPath } = await import('./xtree-model.js');
  expect(segmentPath(14, 1)).toEqual([14, 7, 3, 1]);
  expect(segmentPath(14, 7)).toEqual([14, 7]);
  expect(segmentPath(14, 2)).toEqual([]);
});

it('navigates visually with arrow keys (root at bottom, ancestors above)', () => {
  const people = new Map<number, NormalizedWikiTreePerson>([
    [1, normalizeWikiTreePerson({ Id: 1, Name: 'I1', Gender: 'Female', Father: 2, Mother: 3 })],
    [2, normalizeWikiTreePerson({ Id: 2, Name: 'I2', Gender: 'Male', Mother: 5 })],
    [3, normalizeWikiTreePerson({ Id: 3, Name: 'I3', Gender: 'Female' })],
    [5, normalizeWikiTreePerson({ Id: 5, Name: 'I5', Gender: 'Female', Father: 10, Mother: 11 })],
    [10, normalizeWikiTreePerson({ Id: 10, Name: 'I10', Gender: 'Male' })],
    [11, normalizeWikiTreePerson({ Id: 11, Name: 'I11', Gender: 'Female' })],
  ]);
  const layout = buildXTreeLayout({
    people,
    rootNumericId: 1,
    maxGenerations: 4,
    mode: 'probability',
    showUnknowns: false,
    seed: 1,
    unknownLabel: 'Unknown',
  });

  // Root (#1) is at bottom
  expect(findNextXTreeNode(layout.nodes, 1, 'ArrowDown')).toBeNull();
  const upFromRoot = findNextXTreeNode(layout.nodes, 1, 'ArrowUp');
  expect([2, 3]).toContain(upFromRoot?.ahnen);

  // Parents row: #2 (left) and #3 (right)
  expect(findNextXTreeNode(layout.nodes, 2, 'ArrowRight')?.ahnen).toBe(3);
  expect(findNextXTreeNode(layout.nodes, 2, 'ArrowLeft')).toBeNull();
  expect(findNextXTreeNode(layout.nodes, 3, 'ArrowLeft')?.ahnen).toBe(2);
  expect(findNextXTreeNode(layout.nodes, 3, 'ArrowRight')).toBeNull();
  expect(findNextXTreeNode(layout.nodes, 2, 'ArrowDown')?.ahnen).toBe(1);
  expect(findNextXTreeNode(layout.nodes, 3, 'ArrowDown')?.ahnen).toBe(1);
  expect(findNextXTreeNode(layout.nodes, 2, 'ArrowUp')?.ahnen).toBe(5);

  // Top row: #10 (left) and #11 (right)
  expect(findNextXTreeNode(layout.nodes, 10, 'ArrowUp')).toBeNull();
  expect(findNextXTreeNode(layout.nodes, 10, 'ArrowRight')?.ahnen).toBe(11);
  expect(findNextXTreeNode(layout.nodes, 11, 'ArrowDown')?.ahnen).toBe(5);
});

it('resolves all 15 locales cleanly with exact key parity against English', async () => {
  const { CATALOG, SUPPORTED_LOCALES } = await import('./i18n.js');
  const { buildSettingsSchema } = await import('./settings.js');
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
    expect(bundle.modelNotice('XX').length).toBeGreaterThan(0);
  }
  expect(getMessages('sv_SE.UTF-8').lang).toBe('sv');
  expect(getMessages('xx-YY').lang).toBe('en');
  expect(getMessages(undefined).lang).toBe('en');
});
