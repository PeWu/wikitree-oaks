/**
 * Interactive DOM controller for the Surnames List OAKS plugin: manages controls,
 * paternal/maternal surname rows, cross-generation hover highlighting, unique surname
 * summary ribbon, and WikiTree bridge ancestor queries.
 */
import type {
  ExportFormat,
  ExportOptions,
  ExportResult,
  InitPayload,
  OaksPluginContext,
  SettingsValues,
  ThemeMode,
} from '@oaksjs/plugin';
import { ViewChrome, ViewScope } from 'wikitree-bridge';
import {
  applyOaksTheme,
  createRenderController,
  injectStyle,
  isCancelledError,
} from '@oaksjs/plugin/helpers';
import {
  createWikiTreeBridge,
  type NormalizedWikiTreePerson,
  type WikiTreeOaksBridge,
} from 'wikitree-bridge';
import { exportSurnamesList } from './export.js';
import { getMessages, type SurnamesMessages } from './i18n.js';
import { buildSettingsSchema, parseSettings, type PluginSettings } from './settings.js';
import stylesCss from './styles.css';
import { buildSurnamesModel, type SurnamesModel, type SurnameSlot } from './surnames-model.js';

const APP_ID = 'SurnamesList';
const PROFILE_FIELDS = [
  'Id',
  'Name',
  'FirstName',
  'RealName',
  'LastNameAtBirth',
  'LastNameCurrent',
  'Gender',
  'Father',
  'Mother',
];

/**
 * Stateful UI and data controller backing the Surnames List OAKS plugin lifecycle.
 */
export class SurnamesController {
  private readonly ctx: OaksPluginContext<'wikitree'>;
  private readonly bridge: WikiTreeOaksBridge;
  private scope = new ViewScope();
  private readonly chrome = new ViewChrome();
  private style?: HTMLStyleElement;
  private get notice() {
    return this.scope.notice(this.messages.lang);
  }
  private refreshChrome() {
    this.chrome.update(this.messages, this.notice, this.selectedOaksId, this.currentRootOaksId);
  }
  private readonly renderCtrl = createRenderController();

  private bodyEl!: HTMLElement;
  private emptyEl!: HTMLElement;

  private settings: PluginSettings;
  private theme: ThemeMode;
  private messages: SurnamesMessages;
  private currentRootOaksId: string | null;
  private selectedOaksId: string | null;
  private people = new Map<number, NormalizedWikiTreePerson>();
  private rootNumericId: number | null = null;
  private model: SurnamesModel | null = null;
  private destroyed = false;

  constructor(init: InitPayload, ctx: OaksPluginContext<'wikitree'>) {
    this.ctx = ctx;
    this.settings = parseSettings(init.settings);
    this.theme = init.theme === 'dark' ? 'dark' : 'light';
    this.messages = getMessages(init.locale);
    this.currentRootOaksId = init.rootPersonId ?? null;
    this.selectedOaksId = init.selectedPersonId ?? null;
    this.bridge = createWikiTreeBridge(ctx);
  }

  /** Injects styles, mounts DOM chrome, and fetches the initial ancestor tree. */
  mount(): void {
    this.style = injectStyle(stylesCss, 'surnames-list-oaks-styles');
    applyOaksTheme(this.theme);
    this.buildShell();
    this.chrome.mount(() => {
      if (this.selectedOaksId) this.ctx.setRootPerson(this.selectedOaksId);
    });
    this.refreshChrome();
    void this.loadData();
  }

  /** Switches the root person and reloads their ancestor surnames. */
  async setRoot(personId: string | null): Promise<void> {
    this.currentRootOaksId = personId;
    await this.loadData();
  }

  /** Highlights the selected person across rendered surname slots. */
  setSelected(personId: string | null): void {
    this.selectedOaksId = personId;
    this.refreshChrome();
    this.syncSelected();
  }

  /** Applies updated host settings, reloading ancestors only when generation depth changes. */
  async updateSettings(raw: SettingsValues): Promise<void> {
    const prevGen = this.settings.generations;
    this.settings = parseSettings(raw);
    if (prevGen !== this.settings.generations) {
      await this.loadData();
    } else if (this.model) {
      this.renderModel();
    }
  }

  /** Updates the active light/dark theme attribute. */
  setTheme(theme: ThemeMode): void {
    this.theme = theme === 'dark' ? 'dark' : 'light';
    applyOaksTheme(this.theme);
  }

  /** Switches UI language, updates the host settings schema, and re-renders labels. */
  setLocale(locale: string): void {
    this.messages = getMessages(locale);
    this.refreshChrome();
    this.ctx.setSettingsSchema(buildSettingsSchema(locale));
    if (this.model) {
      this.renderModel();
    } else if (!this.currentRootOaksId) {
      this.showEmpty(this.messages.emptyNoRoot);
    }
  }

