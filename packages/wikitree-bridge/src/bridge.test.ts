import { describe, expect, it, vi } from 'vitest';
import type { OaksPluginContext } from '@oaksjs/plugin';
import type { WikiTreeData, WikiTreePerson } from '@oaksjs/plugin/types';
import {
  createWikiTreeBridge,
  formatWikiTreeDate,
  formatWikiTreeName,
  normalizeWikiTreePerson,
  ViewError,
} from './index.js';

function createMockDataset(): Record<string, WikiTreePerson> {
  const jan: WikiTreePerson = {
    Id: 101,
    Name: 'I1',
    FirstName: 'Jan',
    LastNameAtBirth: 'Kowalski',
    LastNameCurrent: 'Kowalski',
    Gender: 'Male',
    BirthDate: '1920-05-14',
    DeathDate: '1998-11-02',
    BirthLocation: 'Kraków, Poland',
  };
  const maria: WikiTreePerson = {
    Id: 102,
    Name: 'I2',
    FirstName: 'Maria',
    LastNameAtBirth: 'Nowak',
    LastNameCurrent: 'Kowalska',
    Gender: 'Female',
    BirthDate: '1924-03-01',
    DeathDate: '2005-00-00',
  };
  const piotr: WikiTreePerson = {
    Id: 103,
    Name: 'I3',
    FirstName: 'Piotr',
    LastNameAtBirth: 'Kowalski',
    LastNameCurrent: 'Kowalski',
    Gender: 'Male',
    BirthDate: '1950-07-20',
    Father: 101,
    Mother: 102,
    IsLiving: 1,
  };

  return {
    I1: {
      ...jan,
      Spouses: { '102': { ...maria, marriage_date: '1948-06-12' } },
      Children: { '103': { ...piotr } },
    },
    I2: {
      ...maria,
      Spouses: { '101': { ...jan, marriage_date: '1948-06-12' } },
      Children: { '103': { ...piotr } },
    },
    I3: {
      ...piotr,
      Parents: { '101': { ...jan }, '102': { ...maria } },
    },
  };
}

function createMockContext(dataset: Record<string, WikiTreePerson>) {
  const setRootPerson = vi.fn();
  const selectPerson = vi.fn();
  const getPeople = vi.fn(async (params: { ids: string[] }) => {
    const people = params.ids
      .map((id) => dataset[id])
      .filter((p): p is WikiTreePerson => Boolean(p));
    return { format: 'wikitree' as const, data: { people } as WikiTreeData, complete: false };
  });
  const getDescendants = vi.fn(async (params: { personId: string }) => {
    const people =
      params.personId === 'I1' || params.personId === 'I2'
        ? [dataset.I1!, dataset.I3!]
        : dataset[params.personId]
          ? [dataset[params.personId]!]
          : [];
    return { format: 'wikitree' as const, data: { people } as WikiTreeData, complete: false };
  });
  const getAncestors = vi.fn(async (params: { personId: string }) => {
    const people =
      params.personId === 'I3'
        ? [dataset.I3!, dataset.I1!, dataset.I2!]
        : dataset[params.personId]
          ? [dataset[params.personId]!]
          : [];
    return { format: 'wikitree' as const, data: { people } as WikiTreeData, complete: false };
  });

  const ctx = {
    getPeople,
    getDescendants,
    getAncestors,
    setRootPerson,
    selectPerson,
    getMedia: vi.fn(async () => ({ mimeType: 'image/png', data: new ArrayBuffer(0) })),
  } as unknown as OaksPluginContext<'wikitree'>;

  return { ctx, setRootPerson, selectPerson, getPeople, getDescendants, getAncestors };
}

