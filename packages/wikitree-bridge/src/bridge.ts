import { ViewScope } from './scope.js';
import type { OaksPluginContext } from '@oaksjs/plugin';
import { createMediaCache, type MediaCache } from '@oaksjs/plugin/helpers';
import type { WikiTreeData, WikiTreePerson } from '@oaksjs/plugin/types';
import {
  formatWikiTreeDate,
  formatWikiTreeName,
  mergeNormalizedPerson,
  normalizeWikiTreePerson,
  type NormalizedWikiTreePerson,
} from './normalize.js';

export type StatusLevel = 'notice' | 'warning' | 'error';

export interface WikiTreeBridgeCallbacks {
  onStatus?: (level: StatusLevel, message: string) => void;
  onClearStatus?: () => void;
  onInfoPanel?: (html: string, visible: boolean) => void;
  onNavigatePerson?: (oaksPersonId: string) => void;
  onSelectPerson?: (oaksPersonId: string) => void;
}

export interface GetPeopleOptions {
  signal?: AbortSignal;
  scope?: ViewScope;
  ancestors?: number;
  descendants?: number;
  nuclear?: number;
  minGeneration?: number;
  limit?: number;
  start?: number;
  siblings?: number;
  [key: string]: unknown;
}

export interface GetRelativesOptions {
  signal?: AbortSignal;
  getParents?: boolean;
  getChildren?: boolean;
  getSiblings?: boolean;
  getSpouses?: boolean;
  [key: string]: unknown;
}

export interface PostToApiRequest {
  action: string;
  appId?: string;
  key?: string | number;
  keys?: string | Array<string | number>;
  fields?: string | string[];
  depth?: number;
  ancestors?: number;
  descendants?: number;
  nuclear?: number;
  limit?: number;
  start?: number;
  getParents?: boolean | number;
  getChildren?: boolean | number;
  getSiblings?: boolean | number;
  getSpouses?: boolean | number;
  [key: string]: unknown;
}

export type GetPeopleTuple = [
  status: string,
  resultByKey: Record<string, { Id?: number; Name?: string; status: string }>,
  people: Record<string, NormalizedWikiTreePerson>,
];

export class ViewError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ViewError';
  }
}

export abstract class ViewBase {
  abstract meta(): {
    title: string;
    description: string;
    docs: string;
    params?: string[];
  };
  abstract init(
    containerSelector: string,
    personId: string | number,
    params?: Record<string, string>,
  ): void | Promise<void>;
  close(): void {
    // Optional cleanup hook
  }
}

/**
 * Compatible wrapper matching `WikiTreeAPI.Person` from `wikitree-dynamic-tree/WikiTreeAPI.js`.
 */
export class WikiTreePersonModel {
  readonly _data: NormalizedWikiTreePerson;

  constructor(data: NormalizedWikiTreePerson) {
    this._data = data;
  }

  getId(): number {
    return this._data.Id;
  }

  getName(): string {
    return this._data.Name;
  }

  getGender(): string {
    return this._data.Gender;
  }

  getBirthDate(): string {
    return this._data.BirthDate;
  }

  getBirthLocation(): string {
    return this._data.BirthLocation;
  }

  getDeathDate(): string {
    return this._data.DeathDate;
  }

  getDeathLocation(): string {
    return this._data.DeathLocation;
  }

  getFatherId(): number {
    return this._data.Father;
  }

  getMotherId(): number {
    return this._data.Mother;
  }

  getDisplayName(): string {
    return this._data.ShortName || this._data.LongNamePrivate || this._data.Name;
  }

  getPhotoUrl(): string | undefined {
    return this._data.PhotoData?.url ?? this._data.Photo;
  }

  getParents(): Record<string, NormalizedWikiTreePerson> | undefined {
    return this._data.Parents;
  }

  getSpouses(): Record<string, NormalizedWikiTreePerson> | undefined {
    return this._data.Spouses;
  }

  getChildren(): Record<string, NormalizedWikiTreePerson> | undefined {
    return this._data.Children;
  }

  getSiblings(): Record<string, NormalizedWikiTreePerson> | undefined {
    return this._data.Siblings;
  }

  hasChildren(): boolean {
    return Boolean(this._data.Children && Object.keys(this._data.Children).length > 0);
  }
}

