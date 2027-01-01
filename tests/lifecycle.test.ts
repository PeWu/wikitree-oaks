// @vitest-environment happy-dom
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { createMockPluginHost } from '@oaksjs/devtools/test-harness';
import { createPlugin, type QueryCapability, type WikiTreePerson } from '@oaksjs/plugin';
import { GedcomDataSource } from '@oaksjs/datasource';
import { convertSubgraph } from '@oaksjs/shell';
import { createLineageMatrixPluginCallbacks } from '../plugins/lineage-matrix-oaks/src/index.js';
import { createSurnamesPluginCallbacks } from '../plugins/surnames-list-oaks/src/index.js';
import { createStatsPluginCallbacks } from '../plugins/generational-stats-oaks/src/index.js';
import { createXTreePluginCallbacks } from '../plugins/x-chromosome-tree-oaks/src/index.js';
import matrix from '../plugins/lineage-matrix-oaks/manifest.json';
import surnames from '../plugins/surnames-list-oaks/manifest.json';
import stats from '../plugins/generational-stats-oaks/manifest.json';
import xtree from '../plugins/x-chromosome-tree-oaks/manifest.json';

// Exercise the raster RPC and dimensions, not the browser's actual canvas encoder.
const raster = vi.hoisted(() =>
  vi.fn(async (_svg: SVGSVGElement, _options: { scale: number }) => new ArrayBuffer(8)),
);
vi.mock('@oaksjs/plugin/helpers', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@oaksjs/plugin/helpers')>()),
  svgToPngArrayBuffer: raster,
}));