  /** Exports the current ancestor surnames table as SVG, PNG, or printable HTML. */
  async handleExport(format: ExportFormat, options?: ExportOptions): Promise<ExportResult> {
    if (!this.model) throw new Error('No surname data available to export.');
    return exportSurnamesList(
      {
        model: this.model,
        rootOaksId: this.currentRootOaksId,
        notice: this.notice,
        showUnknowns: this.settings.showUnknowns,
        theme: this.theme,
        messages: this.messages,
      },
      format,
      options,
    );
  }

  /** Cancels in-flight queries and releases bridge caches. */
  destroy(): void {
    this.destroyed = true;
    this.renderCtrl.cancel();
    this.bridge.destroy();
    this.style?.remove();
    this.chrome.destroy();
  }

  private buildShell(): void {
    const mountTarget = document.getElementById('app')!;
    const root = document.createElement('section');
    root.className = 'sn-root';
    root.setAttribute('aria-label', this.messages.title);

    this.bodyEl = document.createElement('div');
    this.bodyEl.className = 'sn-body';

    this.emptyEl = document.createElement('div');
    this.emptyEl.className = 'sn-empty';
    this.emptyEl.hidden = true;

    root.append(this.bodyEl, this.emptyEl);
    mountTarget.replaceChildren(root);
  }

  private showEmpty(msg: string): void {
    this.bodyEl.replaceChildren();
    this.emptyEl.textContent = msg;
    this.emptyEl.hidden = false;
  }

  private hideEmpty(): void {
    this.emptyEl.hidden = true;
  }

  private async loadData(): Promise<void> {
    const { isCurrent, signal } = this.renderCtrl.begin();
    const scope = new ViewScope();
    this.scope = scope;
    this.bridge.clearCache();
    this.people.clear();
    this.model = null;
    this.rootNumericId = null;
    this.refreshChrome();
    if (!this.currentRootOaksId) {
      this.showEmpty(this.messages.emptyNoRoot);
      return;
    }

    this.showEmpty(this.messages.loading);

    try {
      const rootNumStr = await this.bridge.resolveNumericRootId(
        this.currentRootOaksId,
        signal,
        scope,
      );
      if (!isCurrent() || this.destroyed) return;

      const { people: peopleRecord } = await this.bridge.getScopedPeople(
        APP_ID,
        [rootNumStr],
        PROFILE_FIELDS,
        { signal, scope, ancestors: this.settings.generations, limit: 1000 },
      );
      if (!isCurrent() || this.destroyed) return;

      const loaded = new Map<number, NormalizedWikiTreePerson>();
      for (const p of Object.values(peopleRecord)) {
        if (p.Id > 0) loaded.set(p.Id, p);
      }
      if (loaded.size === 0) throw new Error('No profiles returned');

      const rootNum = Number(rootNumStr);
      if (!loaded.has(rootNum)) throw new Error('Missing requested root');
      this.rootNumericId = rootNum;
      this.people = loaded;
      this.model = buildSurnamesModel(this.people, this.rootNumericId, this.settings.generations);
      this.refreshChrome();
      this.hideEmpty();
      this.renderModel();
    } catch (err) {
      if (isCancelledError(err) || !isCurrent() || this.destroyed) return;
      this.people.clear();
      this.rootNumericId = null;
      this.model = null;
      this.showEmpty(this.messages.emptyError(this.currentRootOaksId));
    }
  }

  private highlightSurname(key: string | null): void {
    const els = this.bodyEl.querySelectorAll<HTMLElement>('[data-surname-key]');
    for (const el of els) {
      el.classList.toggle('is-surname-match', Boolean(key && el.dataset.surnameKey === key));
    }
  }