export interface WikiTreeApiCompat {
  Person: typeof WikiTreePersonModel;
  getPerson: (
    appId: string,
    id: string | number,
    fields?: string | string[],
    options?: Record<string, unknown>,
  ) => Promise<WikiTreePersonModel | null>;
  getPeople: (
    appId: string,
    keys: string | number | Array<string | number>,
    fields?: string | string[],
    options?: GetPeopleOptions,
  ) => Promise<GetPeopleTuple>;
  getAncestors: (
    appId: string,
    id: string | number,
    depth?: number,
    fields?: string | string[],
  ) => Promise<NormalizedWikiTreePerson[]>;
  getRelatives: (
    appId: string,
    keys: string | number | Array<string | number>,
    fields?: string | string[],
    options?: GetRelativesOptions,
  ) => Promise<Array<{ key: string; person: NormalizedWikiTreePerson }>>;
  postToAPI: (postData: PostToApiRequest, signal?: AbortSignal) => Promise<unknown[]>;
  cookie: (key?: string, value?: string | null) => string | Record<string, string> | null;
}

export interface WtViewRegistryCompat {
  session: {
    lm: {
      user: {
        isLoggedIn: () => boolean;
        id: number | null;
        name: string | null;
      };
    };
  };
  showNotice: (message: string) => void;
  showWarning: (message: string) => void;
  showError: (message: string) => void;
  clearStatus: () => void;
  setInfoPanel: (html: string) => void;
  showInfoPanel: () => void;
  hideInfoPanel: () => void;
  updatePerson: (personId: string | number) => void;
  selectPerson: (personId: string | number) => void;
}