const family: WikiTreePerson[] = [
  { Id: 1, Name: 'I1', FirstName: 'Anna', Gender: 'Female', LastNameAtBirth: 'Root', Mother: 2 },
  { Id: 2, Name: 'I2', FirstName: 'Mary', LastNameAtBirth: 'Parent', Gender: 'Female', Mother: 3 },
  { Id: 3, Name: 'I3', FirstName: 'Kate', LastNameAtBirth: 'Ancestor', Gender: 'Female' },
  { Id: 4, Name: 'I4', FirstName: 'Mike', Gender: 'Male', LastNameAtBirth: 'Child', Mother: 1 },
];
const response = (people: WikiTreePerson[]) => ({
  format: 'wikitree' as const,
  data: { people },
  complete: false,
});
const views = [
  [
    matrix,
    createLineageMatrixPluginCallbacks,
    '.lm-person-cell[data-oaks-id="I4"] .lm-person-name',
    'I4',
  ],
  [surnames, createSurnamesPluginCallbacks, '.sn-item[data-oaks-id="I2"]', 'I2'],
  [stats, createStatsPluginCallbacks, '.st-person-btn', 'I2'],
  [xtree, createXTreePluginCallbacks, '.xt-node[data-oaks-id="I2"]', 'I2'],
] as const;
beforeEach(() => {
  document.body.innerHTML = '<aside></aside><div id="app"></div>';
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
for (const [manifest, factory, selector, id] of views) {
  it(`${manifest.id} supports linked selection, keyboard, locale, export and teardown`, async () => {
    const host = createMockPluginHost({
      dataFormat: 'wikitree',
      allowedQueries: manifest.capabilities.queries as QueryCapability[],
      defaultData: { people: family },
      sourceInfo: { isEager: true },
    });
    const plugin = createPlugin(factory(), { port: host.port });
    try {
      await host.init({ rootPersonId: 'I1', locale: 'en' });
      expect(document.querySelector('aside')).toBeTruthy();
      await vi.waitFor(async () =>
        expect((await host.exportChart('svg')).filename).toContain('I1'),
      );
      await expect(host.exportChart('png', { scale: 10000 })).rejects.toThrow(/PNG too large/);
      expect((await host.exportChart('png', { scale: 1.25 })).mimeType).toBe('image/png');
      expect(raster).toHaveBeenLastCalledWith(
        expect.anything(),
        expect.objectContaining({ scale: 1.25 }),
      );
      await host.setSelectedPerson('off-graph');
      if (manifest === xtree) {
        expect(document.querySelector('.wt-promote')).toBeNull();
      } else {
        const promotion = document.querySelector<HTMLButtonElement>('.wt-promote')!;
        expect(promotion.hidden).toBe(false);
        promotion.click();
        await host.flush();
        expect(host.rootRequests).toEqual(['off-graph']);
        await host.setSelectedPerson('I1');
        expect(promotion.hidden).toBe(true);
      }
      await host.setTheme('dark');
      await host.setLocale('pl-PL');
      expect(document.querySelector('section')?.getAttribute('aria-label')).toBe(
        manifest === surnames ? 'Nazwiska przodków' : manifest.locales.pl.title,
      );
      expect(document.documentElement.style.colorScheme).toBe('dark');
      expect((await host.exportChart('print-html')).data).toContain('lang="pl"');
      if (manifest === matrix)
        expect(document.querySelector('.lm-toolbar-btn')?.getAttribute('aria-label')).toBe(
          'Pomniejsz',
        );
      if (manifest === stats) {
        document.querySelector<HTMLButtonElement>('[data-degree="1"]')!.click();
        document.querySelector<HTMLButtonElement>('[data-sort="name"]')!.click();
        expect(document.activeElement?.getAttribute('data-sort')).toBe('name');
      }
      const target = document.querySelector<HTMLElement>(selector)!;
      expect(target).toBeTruthy();
      if (manifest === xtree) {
        target.dispatchEvent(new FocusEvent('focus'));
        expect(document.querySelector('.xt-node[data-ahnen="1"] .is-traced')).toBeTruthy();
        target.dispatchEvent(new FocusEvent('blur'));
        expect(document.querySelector('.is-traced')).toBeNull();
      }
      target.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }));
      await host.flush();
      expect(host.selectedPeople).toEqual([id]);
      if (manifest === xtree) {
        const detailPromote = document.querySelector<HTMLButtonElement>(
          '.xt-detail .xt-detail-btn.is-primary',
        );
        expect(detailPromote).toBeTruthy();
        detailPromote!.click();
        await host.flush();
        expect(host.rootRequests).toEqual([id]);
      }
      target.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }),
      );
      await host.flush();
      expect(host.rootRequests).toEqual(manifest === xtree ? [id, id] : ['off-graph', id]);
      await host.setLocale('en');
      expect(document.querySelector('section')?.lang).toBe('en');
      await host.setSettings({});
      await host.setRootPerson(null);
      await expect(host.exportChart('svg')).rejects.toThrow();
      expect(host.fatalErrors).toEqual([]);
    } finally {
      plugin.destroy();
      host.close();
    }
    expect(document.querySelector('#app section')).toBeNull();
  });
  it(`${manifest.id} cancels B, rejects stale exports and never revives a failed root`, async () => {
    let release!: (value: ReturnType<typeof response>) => void;
    const host = createMockPluginHost({
      dataFormat: 'wikitree',
      allowedQueries: manifest.capabilities.queries as QueryCapability[],
      defaultData: { people: family },
      onGetPeople: async ({ ids }) => {
        if (ids[0] === 'B')
          return new Promise<ReturnType<typeof response>>((resolve) => {
            release = resolve;
          });
        if (ids[0] === 'failed') throw new Error('unavailable');
        return { ...response(family), scope: { truncated: true } };
      },
    });
    const plugin = createPlugin(factory(), { port: host.port });
    try {
      await host.init({ rootPersonId: 'I1', locale: 'en' });
      await vi.waitFor(async () =>
        expect((await host.exportChart('svg')).data).toContain('Source data may be incomplete.'),
      );
      await host.setRootPerson('B');
      await vi.waitFor(() => expect(release).toBeDefined());
      for (const format of ['svg', 'png', 'print-html'] as const)
        await expect(host.exportChart(format)).rejects.toThrow();
      await host.setRootPerson('I2');
      await vi.waitFor(() => expect(host.cancelledRequestIds.length).toBeGreaterThan(0));
      release(response(family));
      await vi.waitFor(async () =>
        expect((await host.exportChart('svg')).filename).toContain('I2'),
      );
      await host.setRootPerson('failed');
      await host.flush();
      await host.setLocale('pl');
      await host.setSettings({});
      await expect(host.exportChart('svg')).rejects.toThrow();
      expect(host.fatalErrors).toEqual([]);
    } finally {
      plugin.destroy();
      host.close();
    }
  });
}
it('discovers siblings through one-hop GEDCOM conversion even when excluded from the cohort', async () => {
  const source = new GedcomDataSource({
    id: 'family',
    label: 'family',
    gedcomText: `0 HEAD
0 @I1@ INDI
1 NAME Anna /Root/
1 FAMC @F1@
0 @I2@ INDI
1 NAME Bob /Root/
1 FAMC @F1@
0 @I3@ INDI
1 NAME Carla /Parent/
1 FAMS @F1@
0 @F1@ FAM
1 WIFE @I3@
1 CHIL @I1@
1 CHIL @I2@
0 TRLR`,
  });
  const host = createMockPluginHost({
    dataFormat: 'wikitree',
    sourceInfo: { isEager: true },
    allowedQueries: ['getPeople', 'getAncestors'],
    onGetPeople: async (params) => convertSubgraph(await source.getPeople(params), 'wikitree'),
    onGetAncestors: async (params) =>
      convertSubgraph(await source.getAncestors(params), 'wikitree'),
  });
  const plugin = createPlugin(createStatsPluginCallbacks(), { port: host.port });
  try {
    await host.init({ rootPersonId: 'I1', locale: 'en' });
    const row = (degree: number) =>
      document.querySelector(`[data-degree="${degree}"]`)!.closest('tr')!;
    await vi.waitFor(() => expect(row(0).lastElementChild?.textContent).toBe('1'));
    expect(row(1).lastElementChild?.previousElementSibling?.textContent).toBe('2');
    expect(row(0).children[2]?.textContent).toContain('1 (1)');
    await host.setSettings({ includeSiblings: true });
    await vi.waitFor(() => expect(row(0).children[2]?.textContent).toBe('2'));
    expect((await host.exportChart('svg')).data).not.toContain('Source data may be incomplete.');
  } finally {
    plugin.destroy();
    host.close();
  }
});

