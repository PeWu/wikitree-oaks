import { describe, expect, it } from 'vitest';
import { normalizeWikiTreePerson, type NormalizedWikiTreePerson } from 'wikitree-bridge';
import { getMessages } from './i18n.js';
import { buildValidXAhnenNumbers, buildXTreeLayout, renderXTreeToSvg } from './xtree-model.js';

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