function normalizeKeys(keys: string | number | Array<string | number> | undefined): string[] {
  if (keys == null) return [];
  if (Array.isArray(keys)) {
    return keys
      .flatMap((k) => String(k).split(','))
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return String(keys)
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

function throwIfAborted(signal?: AbortSignal): void {
  if (signal?.aborted) {
    throw new DOMException('Aborted', 'AbortError');
  }
}

/**
 * Offline WikiTree-to-OAKS bridge backed by `OaksPluginContext<'wikitree'>`.
 * Translates `wikitree-dynamic-tree`'s `WikiTreeAPI` and `wtViewRegistry` calls
 * into sandboxed OAKS protocol queries with zero network egress.
 */
export class WikiTreeOaksBridge {
  private readonly ctx: OaksPluginContext<'wikitree'>;
  private readonly callbacks: WikiTreeBridgeCallbacks;
  private readonly peopleByNumericId = new Map<number, NormalizedWikiTreePerson>();
  private readonly peopleByOaksId = new Map<string, NormalizedWikiTreePerson>();
  private readonly numericIdToOaksId = new Map<number, string>();
  private readonly oaksIdToNumericId = new Map<string, number>();
  private readonly mediaIndex = new Map<string, string>();
  private readonly cookieJar = new Map<string, string>();
  private readonly mediaCache: MediaCache;
  private infoPanelHtml = '';
  private savedGlobals: Record<string, unknown> | null = null;
  private installedTarget: Record<string, unknown> | null = null;

  readonly WikiTreeAPI: WikiTreeApiCompat;
  readonly wtViewRegistry: WtViewRegistryCompat;

  constructor(ctx: OaksPluginContext<'wikitree'>, callbacks: WikiTreeBridgeCallbacks = {}) {
    this.ctx = ctx;
    this.callbacks = callbacks;
    this.mediaCache = createMediaCache(ctx);

    this.WikiTreeAPI = {
      Person: WikiTreePersonModel,
      getPerson: (appId, id, fields, options) => this.getPerson(appId, id, fields, options),
      getPeople: (appId, keys, fields, options) => this.getPeople(appId, keys, fields, options),
      getAncestors: (appId, id, depth, fields) => this.getAncestors(appId, id, depth, fields),
      getRelatives: (appId, keys, fields, options) =>
        this.getRelatives(appId, keys, fields, options),
      postToAPI: (postData, signal) => this.postToAPI(postData, signal),
      cookie: (key, value) => this.cookie(key, value),
    };

    this.wtViewRegistry = {
      session: {
        lm: {
          user: {
            isLoggedIn: () => false,
            id: null,
            name: null,
          },
        },
      },
      showNotice: (message) => this.callbacks.onStatus?.('notice', message),
      showWarning: (message) => this.callbacks.onStatus?.('warning', message),
      showError: (message) => this.callbacks.onStatus?.('error', message),
      clearStatus: () => this.callbacks.onClearStatus?.(),
      setInfoPanel: (html) => {
        this.infoPanelHtml = html;
        this.callbacks.onInfoPanel?.(html, false);
      },
      showInfoPanel: () => {
        this.callbacks.onInfoPanel?.(this.infoPanelHtml, true);
      },
      hideInfoPanel: () => {
        this.callbacks.onInfoPanel?.(this.infoPanelHtml, false);
      },
      updatePerson: (personId) => {
        const oaksId = this.resolveToOaksId(personId);
        if (oaksId) {
          this.ctx.setRootPerson(oaksId);
          this.callbacks.onNavigatePerson?.(oaksId);
        }
      },
      selectPerson: (personId) => {
        const oaksId = this.resolveToOaksId(personId);
        if (oaksId) {
          this.ctx.selectPerson(oaksId);
          this.callbacks.onSelectPerson?.(oaksId);
        }
      },
    };
  }

  /** Resolves a numeric WikiTree Id or OAKS Name string to the canonical OAKS personId. */
  resolveToOaksId(key: string | number | null | undefined): string | null {
    if (key == null) return null;
    const raw = String(key).trim();
    if (!raw) return null;

    if (this.peopleByOaksId.has(raw)) return raw;
    if (/^\d+$/.test(raw)) {
      const num = Number.parseInt(raw, 10);
      const mapped = this.numericIdToOaksId.get(num);
      if (mapped) return mapped;
    }
    return raw;
  }

  /** Resolves an OAKS personId (or numeric key) to its deterministic WikiTree numeric Id. */
  resolveToNumericId(key: string | number | null | undefined): number | null {
    if (key == null) return null;
    const raw = String(key).trim();
    if (!raw) return null;

    const fromOaks = this.oaksIdToNumericId.get(raw);
    if (fromOaks !== undefined) return fromOaks;
    if (/^\d+$/.test(raw)) {
      const num = Number.parseInt(raw, 10);
      if (this.peopleByNumericId.has(num)) return num;
    }
    return null;
  }

  /** Looks up a cached normalized person by either numeric Id or OAKS Name. */
  getCachedPerson(key: string | number): NormalizedWikiTreePerson | undefined {
    const raw = String(key).trim();
    if (!raw) return undefined;
    if (this.peopleByOaksId.has(raw)) return this.peopleByOaksId.get(raw);
    if (/^\d+$/.test(raw)) {
      return this.peopleByNumericId.get(Number.parseInt(raw, 10));
    }
    return undefined;
  }

  /** Loads and returns a person's blob URL portrait via sandboxed OAKS `getMedia`, if available. */
  async getPhotoBlobUrl(
    personOrKey: NormalizedWikiTreePerson | string | number,
    maxWidth = 128,
    maxHeight = 128,
  ): Promise<string | null> {
    const person =
      typeof personOrKey === 'object' ? personOrKey : this.getCachedPerson(personOrKey);
    if (!person) return null;
    const mediaId =
      this.mediaIndex.get(person.Name) ??
      (typeof person.Photo === 'string' && person.Photo ? person.Photo : undefined);
    if (!mediaId) return null;
    return this.mediaCache.get(mediaId, { maxWidth, maxHeight });
  }

  /** Clears cached profiles and revokes loaded media blob URLs. */
  clearCache(): void {
    this.peopleByNumericId.clear();
    this.peopleByOaksId.clear();
    this.numericIdToOaksId.clear();
    this.oaksIdToNumericId.clear();
    this.mediaIndex.clear();
    this.mediaCache.clear();
  }

  /** Releases caches and restores any patched globals. */
  destroy(): void {
    this.uninstallGlobals();
    this.clearCache();
    this.cookieJar.clear();
  }

  /**
   * Optionally installs `WikiTreeAPI`, `wtViewRegistry`, `View`, `ViewError`,
   * `wtDate`, and `wtCompleteName` onto a global object (e.g. `window`) for legacy
   * views written as non-module scripts. Restored cleanly on `uninstallGlobals()` / `destroy()`.
   */
  installGlobals(
    target: Record<string, unknown> = globalThis as unknown as Record<string, unknown>,
  ): void {
    if (this.installedTarget) {
      this.uninstallGlobals();
    }
    const patch: Record<string, unknown> = {
      WikiTreeAPI: this.WikiTreeAPI,
      wtViewRegistry: this.wtViewRegistry,
      View: ViewBase,
      ViewError,
      wtDate: formatWikiTreeDate,
      wtCompleteName: formatWikiTreeName,
    };
    const saved: Record<string, unknown> = {};
    for (const key of Object.keys(patch)) {
      saved[key] = target[key];
      target[key] = patch[key];
    }
    this.savedGlobals = saved;
    this.installedTarget = target;
  }

  uninstallGlobals(): void {
    if (!this.installedTarget || !this.savedGlobals) return;
    for (const [key, prev] of Object.entries(this.savedGlobals)) {
      if (prev === undefined) {
        delete this.installedTarget[key];
      } else {
        this.installedTarget[key] = prev;
      }
    }
    this.installedTarget = null;
    this.savedGlobals = null;
  }

  /**
   * Ensures an OAKS `personId` is fetched and returns its canonical numeric WikiTree `Id`
   * (useful for passing to views whose `init(selector, personId)` expects numeric IDs).
   */
  async resolveNumericRootId(
    oaksPersonId: string,
    signal?: AbortSignal,
    scope?: ViewScope,
  ): Promise<string> {
    throwIfAborted(signal);
    const existing = this.oaksIdToNumericId.get(oaksPersonId);
    if (existing !== undefined) return String(existing);

    const res = await this.ctx.getPeople(
      {
        ids: [oaksPersonId],
        depth: 0,
        includeParents: true,
        includeSpouses: true,
        includeChildren: true,
        includeSiblings: true,
      },
      { signal },
    );
    throwIfAborted(signal);
    scope?.observe(res, this.ctx.init?.sourceInfo);
    this.ingestData(res.data);
    const num = this.oaksIdToNumericId.get(oaksPersonId);
    return num !== undefined ? String(num) : oaksPersonId;
  }

  private ingestData(data: WikiTreeData | undefined): NormalizedWikiTreePerson[] {
    if (!data) return [];
    if (data.mediaIndex) {
      for (const [k, v] of Object.entries(data.mediaIndex)) {
        if (k && v) this.mediaIndex.set(k, v);
      }
    }

    const ingested: NormalizedWikiTreePerson[] = [];
    for (const raw of data.people ?? []) {
      const normalized = normalizeWikiTreePerson(raw, true);
      const merged = this.storePerson(normalized);
      ingested.push(merged);

      for (const relGroup of [
        normalized.Parents,
        normalized.Spouses,
        normalized.Children,
        normalized.Siblings,
      ]) {
        if (!relGroup) continue;
        for (const rel of Object.values(relGroup)) {
          this.storePerson(rel);
        }
      }
    }
    return ingested;
  }

  private storePerson(person: NormalizedWikiTreePerson): NormalizedWikiTreePerson {
    const existing =
      (person.Id > 0 ? this.peopleByNumericId.get(person.Id) : undefined) ??
      (person.Name ? this.peopleByOaksId.get(person.Name) : undefined);
    const merged = mergeNormalizedPerson(existing, person);

    if (merged.Id > 0) {
      this.peopleByNumericId.set(merged.Id, merged);
      if (merged.Name) {
        this.numericIdToOaksId.set(merged.Id, merged.Name);
        this.oaksIdToNumericId.set(merged.Name, merged.Id);
      }
    }
    if (merged.Name) {
      this.peopleByOaksId.set(merged.Name, merged);
    }
    return merged;
  }

  async getPerson(
    _appId: string,
    id: string | number,
    _fields?: string | string[],
    _options?: Record<string, unknown>,
    signal?: AbortSignal,
  ): Promise<WikiTreePersonModel | null> {
    throwIfAborted(signal);
    const oaksId = this.resolveToOaksId(id);
    if (!oaksId) return null;

    const res = await this.ctx.getPeople(
      {
        ids: [oaksId],
        depth: 0,
        includeParents: true,
        includeSpouses: true,
        includeChildren: true,
        includeSiblings: true,
      },
      { signal },
    );
    throwIfAborted(signal);
    this.ingestData(res.data);

    const found = this.getCachedPerson(id) ?? this.getCachedPerson(oaksId);
    return found ? new WikiTreePersonModel(found) : null;
  }

  async getScopedPeople(
    appId: string,
    keys: string | number | Array<string | number>,
    fields?: string | string[],
    options: GetPeopleOptions = {},
  ) {
    const scope = options.scope ?? new ViewScope();
    const [, byKey, people] = await this.getPeople(appId, keys, fields, { ...options, scope });
    return { people, byKey, scope };
  }

  async getPeople(
    _appId: string,
    keys: string | number | Array<string | number>,
    _fields?: string | string[],
    options: GetPeopleOptions = {},
  ): Promise<GetPeopleTuple> {
    const { signal } = options;
    throwIfAborted(signal);
    const rawKeys = normalizeKeys(keys);
    if (rawKeys.length === 0) {
      return ['', {}, {}];
    }

    const mappedKeys = rawKeys.map((rawKey) => ({
      rawKey,
      oaksId: this.resolveToOaksId(rawKey) ?? rawKey,
    }));

    const ancestors =
      typeof options.ancestors === 'number' && options.ancestors > 0
        ? Math.trunc(options.ancestors)
        : 0;
    const descendants =
      typeof options.descendants === 'number' && options.descendants > 0
        ? Math.trunc(options.descendants)
        : 0;
    const nuclear =
      typeof options.nuclear === 'number' && options.nuclear > 0 ? Math.trunc(options.nuclear) : 0;
    const limit =
      typeof options.limit === 'number' && options.limit > 0 ? Math.trunc(options.limit) : 1000;

    const collected = new Map<string, NormalizedWikiTreePerson>();
    const addCollected = (list: NormalizedWikiTreePerson[]) => {
      for (const person of list) {
        const key = person.Id > 0 ? String(person.Id) : person.Name;
        if (!key) continue;
        const existing = collected.get(key);
        collected.set(key, mergeNormalizedPerson(existing, person));
      }
    };

    const tasks: Array<Promise<void>> = [];

    if (ancestors > 0) {
      for (const { oaksId } of mappedKeys) {
        tasks.push(
          this.ctx
            .getAncestors({ personId: oaksId, generations: ancestors }, { signal })
            .then((res) => {
              throwIfAborted(signal);
              options.scope?.observe(res, this.ctx.init?.sourceInfo, {
                requestedAncestors: ancestors,
              });
              const profiles = this.ingestData(res.data);
              addCollected(profiles);
            }),
        );
      }
    }

    if (descendants > 0) {
      for (const { oaksId } of mappedKeys) {
        tasks.push(
          this.ctx
            .getDescendants({ personId: oaksId, generations: descendants }, { signal })
            .then((res) => {
              throwIfAborted(signal);
              options.scope?.observe(res, this.ctx.init?.sourceInfo, {
                requestedDescendants: descendants,
              });
              const profiles = this.ingestData(res.data);
              addCollected(profiles);
            }),
        );
      }
    }

    if (nuclear > 0 || (ancestors === 0 && descendants === 0)) {
      const uniqueOaksIds = [...new Set(mappedKeys.map((k) => k.oaksId))];
      tasks.push(
        this.ctx
          .getPeople(
            {
              ids: uniqueOaksIds,
              depth: nuclear,
              includeParents: true,
              includeSpouses: true,
              includeChildren: true,
              includeSiblings: true,
            },
            { signal },
          )
          .then((res) => {
            throwIfAborted(signal);
            options.scope?.observe(res, this.ctx.init?.sourceInfo);
            const profiles = this.ingestData(res.data);
            addCollected(profiles);
          }),
      );
    }

    await Promise.all(tasks);
    throwIfAborted(signal);
    if (options.scope && collected.size > limit) options.scope.clipped = true;
    // Prioritise requested profiles over relatives, even for root-last responses.
    const requested = new Set(mappedKeys.map((k) => k.oaksId));
    const ordered = [...collected].sort(
      ([, a], [, b]) => Number(requested.has(b.Name)) - Number(requested.has(a.Name)),
    );

    const peopleRecord: Record<string, NormalizedWikiTreePerson> = {};
    let count = 0;
    for (const [idKey, person] of ordered) {
      if (count >= limit) break;
      peopleRecord[idKey] = person;
      count++;
    }

    const resultByKey: Record<string, { Id?: number; Name?: string; status: string }> = {};
    for (const { rawKey, oaksId } of mappedKeys) {
      const found = this.getCachedPerson(rawKey) ?? this.getCachedPerson(oaksId);
      if (found && collected.has(found.Id ? String(found.Id) : found.Name)) {
        resultByKey[rawKey] = { Id: found.Id, Name: found.Name, status: '' };
      } else {
        resultByKey[rawKey] = { status: 'Not found' };
      }
    }

    return ['', resultByKey, peopleRecord];
  }

  async getAncestors(
    _appId: string,
    id: string | number,
    depth = 5,
    _fields?: string | string[],
    signal?: AbortSignal,
  ): Promise<NormalizedWikiTreePerson[]> {
    throwIfAborted(signal);
    const oaksId = this.resolveToOaksId(id);
    if (!oaksId) return [];
    const res = await this.ctx.getAncestors(
      {
        personId: oaksId,
        generations: Math.max(0, Math.trunc(depth)),
      },
      { signal },
    );
    throwIfAborted(signal);
    return this.ingestData(res.data);
  }

  async getRelatives(
    _appId: string,
    keys: string | number | Array<string | number>,
    _fields?: string | string[],
    options: GetRelativesOptions = {},
  ): Promise<Array<{ key: string; person: NormalizedWikiTreePerson }>> {
    const { signal } = options;
    throwIfAborted(signal);
    const rawKeys = normalizeKeys(keys);
    if (rawKeys.length === 0) return [];
    const oaksIds = rawKeys.map((k) => this.resolveToOaksId(k) ?? k);
    const anyFlag =
      options.getParents !== undefined ||
      options.getChildren !== undefined ||
      options.getSiblings !== undefined ||
      options.getSpouses !== undefined;

    const res = await this.ctx.getPeople(
      {
        ids: oaksIds,
        depth: 0,
        includeParents: anyFlag ? Boolean(options.getParents) : true,
        includeChildren: anyFlag ? Boolean(options.getChildren) : true,
        includeSiblings: anyFlag ? Boolean(options.getSiblings) : true,
        includeSpouses: anyFlag ? Boolean(options.getSpouses) : true,
      },
      { signal },
    );
    throwIfAborted(signal);
    this.ingestData(res.data);

    const out: Array<{ key: string; person: NormalizedWikiTreePerson }> = [];
    for (let i = 0; i < rawKeys.length; i++) {
      const person = this.getCachedPerson(rawKeys[i]!) ?? this.getCachedPerson(oaksIds[i]!);
      if (person) {
        out.push({ key: rawKeys[i]!, person });
      }
    }
    return out;
  }

  async postToAPI(postData: PostToApiRequest, signal?: AbortSignal): Promise<unknown[]> {
    throwIfAborted(signal);
    const appId = postData.appId ?? 'OAKS';
    const action = postData.action;

    switch (action) {
      case 'getPerson':
      case 'getProfile': {
        const key = postData.key ?? normalizeKeys(postData.keys)[0];
        if (key == null) return [{ status: 'Missing key' }];
        const model = await this.getPerson(appId, key, postData.fields, undefined, signal);
        throwIfAborted(signal);
        if (!model) return [{ status: 'Not found', user_name: String(key) }];
        return [
          { status: '', user_name: model.getName(), person: model._data, profile: model._data },
        ];
      }

      case 'getPeople': {
        const [status, resultByKey, people] = await this.getPeople(
          appId,
          postData.keys ?? (postData.key != null ? [postData.key] : []),
          postData.fields,
          {
            signal,
            ancestors: postData.ancestors,
            descendants: postData.descendants,
            nuclear: postData.nuclear,
            limit: postData.limit,
            start: postData.start,
          },
        );
        throwIfAborted(signal);
        return [{ status, resultByKey, people }];
      }

      case 'getAncestors': {
        const key = postData.key ?? normalizeKeys(postData.keys)[0];
        if (key == null) return [{ status: 'Missing key', ancestors: [] }];
        const ancestors = await this.getAncestors(
          appId,
          key,
          postData.depth ?? 5,
          postData.fields,
          signal,
        );
        throwIfAborted(signal);
        return [{ status: '', ancestors }];
      }

      case 'getRelatives': {
        const items = await this.getRelatives(
          appId,
          postData.keys ?? (postData.key != null ? [postData.key] : []),
          postData.fields,
          {
            signal,
            getParents: Boolean(postData.getParents),
            getChildren: Boolean(postData.getChildren),
            getSiblings: Boolean(postData.getSiblings),
            getSpouses: Boolean(postData.getSpouses),
          },
        );
        throwIfAborted(signal);
        return [{ status: '', items }];
      }

      default:
        throw new ViewError(
          `WikiTree API action "${action}" is not available in offline OAKS mode.`,
        );
    }
  }

  cookie(key?: string, value?: string | null): string | Record<string, string> | null {
    if (key === undefined) {
      return Object.fromEntries(this.cookieJar.entries());
    }
    if (value === undefined) {
      return this.cookieJar.get(key) ?? null;
    }
    if (value === null) {
      this.cookieJar.delete(key);
      return null;
    }
    this.cookieJar.set(key, String(value));
    return String(value);
  }
}

export function createWikiTreeBridge(
  ctx: OaksPluginContext<'wikitree'>,
  callbacks?: WikiTreeBridgeCallbacks,
): WikiTreeOaksBridge {
  return new WikiTreeOaksBridge(ctx, callbacks);
}