it('refits the matrix only in automatic mode and disconnects on destroy', async () => {
  let resize!: (width: number) => void;
  const disconnect = vi.fn();
  vi.stubGlobal(
    'ResizeObserver',
    class {
      constructor(callback: (entries: unknown[]) => void) {
        resize = (width) => callback([{ contentRect: { width, height: 500 } }]);
      }
      observe() {}
      disconnect = disconnect;
    },
  );
  const host = createMockPluginHost({ dataFormat: 'wikitree', defaultData: { people: family } });
  const plugin = createPlugin(createLineageMatrixPluginCallbacks(), { port: host.port });
  try {
    await host.init({ rootPersonId: 'I1' });
    await vi.waitFor(() => expect(document.querySelector('.lm-grid')).toBeTruthy());
    const grid = document.querySelector('.lm-grid')!;
    const scroller = document.querySelector('.lm-scroller')!;
    let width = 1000;
    Object.defineProperty(scroller, 'clientWidth', { get: () => width });
    Object.defineProperty(grid, 'scrollWidth', { value: 600 });
    const label = () => document.querySelector('.lm-zoom-label')!.textContent;
    resize(width);
    expect(label()).toBe('100%');
    resize((width = 0));
    expect(label()).toBe('100%');
    resize((width = 358));
    expect(label()).toBe('55%');
    const buttons = document.querySelectorAll<HTMLButtonElement>('.lm-toolbar-btn');
    buttons[2]!.click();
    const manual = label();
    resize((width = 1000));
    expect(label()).toBe(manual);
    buttons[3]!.click();
    expect(label()).toBe('100%');
    resize((width = 358));
    expect(label()).toBe('55%');
  } finally {
    plugin.destroy();
    host.close();
  }
  expect(disconnect).toHaveBeenCalledOnce();
});