describe('wikitree-bridge', () => {
  it('normalizes missing WikiTree derived fields safely', () => {
    const p = normalizeWikiTreePerson({
      Id: 42,
      Name: 'I42',
      FirstName: 'Anna',
      LastNameAtBirth: 'Zielińska',
      Gender: 'Female',
      BirthDate: '1935-08-00',
    });

    expect(p.ShortName).toBe('Anna Zielińska');
    expect(p.BirthName).toBe('Anna Zielińska');
    expect(p.Privacy).toBe(60);
    expect(p.DeathDate).toBe('0000-00-00');
    expect(p.BirthDateDecade).toBe('1930s');
    expect(p.DeathDateDecade).toBe('unknown');
    expect(p.Father).toBe(0);
    expect(p.Mother).toBe(0);
    expect(p.DataStatus.BirthDate).toBe('certain');
  });

  it('formats WikiTree dates and complete names cleanly', () => {
    const p = normalizeWikiTreePerson({
      Id: 1,
      Name: 'I1',
      Prefix: 'Dr.',
      FirstName: 'Marie',
      MiddleName: 'Salomea',
      LastNameAtBirth: 'Skłodowska',
      LastNameCurrent: 'Curie',
      BirthDate: '1867-11-07',
      DeathDate: '1934-00-00',
      DataStatus: { BirthDate: 'certain', DeathDate: 'guess' },
    });

    expect(formatWikiTreeDate(p, 'BirthDate')).toBe('7 Nov 1867');
    expect(formatWikiTreeDate(p, 'BirthDate', { formatString: 'YYYY-MM-DD' })).toBe('1867-11-07');
    expect(formatWikiTreeDate(p, 'DeathDate', { statusFormat: 'words' })).toBe('about 1934');
    expect(formatWikiTreeName(p)).toBe('Dr. Marie Salomea (Skłodowska) Curie');
  });

  it('resolves numeric Ids from nested spouses back to canonical OAKS IDs', async () => {
    const dataset = createMockDataset();
    const { ctx, getPeople, getDescendants } = createMockContext(dataset);
    const bridge = createWikiTreeBridge(ctx);

    const rootNumericId = await bridge.resolveNumericRootId('I1');
    expect(rootNumericId).toBe('101');

    // Fetch descendants by numeric Id (just like LineageMatrixView)
    const [status, resultByKey, people] = await bridge.WikiTreeAPI.getPeople(
      'LineageMatrix',
      [rootNumericId],
      ['Id', 'Name', 'Derived.ShortName', 'Spouses'],
      { descendants: 3, limit: 1000 },
    );

    expect(status).toBe('');
    expect(getDescendants).toHaveBeenCalledWith(
      { personId: 'I1', generations: 3 },
      { signal: undefined },
    );
    expect(resultByKey['101']?.Name).toBe('I1');
    expect(people['101']?.ShortName).toBe('Jan Kowalski');
    expect(people['103']?.ShortName).toBe('Piotr Kowalski');

    // Now request spouse by numeric ID '102' (which was discovered inside I1.Spouses!)
    const [spStatus, , spouses] = await bridge.WikiTreeAPI.getPeople(
      'LineageMatrix',
      ['102'],
      ['Id', 'Name', 'Derived.ShortName'],
    );
    expect(spStatus).toBe('');
    expect(getPeople).toHaveBeenLastCalledWith(expect.objectContaining({ ids: ['I2'], depth: 0 }), {
      signal: undefined,
    });
    expect(spouses['102']?.ShortName).toBe('Maria Kowalska');
  });

  it('routes wtViewRegistry navigation and selection back to OAKS person IDs', async () => {
    const dataset = createMockDataset();
    const { ctx, setRootPerson, selectPerson } = createMockContext(dataset);
    const onStatus = vi.fn();
    const bridge = createWikiTreeBridge(ctx, { onStatus });

    await bridge.resolveNumericRootId('I1');
    bridge.wtViewRegistry.updatePerson('101');
    bridge.wtViewRegistry.selectPerson(101);
    bridge.wtViewRegistry.showWarning('Test warning');

    expect(setRootPerson).toHaveBeenCalledWith('I1');
    expect(selectPerson).toHaveBeenCalledWith('I1');
    expect(onStatus).toHaveBeenCalledWith('warning', 'Test warning');
  });

  it('supports postToAPI, in-memory cookies, globals install/uninstall, and offline errors', async () => {
    const dataset = createMockDataset();
    const { ctx } = createMockContext(dataset);
    const bridge = createWikiTreeBridge(ctx);

    const res = (await bridge.WikiTreeAPI.postToAPI({
      action: 'getPerson',
      key: 'I3',
    })) as Array<{ status: string; person?: { ShortName: string } }>;
    expect(res[0]?.status).toBe('');
    expect(res[0]?.person?.ShortName).toBe('Piotr Kowalski');

    await expect(bridge.WikiTreeAPI.postToAPI({ action: 'getWatchlist' })).rejects.toBeInstanceOf(
      ViewError,
    );

    bridge.WikiTreeAPI.cookie('wt_pref', 'compact');
    expect(bridge.WikiTreeAPI.cookie('wt_pref')).toBe('compact');
    bridge.WikiTreeAPI.cookie('wt_pref', null);
    expect(bridge.WikiTreeAPI.cookie('wt_pref')).toBeNull();

    const target: Record<string, unknown> = {};
    bridge.installGlobals(target);
    expect(target.WikiTreeAPI).toBe(bridge.WikiTreeAPI);
    expect(target.wtViewRegistry).toBe(bridge.wtViewRegistry);
    bridge.destroy();
    expect(target.WikiTreeAPI).toBeUndefined();
  });
});