  private createSlotButton(slot: SurnameSlot): HTMLElement {
    if (!slot.person) {
      const span = document.createElement('span');
      span.className = 'sn-item is-unknown';
      span.textContent = '[?]';
      return span;
    }
    const btn = document.createElement('button');
    btn.type = 'button';
    const genCls = `gen-${Math.min(6, slot.generation)}`;
    const isSel = Boolean(this.selectedOaksId && slot.oaksId === this.selectedOaksId);
    btn.className = `sn-item ${genCls} ${slot.isNew ? 'is-new' : 'is-repeat'}${isSel ? ' is-selected' : ''}`;
    btn.textContent = slot.surname;
    if (!slot.normalizedKey)
      btn.setAttribute(
        'aria-label',
        this.messages.lang === 'pl' ? 'Nieznane nazwisko' : 'Unknown surname',
      );
    btn.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        if (!event.repeat && slot.oaksId && slot.oaksId !== this.currentRootOaksId)
          this.ctx.setRootPerson(slot.oaksId);
      }
    });
    btn.title = `${slot.displayName} (${this.messages.genLabel(slot.generation)})`;
    btn.dataset.surnameKey = slot.normalizedKey;
    if (slot.oaksId) btn.dataset.oaksId = slot.oaksId;

    btn.addEventListener('focus', () => this.highlightSurname(slot.normalizedKey));
    btn.addEventListener('blur', () => this.highlightSurname(null));
    btn.addEventListener('mouseenter', () => this.highlightSurname(slot.normalizedKey));
    btn.addEventListener('mouseleave', () => this.highlightSurname(null));
    btn.addEventListener('click', () => {
      if (!slot.oaksId) return;
      this.selectedOaksId = slot.oaksId;
      this.refreshChrome();
      this.syncSelected();
      this.ctx.selectPerson(slot.oaksId);
    });
    btn.addEventListener('dblclick', () => {
      if (slot.oaksId && slot.oaksId !== this.currentRootOaksId) {
        this.ctx.setRootPerson(slot.oaksId);
      }
    });
    return btn;
  }

  private renderModel(): void {
    if (!this.model) return;
    const model = this.model;
    this.bodyEl.replaceChildren();

    // Root banner
    const rootBanner = document.createElement('div');
    rootBanner.className = 'sn-root-banner';
    const rootSubtitle = document.createElement('span');
    rootSubtitle.className = 'sn-root-name';
    rootSubtitle.textContent = this.messages.heading(model.rootName);
    const summary = document.createElement('p');
    summary.className = 'sn-summary';
    summary.setAttribute('role', 'status');
    summary.textContent = this.messages.summary(model.uniqueSurnames.length, model.knownCount);
    rootBanner.append(rootSubtitle, this.createSlotButton(model.rootSlot), summary);
    this.bodyEl.append(rootBanner);

    // Column headers
    if (model.rows.length > 0) {
      const headers = document.createElement('div');
      headers.className = 'sn-col-headers';
      const spacer = document.createElement('div');
      const patHead = document.createElement('div');
      patHead.className = 'sn-col-title is-pat';
      patHead.textContent = this.messages.paternal;
      const matHead = document.createElement('div');
      matHead.className = 'sn-col-title is-mat';
      matHead.textContent = this.messages.maternal;
      headers.append(spacer, patHead, matHead);
      this.bodyEl.append(headers);
    }

    // Generation rows
    for (const row of model.rows) {
      const rowEl = document.createElement('div');
      rowEl.className = 'sn-gen-row';

      const badge = document.createElement('div');
      badge.className = 'sn-gen-badge';
      badge.textContent = this.messages.genLabel(row.generation);

      const patCol = document.createElement('div');
      patCol.className = 'sn-col is-pat';
      for (const slot of row.paternal) {
        if (!this.settings.showUnknowns && !slot.person) continue;
        patCol.append(this.createSlotButton(slot));
      }

      const matCol = document.createElement('div');
      matCol.className = 'sn-col is-mat';
      for (const slot of row.maternal) {
        if (!this.settings.showUnknowns && !slot.person) continue;
        matCol.append(this.createSlotButton(slot));
      }

      rowEl.append(badge, patCol, matCol);
      this.bodyEl.append(rowEl);
    }

    // Unique surnames ribbon
    if (model.uniqueSurnames.length > 0) {
      const ribbon = document.createElement('div');
      ribbon.className = 'sn-ribbon';
      const label = document.createElement('span');
      label.className = 'sn-ribbon-label';
      label.textContent = this.messages.uniqueSurnamesLabel;
      ribbon.append(label);

      for (const item of model.uniqueSurnames) {
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'sn-chip';
        chip.dataset.surnameKey = item.normalizedKey;
        chip.textContent = item.count > 1 ? `${item.surname} ×${item.count}` : item.surname;
        chip.addEventListener('focus', () => this.highlightSurname(item.normalizedKey));
        chip.addEventListener('blur', () => this.highlightSurname(null));
        chip.addEventListener('mouseenter', () => this.highlightSurname(item.normalizedKey));
        chip.addEventListener('mouseleave', () => this.highlightSurname(null));
        ribbon.append(chip);
      }
      this.bodyEl.append(ribbon);
    }

    const hint = document.createElement('p');
    hint.className = 'sn-hint';
    hint.textContent = this.messages.focusHint;
    this.bodyEl.append(hint);
  }

  private syncSelected(): void {
    for (const el of this.bodyEl.querySelectorAll<HTMLElement>('.sn-item[data-oaks-id]')) {
      el.classList.toggle(
        'is-selected',
        Boolean(this.selectedOaksId && el.dataset.oaksId === this.selectedOaksId),
      );
    }
  }
}