it('cancels one-hop enrichment on teardown without publishing a partial report', async () => {
  let enrichment: AbortSignal | undefined;
  const host = createMockPluginHost({
    dataFormat: 'wikitree',
    defaultData: { people: family },
    onGetPeople: async (params, signal) => {
      if (params.depth === 1) {
        enrichment = signal;
        await new Promise<void>((resolve) =>
          signal.addEventListener('abort', () => resolve(), { once: true }),
        );
      }
      return response(family);
    },
  });
  const callbacks = createStatsPluginCallbacks();
  const plugin = createPlugin(callbacks, { port: host.port });
  try {
    await host.init({ rootPersonId: 'I1' });
    await vi.waitFor(() => expect(enrichment).toBeDefined());
    await expect(host.exportChart('svg')).rejects.toThrow();
    // Invoke teardown with the port still open to observe cancellation before host.close().
    callbacks.onDestroy?.();
    await vi.waitFor(() => expect(enrichment?.aborted).toBe(true));
    expect(document.querySelector('#app section')).toBeNull();
  } finally {
    plugin.destroy();
    host.close();
  }
});

it('shows Children and Siblings on lazy WikiTree-style sources when ancestor/descendant depth hits the requested horizon', async () => {
  // Flat WikiTree action=getPeople profiles (Father/Mother links, no nested Children/Siblings).
  const root: WikiTreePerson = {
    Id: 10,
    Name: 'Hanover-230',
    FirstName: 'Victoria',
    LastNameAtBirth: 'Hanover',
    Gender: 'Female',
    BirthDate: '1819-05-24',
    DeathDate: '1901-01-22',
    Father: 20,
    Mother: 21,
  };
  const halfSib1: WikiTreePerson = {
    Id: 11,
    Name: 'Leiningen-10',
    FirstName: 'Carl',
    LastNameAtBirth: 'Leiningen',
    Gender: 'Male',
    BirthDate: '1804-09-12',
    Mother: 21,
  };
  const halfSib2: WikiTreePerson = {
    Id: 12,
    Name: 'Leiningen-11',
    FirstName: 'Feodora',
    LastNameAtBirth: 'Leiningen',
    Gender: 'Female',
    BirthDate: '1807-12-07',
    Mother: 21,
  };
  const father: WikiTreePerson = {
    Id: 20,
    Name: 'Hanover-229',
    FirstName: 'Edward',
    LastNameAtBirth: 'Hanover',
    Gender: 'Male',
    BirthDate: '1767-11-02',
    DeathDate: '1820-01-23',
    Father: 30,
    Mother: 31,
  };
  const mother: WikiTreePerson = {
    Id: 21,
    Name: 'Saxe-Coburg-Saalfeld-1',
    FirstName: 'Victoria',
    LastNameAtBirth: 'Saxe-Coburg-Saalfeld',
    Gender: 'Female',
    BirthDate: '1786-08-17',
    DeathDate: '1861-03-16',
    Father: 32,
    Mother: 33,
  };
  const uncle: WikiTreePerson = {
    Id: 22,
    Name: 'Hanover-228',
    FirstName: 'George',
    LastNameAtBirth: 'Hanover',
    Gender: 'Male',
    BirthDate: '1762-08-12',
    Father: 30,
    Mother: 31,
  };
  const child1: WikiTreePerson = {
    Id: 40,
    Name: 'Saxe-Coburg-Gotha-1',
    FirstName: 'Victoria',
    LastNameAtBirth: 'Saxe-Coburg-Gotha',
    Gender: 'Female',
    BirthDate: '1840-11-21',
    Mother: 10,
  };
  const child2: WikiTreePerson = {
    Id: 41,
    Name: 'Saxe-Coburg-Gotha-2',
    FirstName: 'Edward',
    LastNameAtBirth: 'Saxe-Coburg-Gotha',
    Gender: 'Male',
    BirthDate: '1841-11-09',
    Mother: 10,
  };
  const grandChild: WikiTreePerson = {
    Id: 50,
    Name: 'Hohenzollern-1',
    FirstName: 'Wilhelm',
    LastNameAtBirth: 'Hohenzollern',
    Gender: 'Male',
    BirthDate: '1859-01-27',
    Mother: 40,
  };

  let truncateNuclear = false;
  const host = createMockPluginHost({
    dataFormat: 'wikitree',
    sourceInfo: { isEager: false },
    allowedQueries: ['getPeople', 'getAncestors', 'getDescendants'],
    onGetPeople: async (params) => ({
      format: 'wikitree' as const,
      complete: false,
      scope: { rootPersonId: params.ids[0], truncated: params.depth ? truncateNuclear : false },
      data: {
        people:
          params.depth === 0
            ? [root]
            : [root, halfSib1, halfSib2, father, mother, uncle, child1, child2],
      },
    }),
    onGetAncestors: async (params) => ({
      format: 'wikitree' as const,
      complete: false,
      // Frontier parents (Father/Mother 30..33) exist beyond the requested generations
      scope: {
        rootPersonId: params.personId,
        ancestorGenerations: params.generations,
        truncated: true,
      },
      data: { people: [root, father, mother] },
    }),
    onGetDescendants: async (params) => ({
      format: 'wikitree' as const,
      complete: false,
      // Further descendants exist beyond the requested depth
      scope: {
        rootPersonId: params.personId,
        descendantGenerations: params.generations,
        truncated: true,
      },
      data: { people: [root, child1, child2, grandChild] },
    }),
  });

  const plugin = createPlugin(createStatsPluginCallbacks(), { port: host.port });
  try {
    await host.init({ rootPersonId: 'Hanover-230', locale: 'en', settings: { generations: 2 } });
    const row = (degree: number) =>
      document.querySelector(`[data-degree="${degree}"]`)!.closest('tr')!;

    // Ancestors mode: Gen 1 (Self) has 2 siblings and '—' children; Gen 2 (Parents) avg 2 children ((1+3)/2), avg 1 sibling ((1+0)/2 -> 1)
    await vi.waitFor(() => expect(row(0).lastElementChild?.textContent).toBe('2'));
    expect(row(0).lastElementChild?.previousElementSibling?.textContent).toBe('—');
    expect(row(1).lastElementChild?.previousElementSibling?.textContent).toBe('2');
    expect(row(1).lastElementChild?.textContent).toBe('1');
    expect((await host.exportChart('svg')).data).not.toContain('Source data may be incomplete.');

    // Drill-down table also displays exact children/siblings counts
    document.querySelector<HTMLButtonElement>('[data-degree="1"]')!.click();
    const drillRows = [...document.querySelectorAll('.st-drilldown tbody tr')];
    expect(drillRows).toHaveLength(2);
    expect(drillRows.map((tr) => tr.lastElementChild?.previousElementSibling?.textContent)).toEqual(
      ['1', '3'],
    );
    expect(drillRows.map((tr) => tr.lastElementChild?.textContent)).toEqual(['1', '0']);

    // Descendants mode: depth-horizon truncation beyond requested generations does not suppress counts
    await host.setSettings({ mode: 'descendants', generations: 2 });
    await vi.waitFor(() =>
      expect(row(0).lastElementChild?.previousElementSibling?.textContent).toBe('2'),
    );
    expect(row(0).lastElementChild?.textContent).toBe('—');
    expect(row(1).lastElementChild?.previousElementSibling?.textContent).toBe('1'); // (1+0)/2 = 0.5 -> 1
    expect(row(1).lastElementChild?.textContent).toBe('1');
    expect((await host.exportChart('svg')).data).not.toContain('Source data may be incomplete.');

    // Genuine truncation on nuclear expansion still suppresses Children/Siblings and shows notice
    truncateNuclear = true;
    await host.setSettings({ mode: 'ancestors', generations: 2 });
    await vi.waitFor(() => expect(row(0).lastElementChild?.textContent).toBe('—'));
    expect(row(1).lastElementChild?.previousElementSibling?.textContent).toBe('—');
    expect((await host.exportChart('svg')).data).toContain('Source data may be incomplete.');
  } finally {
    plugin.destroy();
    host.close();
  }
});