it.each([2, 3, 4])(
  'reports clipping but retains the requested root (%i profiles)',
  async (count) => {
    const { ctx, getAncestors } = createMockContext(createMockDataset());
    getAncestors.mockResolvedValue({
      format: 'wikitree',
      complete: false,
      data: { people: Array.from({ length: count }, (_, i) => ({ Id: i + 1, Name: `I${i + 1}` })) },
    });
    const { people, scope } = await createWikiTreeBridge(ctx).getScopedPeople(
      'test',
      `I${count}`,
      [],
      { ancestors: 1, limit: 3 },
    );
    expect(people[count]?.Id).toBe(count);
    expect(Object.keys(people)).toHaveLength(Math.min(count, 3));
    expect(scope.clipped).toBe(count > 3);
  },
);
it('does not cache a late response even if the source ignores abort', async () => {
  const { ctx, getAncestors } = createMockContext(createMockDataset());
  const bridge = createWikiTreeBridge(ctx);
  const abort = new AbortController();
  const query = bridge.getScopedPeople('test', 'I1', [], { signal: abort.signal, ancestors: 1 });
  expect(getAncestors).toHaveBeenCalledWith(expect.anything(), { signal: abort.signal });
  abort.abort();
  await expect(query).rejects.toMatchObject({ name: 'AbortError' });
  expect(bridge.getCachedPerson('I1')).toBeUndefined();
});
it('distinguishes eager scoped data, lazy uncertainty and explicit truncation', async () => {
  const { ViewScope } = await import('./index.js');
  const scope = new ViewScope();
  scope.observe({ complete: false }, { isEager: true });
  expect(scope.incomplete).toBe(false);
  scope.observe({ complete: false, scope: { truncated: false } }, { isEager: false });
  expect(scope.incomplete).toBe(false);
  scope.observe({ complete: false }, { isEager: false });
  expect(scope.sourcePartial).toBe(true);
  const truncated = new ViewScope();
  truncated.observe({ complete: true, scope: { truncated: true } }, { isEager: true });
  expect(truncated.sourcePartial).toBe(true);
});

it('treats depth-horizon truncation at the requested generation count as complete, while flagging early or reasoned truncation', async () => {
  const { ViewScope } = await import('./index.js');

  // Ancestors horizon matching requested depth -> not partial
  const ancHorizon = new ViewScope();
  ancHorizon.observe(
    { complete: false, scope: { ancestorGenerations: 4, truncated: true } },
    { isEager: false },
    { requestedAncestors: 4 },
  );
  expect(ancHorizon.sourcePartial).toBe(false);
  expect(ancHorizon.incomplete).toBe(false);

  // Descendants horizon matching requested depth -> not partial
  const descHorizon = new ViewScope();
  descHorizon.observe(
    { complete: false, scope: { descendantGenerations: 5, truncated: true } },
    { isEager: false },
    { requestedDescendants: 5 },
  );
  expect(descHorizon.sourcePartial).toBe(false);

  // Early truncation (fewer generations returned than requested) -> partial
  const earlyAnc = new ViewScope();
  earlyAnc.observe(
    { complete: false, scope: { ancestorGenerations: 2, truncated: true } },
    { isEager: false },
    { requestedAncestors: 4 },
  );
  expect(earlyAnc.sourcePartial).toBe(true);

  const earlyDesc = new ViewScope();
  earlyDesc.observe(
    { complete: false, scope: { descendantGenerations: 3, truncated: true } },
    { isEager: false },
    { requestedDescendants: 5 },
  );
  expect(earlyDesc.sourcePartial).toBe(true);

  // Truncation with explicit reason (e.g. API profile limit) -> partial
  const reasoned = new ViewScope();
  reasoned.observe(
    {
      complete: false,
      scope: { ancestorGenerations: 4, truncated: true, reason: 'Profile cap reached' },
    },
    { isEager: false },
    { requestedAncestors: 4 },
  );
  expect(reasoned.sourcePartial).toBe(true);

  // Truncation without generation bounds (e.g. getPeople nuclear query) -> partial
  const nuclearTruncated = new ViewScope();
  nuclearTruncated.observe({ complete: false, scope: { truncated: true } }, { isEager: false });
  expect(nuclearTruncated.sourcePartial).toBe(true);

  // End-to-end through WikiTreeOaksBridge.getScopedPeople
  const dataset = createMockDataset();
  const { ctx, getAncestors, getDescendants, getPeople } = createMockContext(dataset);
  (ctx as unknown as { init?: { sourceInfo?: { isEager: boolean } } }).init = {
    sourceInfo: { isEager: false },
  };
  getAncestors.mockResolvedValue({
    format: 'wikitree',
    complete: false,
    scope: { rootPersonId: 'I3', ancestorGenerations: 4, truncated: true },
    data: { people: [dataset.I3!, dataset.I1!, dataset.I2!] },
  });
  getDescendants.mockResolvedValue({
    format: 'wikitree',
    complete: false,
    scope: { rootPersonId: 'I1', descendantGenerations: 3, truncated: true },
    data: { people: [dataset.I1!, dataset.I3!] },
  });
  getPeople.mockResolvedValue({
    format: 'wikitree',
    complete: false,
    scope: { rootPersonId: 'I3', truncated: false },
    data: { people: [dataset.I3!, dataset.I1!, dataset.I2!] },
  });

  const bridge = createWikiTreeBridge(ctx);
  const ancRes = await bridge.getScopedPeople('Stats', ['I3'], [], { ancestors: 4 });
  expect(ancRes.scope.sourcePartial).toBe(false);
  expect(ancRes.scope.incomplete).toBe(false);

  const descRes = await bridge.getScopedPeople('Stats', ['I1'], [], { descendants: 3 });
  expect(descRes.scope.sourcePartial).toBe(false);
  expect(descRes.scope.incomplete).toBe(false);

  const cappedRes = await bridge.getScopedPeople('Stats', ['I3'], [], { ancestors: 6 });
  expect(cappedRes.scope.sourcePartial).toBe(true);
});
it('preserves qualified dates during sparse enrichment', async () => {
  const { mergeNormalizedPerson } = await import('./index.js');
  const p = normalizeWikiTreePerson({
    Id: 1,
    Name: 'A',
    BirthDate: '1900-03-12',
    DataStatus: { BirthDate: 'before' },
  });
  expect(
    mergeNormalizedPerson(p, normalizeWikiTreePerson({ Id: 1, Name: 'A' })).DataStatus.BirthDate,
  ).toBe('before');
});

it('resolves all 15 supported locales by primary subtag with English fallback', async () => {
  const { resolveLocale, SUPPORTED_LOCALES, ViewScope } = await import('./index.js');
  expect(SUPPORTED_LOCALES).toHaveLength(15);
  for (const loc of SUPPORTED_LOCALES) {
    expect(resolveLocale(loc)).toBe(loc);
    expect(resolveLocale(`${loc.toUpperCase()}-XX`)).toBe(loc);
    const scope = new ViewScope();
    scope.sourcePartial = true;
    scope.clipped = true;
    scope.missingRelatives = true;
    expect(scope.notice(loc).length).toBeGreaterThan(0);
  }
  expect(resolveLocale('  de_DE.UTF-8 ')).toBe('de');
  expect(resolveLocale('pt@euro')).toBe('pt');
  expect(resolveLocale(undefined)).toBe('en');
  expect(resolveLocale('')).toBe('en');
  expect(resolveLocale('ja-JP')).toBe('en');
  expect(resolveLocale('polish')).toBe('en');
});
