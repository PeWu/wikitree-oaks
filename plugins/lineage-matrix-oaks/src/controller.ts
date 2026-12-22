/**
 * Interactive DOM controller for the Lineage Matrix OAKS plugin: manages header chrome,
 * orthogonal CSS grid rendering, hover lineage-path highlighting, parent quick-jump bar,
 * drag-to-pan/zoom, and WikiTree bridge data loading.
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
import { exportLineageMatrix } from './export.js';
import { getMessages, type Messages } from './i18n.js';
import {
  buildLineageMatrixLayout,
  formatShortYears,
  getPersonLabel,
  getSpouseEntries,
  type LineageMatrixLayout,
} from './matrix-model.js';
import { buildSettingsSchema, parseSettings, type PluginSettings } from './settings.js';
import stylesCss from './styles.css';

const APP_ID = 'LineageMatrix';
const PROFILE_FIELDS = [
  'Id',
  'Name',
  'Derived.ShortName',
  'FirstName',
  'LastNameAtBirth',
  'Gender',
  'BirthDate',
  'DeathDate',
  'Father',
  'Mother',
  'Parents',
  'Spouses',
];

const MIN_ZOOM = 0.5;
const MAX_ZOOM = 2.0;
const ZOOM_STEP = 0.15;

/**
 * Builds an accessible inline vector gender icon (`Male`, `Female`, or `?`).
 */
function createGenderSvg(gender: string, messages: Messages): HTMLElement {
  const wrap = document.createElement('span');
  if (gender === 'Male') {
    wrap.className = 'lm-gender is-male';
    wrap.setAttribute('role', 'img');
    wrap.setAttribute('aria-label', messages.genderMale);
    wrap.title = messages.genderMale;
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', '13');
    svg.setAttribute('height', '13');
    svg.setAttribute('viewBox', '0 0 16 16');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '1.8');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    circle.setAttribute('cx', '6.5');
    circle.setAttribute('cy', '9.5');
    circle.setAttribute('r', '4');
    const stem = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    stem.setAttribute('d', 'M9.5 6.5L14 2M10.5 2H14V5.5');
    svg.append(circle, stem);
    wrap.append(svg);
    return wrap;
  }

  if (gender === 'Female') {
    wrap.className = 'lm-gender is-female';
    wrap.setAttribute('role', 'img');
    wrap.setAttribute('aria-label', messages.genderFemale);
    wrap.title = messages.genderFemale;
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', '13');
    svg.setAttribute('height', '13');
    svg.setAttribute('viewBox', '0 0 16 16');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '1.8');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    circle.setAttribute('cx', '8');
    circle.setAttribute('cy', '6');
    circle.setAttribute('r', '4');
    const cross = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    cross.setAttribute('d', 'M8 10V15M5.5 12.5H10.5');
    svg.append(circle, cross);
    wrap.append(svg);
    return wrap;
  }

  wrap.className = 'lm-gender is-unknown';
  wrap.setAttribute('role', 'img');
  wrap.setAttribute('aria-label', messages.genderUnknown);
  wrap.title = messages.genderUnknown;
  wrap.textContent = '?';
  return wrap;
}

/**
 * Stateful UI and data controller backing the Lineage Matrix OAKS plugin lifecycle.
 */
export class LineageMatrixController {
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

  private rootEl!: HTMLElement;
  private statusEl!: HTMLElement;
  private legendEl!: HTMLElement;
  private bannerEl!: HTMLElement;
  private parentBarEl!: HTMLElement;
  private scrollerEl!: HTMLElement;
  private zoomSizerEl!: HTMLElement;
  private zoomStageEl!: HTMLElement;
  private emptyEl!: HTMLElement;
  private zoomLabelEl!: HTMLButtonElement;
  private resizeObserver?: ResizeObserver;
  private userAdjustedZoom = false;

  private settings: PluginSettings;
  private theme: ThemeMode;
  private messages: Messages;
  private currentRootOaksId: string | null;
  private currentRootNumericId: string | null = null;
  private selectedOaksId: string | null;
  private people = new Map<string, NormalizedWikiTreePerson>();
  private layout: LineageMatrixLayout | null = null;
  private zoom = 1;
  private destroyed = false;

  // Panning state
  private isDragging = false;
  private didDrag = false;
  private dragStartX = 0;
  private dragStartY = 0;
  private dragScrollLeft = 0;
  private dragScrollTop = 0;

  constructor(init: InitPayload, ctx: OaksPluginContext<'wikitree'>) {
    this.ctx = ctx;
    this.settings = parseSettings(init.settings);
    this.theme = init.theme === 'dark' ? 'dark' : 'light';
    this.messages = getMessages(init.locale);
    this.currentRootOaksId = init.rootPersonId ?? null;
    this.selectedOaksId = init.selectedPersonId ?? null;

    this.bridge = createWikiTreeBridge(ctx, {
      onStatus: (level, message) => this.showBanner(level, message),
      onClearStatus: () => this.clearBanner(),
    });
  }

  /** Injects styles, mounts DOM chrome, binds interactions, and loads the initial root person. */
  mount(): void {
    this.style = injectStyle(stylesCss, 'lineage-matrix-oaks-styles');
    applyOaksTheme(this.theme);
    this.buildShell();
    this.chrome.mount(() => {
      if (this.selectedOaksId) this.ctx.setRootPerson(this.selectedOaksId);
    });
    this.refreshChrome();
    this.bindInteractions();
    this.resizeObserver = new ResizeObserver(([entry]) => {
      if (
        !this.destroyed &&
        !this.userAdjustedZoom &&
        entry &&
        entry.contentRect.width > 0 &&
        entry.contentRect.height > 0
      )
        this.fitZoomToViewport();
    });
    this.resizeObserver.observe(this.scrollerEl);
    this.applySettingsToDom();
    void this.loadRoot(this.currentRootOaksId);
  }

  /** Switches the matrix root person and reloads their descendant neighborhood. */
  async setRoot(personId: string | null): Promise<void> {
    this.currentRootOaksId = personId;
    await this.loadRoot(personId);
  }

  /** Highlights the currently selected person across the rendered grid. */
  setSelected(personId: string | null): void {
    this.selectedOaksId = personId;
    this.refreshChrome();
    this.syncSelectedClasses();
  }

  /** Applies updated host settings, reloading data only when generation depth changes. */
  async updateSettings(raw: SettingsValues): Promise<void> {
    const prevGen = this.settings.generations;
    this.settings = parseSettings(raw);
    this.applySettingsToDom();
    if (this.settings.generations !== prevGen) {
      await this.loadRoot(this.currentRootOaksId);
    } else if (this.layout) {
      this.renderMatrix();
    }
  }

  /** Updates the active light/dark theme attribute. */
  setTheme(theme: ThemeMode): void {
    this.theme = theme === 'dark' ? 'dark' : 'light';
    applyOaksTheme(this.theme);
  }

  /** Switches UI language, pushes an updated settings schema, and re-renders localized labels. */
  setLocale(locale: string): void {
    this.messages = getMessages(locale);
    this.refreshChrome();
    this.ctx.setSettingsSchema(buildSettingsSchema(locale));
    this.refreshLocalizedChrome();
    if (this.layout && this.currentRootNumericId) {
      this.layout = buildLineageMatrixLayout(
        this.people,
        this.currentRootNumericId,
        this.settings.generations,
        this.messages,
      );
      this.renderMatrix();
      this.renderParentJumpBar(this.people.get(this.currentRootNumericId));
    } else if (!this.currentRootOaksId) {
      this.showEmpty(this.messages.emptyNoRoot);
    }
  }

  /** Exports the rendered matrix to SVG, PNG, or printable HTML. */
  async handleExport(format: ExportFormat, options?: ExportOptions): Promise<ExportResult> {
    if (!this.layout || this.people.size === 0) {
      throw new Error('No Lineage Matrix data available to export.');
    }

    return exportLineageMatrix(
      {
        layout: this.layout,
        people: this.people,
        rootOaksId: this.currentRootOaksId,
        notice: this.notice,
        rootNumericId: this.currentRootNumericId,
        theme: this.theme,
        showYears: this.settings.showYears,
        compact: this.settings.compact,
        messages: this.messages,
      },
      format,
      options,
    );
  }

  /** Cancels pending work, tears down bridge caches, and removes window listeners. */
  destroy(): void {
    this.destroyed = true;
    this.renderCtrl.cancel();
    this.bridge.destroy();
    this.resizeObserver?.disconnect();
    this.style?.remove();
    this.chrome.destroy();
    window.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('pointerup', this.onPointerUp);
    window.removeEventListener('pointercancel', this.onPointerUp);
  }

  private buildShell(): void {
    const mountTarget = document.getElementById('app')!;

    this.rootEl = document.createElement('section');
    this.rootEl.className = 'lm-root';
    this.rootEl.setAttribute('aria-label', this.messages.title);

    // Header (status summary + symbol legend; configuration lives in the host settings bar)
    const header = document.createElement('header');
    header.className = 'lm-header';

    this.statusEl = document.createElement('p');
    this.statusEl.className = 'lm-status';
    this.statusEl.setAttribute('role', 'status');

    this.legendEl = document.createElement('div');
    this.legendEl.className = 'lm-legend';
    this.renderLegend();

    header.append(this.statusEl, this.legendEl);

    // Status / Warning Banner
    this.bannerEl = document.createElement('div');
    this.bannerEl.className = 'lm-banner';
    this.bannerEl.hidden = true;

    // Parent Quick-Jump Bar
    this.parentBarEl = document.createElement('div');
    this.parentBarEl.className = 'lm-parent-bar';
    this.parentBarEl.hidden = true;

    // Scroller + Zoom Sizer + Zoom Stage
    this.scrollerEl = document.createElement('div');
    this.scrollerEl.className = 'lm-scroller';
    this.zoomSizerEl = document.createElement('div');
    this.zoomSizerEl.className = 'lm-zoom-sizer';
    this.zoomStageEl = document.createElement('div');
    this.zoomStageEl.className = 'lm-zoom-stage';
    this.zoomSizerEl.append(this.zoomStageEl);
    this.scrollerEl.append(this.zoomSizerEl);

    // Empty / Loading Overlay
    this.emptyEl = document.createElement('div');
    this.emptyEl.className = 'lm-empty';
    this.emptyEl.hidden = true;

    // Floating Zoom Toolbar
    const toolbar = document.createElement('div');
    toolbar.className = 'lm-toolbar';

    const zoomOutBtn = document.createElement('button');
    zoomOutBtn.type = 'button';
    zoomOutBtn.className = 'lm-toolbar-btn';
    zoomOutBtn.textContent = '−';
    zoomOutBtn.title = this.messages.zoomOut;
    zoomOutBtn.setAttribute('aria-label', this.messages.zoomOut);
    zoomOutBtn.addEventListener('click', () => this.setZoom(this.zoom - ZOOM_STEP, true));

    this.zoomLabelEl = document.createElement('button');
    this.zoomLabelEl.type = 'button';
    this.zoomLabelEl.className = 'lm-toolbar-btn lm-zoom-label';
    this.zoomLabelEl.textContent = '100%';
    this.zoomLabelEl.title = this.messages.zoomReset;
    this.zoomLabelEl.setAttribute('aria-label', this.messages.zoomReset);
    this.zoomLabelEl.addEventListener('click', () => this.setZoom(1, true));

    const zoomInBtn = document.createElement('button');
    zoomInBtn.type = 'button';
    zoomInBtn.className = 'lm-toolbar-btn';
    zoomInBtn.textContent = '+';
    zoomInBtn.title = this.messages.zoomIn;
    zoomInBtn.setAttribute('aria-label', this.messages.zoomIn);
    zoomInBtn.addEventListener('click', () => this.setZoom(this.zoom + ZOOM_STEP, true));

    const fitBtn = document.createElement('button');
    fitBtn.type = 'button';
    fitBtn.className = 'lm-toolbar-btn';
    fitBtn.textContent = '⤢';
    fitBtn.title = this.messages.zoomFit;
    fitBtn.setAttribute('aria-label', this.messages.zoomFit);
    fitBtn.addEventListener('click', () => {
      this.userAdjustedZoom = false;
      this.scrollerEl.scrollTop = this.scrollerEl.scrollLeft = 0;
      this.fitZoomToViewport();
    });

    toolbar.append(zoomOutBtn, this.zoomLabelEl, zoomInBtn, fitBtn);

    this.rootEl.append(
      header,
      this.bannerEl,
      this.parentBarEl,
      this.scrollerEl,
      this.emptyEl,
      toolbar,
    );
    mountTarget.replaceChildren(this.rootEl);
  }

  private renderLegend(): void {
    this.legendEl.replaceChildren();
    const items: Array<{ markerClass: string; text?: string; label: string }> = [
      { markerClass: 'lm-marker-diamond', label: this.messages.legendParent },
      { markerClass: 'lm-marker-circle', label: this.messages.legendSpouse },
      { markerClass: 'lm-marker-star', text: '★', label: this.messages.legendChild },
    ];
    for (const item of items) {
      const span = document.createElement('span');
      span.className = 'lm-legend-item';
      const marker = document.createElement('span');
      marker.className = item.markerClass;
      marker.setAttribute('aria-hidden', 'true');
      if (item.text) marker.textContent = item.text;
      const text = document.createElement('span');
      text.textContent = item.label;
      span.append(marker, text);
      this.legendEl.append(span);
    }
  }

  private refreshLocalizedChrome(): void {
    this.rootEl.setAttribute('aria-label', this.messages.title);
    this.renderLegend();
    const labels = [
      this.messages.zoomOut,
      this.messages.zoomReset,
      this.messages.zoomIn,
      this.messages.zoomFit,
    ];
    this.rootEl.querySelectorAll<HTMLButtonElement>('.lm-toolbar-btn').forEach((btn, i) => {
      btn.title = labels[i]!;
      btn.setAttribute('aria-label', btn.title);
    });
  }

  private applySettingsToDom(): void {
    this.rootEl.classList.toggle('is-compact', this.settings.compact);
  }

  private setZoom(next: number, manual = false): void {
    if (manual) this.userAdjustedZoom = true;
    const clamped = Math.round(Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, next)) * 100) / 100;
    this.zoom = clamped;
    this.zoomStageEl.style.transform = clamped === 1 ? '' : `scale(${clamped})`;
    this.zoomLabelEl.textContent = `${Math.round(clamped * 100)}%`;
    this.syncZoomSizer();
  }

  private syncZoomSizer(): void {
    const grid = this.zoomStageEl.firstElementChild as HTMLElement | null;
    if (!grid) {
      this.zoomSizerEl.style.width = '';
      this.zoomSizerEl.style.height = '';
      return;
    }
    const naturalW = grid.scrollWidth || grid.offsetWidth;
    const naturalH = grid.scrollHeight || grid.offsetHeight;
    if (this.zoom === 1) {
      this.zoomSizerEl.style.width = '';
      this.zoomSizerEl.style.height = '';
    } else {
      this.zoomSizerEl.style.width = `${Math.ceil(naturalW * this.zoom)}px`;
      this.zoomSizerEl.style.height = `${Math.ceil(naturalH * this.zoom)}px`;
    }
  }

  private fitZoomToViewport(): void {
    const grid = this.zoomStageEl.firstElementChild as HTMLElement | null;
    if (!grid || this.scrollerEl.clientWidth <= 0) return;
    const availW = Math.max(200, this.scrollerEl.clientWidth - 28);
    const naturalW = grid.scrollWidth || grid.offsetWidth;
    if (naturalW > availW) {
      const fit = Math.max(0.55, Math.min(1, availW / naturalW));
      this.setZoom(fit, false);
    } else {
      this.setZoom(1, false);
    }
  }

  private showEmpty(message: string): void {
    this.emptyEl.textContent = message;
    this.emptyEl.hidden = false;
  }

  private hideEmpty(): void {
    this.emptyEl.hidden = true;
  }

  private showBanner(level: 'notice' | 'warning' | 'error', message: string): void {
    if (level === 'notice') {
      this.statusEl.textContent = message;
      return;
    }
    this.bannerEl.className = `lm-banner ${level === 'error' ? 'is-error' : 'is-warning'}`;
    this.bannerEl.textContent = message;
    this.bannerEl.hidden = false;
  }

  private clearBanner(): void {
    this.bannerEl.hidden = true;
    this.bannerEl.textContent = '';
  }

  private bindInteractions(): void {
    // Click handling inside matrix grid
    this.scrollerEl.addEventListener('click', (event) => {
      if (this.didDrag) {
        this.didDrag = false;
        return;
      }
      const target = event.target as HTMLElement | null;
      if (!target) return;

      // 1. Focus button on person cell
      const focusBtn = target.closest<HTMLButtonElement>('.lm-focus-btn[data-oaks-id]');
      if (focusBtn?.dataset.oaksId) {
        event.stopPropagation();
        this.navigateToRoot(focusBtn.dataset.oaksId);
        return;
      }

      // 2. Parent diamond cell — make that parent the starting point
      const familyCell = target.closest<HTMLElement>('.lm-family-cell[data-person-id]');
      if (familyCell?.dataset.personId) {
        const numericId = familyCell.dataset.personId;
        if (numericId !== this.currentRootNumericId) {
          const oaksId = this.bridge.resolveToOaksId(numericId);
          if (oaksId) this.navigateToRoot(oaksId);
        }
        return;
      }

      // 3. Person cell — select person
      const personCell = target.closest<HTMLElement>('.lm-person-cell[data-oaks-id]');
      if (personCell?.dataset.oaksId) {
        const oaksId = personCell.dataset.oaksId;
        this.selectedOaksId = oaksId;
        this.refreshChrome();
        this.syncSelectedClasses();
        this.ctx.selectPerson(oaksId);
      }
    });

    // Double-click person cell to re-root
    this.scrollerEl.addEventListener('dblclick', (event) => {
      const target = event.target as HTMLElement | null;
      const personCell = target?.closest<HTMLElement>('.lm-person-cell[data-oaks-id]');
      if (personCell?.dataset.oaksId && personCell.dataset.oaksId !== this.currentRootOaksId) {
        this.navigateToRoot(personCell.dataset.oaksId);
      }
    });

    // Ctrl/Meta + wheel zoom
    this.scrollerEl.addEventListener(
      'wheel',
      (event) => {
        if (!event.ctrlKey && !event.metaKey) return;
        event.preventDefault();
        const delta = event.deltaY < 0 ? ZOOM_STEP : -ZOOM_STEP;
        this.setZoom(this.zoom + delta, true);
      },
      { passive: false },
    );

    // Drag-to-pan on scroller
    this.scrollerEl.addEventListener('pointerdown', (event) => {
      if (event.button !== 0) return;
      const target = event.target as HTMLElement | null;
      if (target?.closest('button, select, input, a')) return;
      this.isDragging = true;
      this.didDrag = false;
      this.dragStartX = event.clientX;
      this.dragStartY = event.clientY;
      this.dragScrollLeft = this.scrollerEl.scrollLeft;
      this.dragScrollTop = this.scrollerEl.scrollTop;
    });

    window.addEventListener('pointermove', this.onPointerMove);
    window.addEventListener('pointerup', this.onPointerUp);
    window.addEventListener('pointercancel', this.onPointerUp);
  }

  private readonly onPointerMove = (event: PointerEvent): void => {
    if (!this.isDragging) return;
    const dx = event.clientX - this.dragStartX;
    const dy = event.clientY - this.dragStartY;
    if (!this.didDrag && Math.hypot(dx, dy) > 4) {
      this.userAdjustedZoom = true;
      this.didDrag = true;
      this.scrollerEl.classList.add('is-panning');
    }
    if (this.didDrag) {
      this.scrollerEl.scrollLeft = this.dragScrollLeft - dx;
      this.scrollerEl.scrollTop = this.dragScrollTop - dy;
    }
  };

  private readonly onPointerUp = (): void => {
    if (!this.isDragging) return;
    this.isDragging = false;
    this.scrollerEl.classList.remove('is-panning');
  };

  private navigateToRoot(oaksId: string): void {
    if (oaksId !== this.currentRootOaksId) this.ctx.setRootPerson(oaksId);
  }

  private addPeople(
    target: Map<string, NormalizedWikiTreePerson>,
    record: Record<string, NormalizedWikiTreePerson>,
  ): void {
    for (const person of Object.values(record)) {
      if (person?.Id != null && person.Id > 0) {
        const id = String(person.Id);
        const existing = target.get(id);
        target.set(id, existing ? { ...existing, ...person } : person);
      }
    }
  }

  private async loadSpouses(
    target: Map<string, NormalizedWikiTreePerson>,
    signal: AbortSignal,
    scope: ViewScope,
    peopleList: NormalizedWikiTreePerson[],
    isCurrent: () => boolean,
  ): Promise<void> {
    const relatedIds = peopleList.flatMap((person) => getSpouseEntries(person).map(({ id }) => id));
    const missingSpouseIds = [...new Set(relatedIds.filter((id) => !target.has(id)))];
    if (missingSpouseIds.length === 0) return;

    try {
      const { people: spouses } = await this.bridge.getScopedPeople(
        APP_ID,
        missingSpouseIds,
        PROFILE_FIELDS,
        { signal, scope, limit: 1000 },
      );
      if (!isCurrent() || this.destroyed) return;

      this.addPeople(target, spouses);
      if (missingSpouseIds.some((id) => !target.has(id))) scope.missingRelatives = true;
    } catch (err) {
      if (isCancelledError(err) || !isCurrent() || this.destroyed) return;
      scope.missingRelatives = true;
    }
  }

  private async loadRoot(oaksPersonId: string | null): Promise<void> {
    const { isCurrent, signal } = this.renderCtrl.begin();
    const scope = new ViewScope();
    this.scope = scope;
    this.bridge.clearCache();
    this.people.clear();
    this.layout = null;
    this.currentRootNumericId = null;
    this.refreshChrome();
    this.zoomStageEl.replaceChildren();
    this.clearBanner();
    this.parentBarEl.hidden = true;

    if (!oaksPersonId) {
      this.zoomStageEl.replaceChildren();
      this.statusEl.textContent = '';
      this.showEmpty(this.messages.emptyNoRoot);
      return;
    }

    const genCount = this.settings.generations;
    this.statusEl.textContent = this.messages.loadingGenerations(genCount);
    this.showEmpty(this.messages.loading);

    try {
      const rootNumericId = await this.bridge.resolveNumericRootId(oaksPersonId, signal, scope);
      if (!isCurrent() || this.destroyed) return;

      const { people: peopleRecord } = await this.bridge.getScopedPeople(
        APP_ID,
        [rootNumericId],
        PROFILE_FIELDS,
        { signal, scope, descendants: genCount - 1, limit: 1000 },
      );
      if (!isCurrent() || this.destroyed) return;

      const loadedValues = Object.values(peopleRecord);
      if (loadedValues.length === 0) {
        throw new Error(`No family data returned for ${oaksPersonId}`);
      }

      const pending = new Map<string, NormalizedWikiTreePerson>();
      this.addPeople(pending, peopleRecord);
      if (!pending.has(rootNumericId)) throw new Error('Missing requested root');
      await this.loadSpouses(pending, signal, scope, loadedValues, isCurrent);
      if (!isCurrent() || this.destroyed) return;

      this.people = pending;

      this.currentRootNumericId = rootNumericId;

      this.layout = buildLineageMatrixLayout(this.people, rootNumericId, genCount, this.messages);

      this.refreshChrome();
      this.hideEmpty();
      this.renderMatrix();
      this.renderParentJumpBar(this.people.get(rootNumericId));
    } catch (err) {
      if (isCancelledError(err) || !isCurrent() || this.destroyed) return;
      this.people.clear();
      this.layout = null;
      this.zoomStageEl.replaceChildren();
      const msg = this.messages.emptyLoadError(oaksPersonId);
      this.statusEl.textContent = msg;
      this.showBanner('error', msg);
      this.showEmpty(msg);
    }
  }

  private renderParentJumpBar(rootPerson: NormalizedWikiTreePerson | undefined): void {
    this.parentBarEl.replaceChildren();
    if (!this.layout || this.layout.generations.length > 1 || !rootPerson) {
      this.parentBarEl.hidden = true;
      return;
    }

    const parentsMap = rootPerson.Parents ?? {};
    const fatherObj =
      (rootPerson.Father
        ? (parentsMap[String(rootPerson.Father)] ?? this.bridge.getCachedPerson(rootPerson.Father))
        : undefined) ?? Object.values(parentsMap).find((p) => p.Gender === 'Male');
    const motherObj =
      (rootPerson.Mother
        ? (parentsMap[String(rootPerson.Mother)] ?? this.bridge.getCachedPerson(rootPerson.Mother))
        : undefined) ?? Object.values(parentsMap).find((p) => p.Gender === 'Female');

    const hint = document.createElement('span');
    hint.textContent = this.messages.noDescendantsHint;
    this.parentBarEl.append(hint);

    if (fatherObj?.Name) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'lm-parent-btn';
      btn.textContent = this.messages.jumpToFather(fatherObj.ShortName || fatherObj.Name);
      btn.addEventListener('click', () => this.navigateToRoot(fatherObj.Name));
      this.parentBarEl.append(btn);
    }
    if (motherObj?.Name) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'lm-parent-btn';
      btn.textContent = this.messages.jumpToMother(motherObj.ShortName || motherObj.Name);
      btn.addEventListener('click', () => this.navigateToRoot(motherObj.Name));
      this.parentBarEl.append(btn);
    }

    this.parentBarEl.hidden = false;
  }

  private renderMatrix(): void {
    if (!this.layout || this.destroyed) return;
    const layout = this.layout;

    const grid = document.createElement('div');
    grid.className = 'lm-grid';
    grid.setAttribute('role', 'table');
    grid.setAttribute('aria-label', this.messages.title);
    grid.style.setProperty('--column-count', String(layout.columns.length));
    grid.style.setProperty('--person-count', String(layout.rowCount));

    // Row 1: Column Headers
    layout.columns.forEach((column, colIdx) => {
      const headerCell = document.createElement('div');
      headerCell.className = `lm-col-header${column.type === 'family' ? ' is-family' : ''}`;
      headerCell.setAttribute('role', 'columnheader');
      headerCell.style.gridColumn = String(colIdx + 1);
      headerCell.style.gridRow = '1';
      if (column.type === 'generation') {
        headerCell.textContent = this.messages.generationHeader(column.generationNumber);
      }
      grid.append(headerCell);
    });

    const personCells = new Map<string, HTMLElement>();
    const familyCells = new Map<string, HTMLElement>();

    // Generation Columns (offset by +1 row for header)
    layout.columns.forEach((column, colIdx) => {
      if (column.type !== 'generation') return;
      const entries = layout.rowsByGeneration.get(column.generationNumber) ?? [];
      for (const entry of entries) {
        const person = entry.person;
        const numericId = String(person.Id);
        const oaksId = person.Name || this.bridge.resolveToOaksId(numericId) || numericId;
        const isFocus = numericId === layout.rootId && !entry.isSpouse;
        const isSelected = Boolean(this.selectedOaksId && oaksId === this.selectedOaksId);

        const cell = document.createElement('div');
        cell.className = `lm-person-cell${entry.isSpouse ? ' is-spouse' : ''}${isFocus ? ' is-focus' : ''}${isSelected ? ' is-selected' : ''}`;
        cell.setAttribute('role', 'rowheader');
        cell.dataset.personId = numericId;
        cell.dataset.oaksId = oaksId;
        cell.style.gridColumn = String(colIdx + 1);
        cell.style.gridRow = String(entry.row + 1);

        const genderIcon = createGenderSvg(person.Gender, this.messages);

        const nameSpan = document.createElement('button');
        nameSpan.type = 'button';
        nameSpan.addEventListener('keydown', (event) => {
          if (event.key === 'Enter') {
            event.preventDefault();
            if (!event.repeat && !isFocus) this.navigateToRoot(oaksId);
          }
        });
        nameSpan.className = 'lm-person-name';
        nameSpan.textContent = getPersonLabel(this.people, numericId);
        nameSpan.title = person.LongNamePrivate || nameSpan.textContent;

        cell.append(genderIcon, nameSpan);

        if (this.settings.showYears) {
          const years = formatShortYears(person);
          if (years) {
            const yearsSpan = document.createElement('span');
            yearsSpan.className = 'lm-person-years';
            yearsSpan.textContent = `(${years})`;
            cell.append(yearsSpan);
          }
        }

        if (!isFocus) {
          const focusBtn = document.createElement('button');
          focusBtn.type = 'button';
          focusBtn.className = 'lm-focus-btn';
          focusBtn.dataset.oaksId = oaksId;
          focusBtn.title = this.messages.focusPersonTitle;
          focusBtn.setAttribute('aria-label', this.messages.focusPersonTitle);
          focusBtn.textContent = '◎';
          cell.append(focusBtn);
        }

        if (!entry.isSpouse) {
          personCells.set(numericId, cell);
        }
        grid.append(cell);
      }
    });

    // Family / Union Connector Cells
    for (const connector of layout.connectors.values()) {
      const sideClasses = [...connector.sides].map((s) => ` b-${s}`).join('');
      const cell = document.createElement('div');
      cell.className = `lm-family-cell${connector.label ? ' has-marker' : ''}${sideClasses}`;
      cell.setAttribute('role', 'cell');
      cell.style.gridColumn = String(connector.col + 1);
      cell.style.gridRow = String(connector.row + 1);

      if (connector.label) {
        cell.setAttribute('aria-label', connector.label);
        if (connector.kind === 'parent' && connector.personId) {
          cell.dataset.personId = connector.personId;
          cell.title = this.messages.makeRootTitle;
          if (connector.personId !== this.currentRootNumericId) {
            cell.tabIndex = 0;
            cell.setAttribute('role', 'button');
            cell.addEventListener('keydown', (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                if (!e.repeat) cell.click();
              }
            });
          }
        }
        const marker = document.createElement('span');
        marker.className =
          connector.kind === 'child'
            ? 'lm-marker-star'
            : connector.kind === 'spouse'
              ? 'lm-marker-circle'
              : 'lm-marker-diamond';
        marker.setAttribute('aria-hidden', 'true');
        if (connector.kind === 'child') marker.textContent = '★';
        cell.append(marker);
      }

      familyCells.set(`${connector.col},${connector.row}`, cell);
      grid.append(cell);
    }

    // Hover Lineage-Path Highlighting (exact upstream behavior)
    for (const [personId, personCell] of personCells) {
      const lit = new Set<HTMLElement>([personCell]);
      const below = layout.highlights.get(personId);
      if (below) {
        for (const key of below.keys) {
          const fc = familyCells.get(key);
          if (fc) lit.add(fc);
        }
        for (const id of below.personIds) {
          const pc = personCells.get(id);
          if (pc) lit.add(pc);
        }
      }
      const seen = new Set<string>([personId]);
      for (
        let link = layout.parentLinks.get(personId);
        link && !seen.has(link.parentId);
        link = layout.parentLinks.get(link.parentId)
      ) {
        seen.add(link.parentId);
        const pc = personCells.get(link.parentId);
        if (pc) lit.add(pc);
        for (const key of link.keys) {
          const fc = familyCells.get(key);
          if (fc) lit.add(fc);
        }
      }

      const toggle = (on: boolean) => {
        for (const el of lit) el.classList.toggle('is-highlighted', on);
      };
      personCell.addEventListener('focusin', () => toggle(true));
      personCell.addEventListener('focusout', () => toggle(false));
      personCell.addEventListener('mouseenter', () => toggle(true));
      personCell.addEventListener('mouseleave', () => toggle(false));
    }

    const controls = [...grid.querySelectorAll<HTMLElement>('button,[role="button"]')];
    controls.forEach((control, index) => {
      control.tabIndex = index === 0 ? 0 : -1;
      control.addEventListener('keydown', (event) => {
        if (!['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.key)) return;
        event.preventDefault();
        const direction = event.key === 'ArrowUp' || event.key === 'ArrowLeft' ? -1 : 1;
        const next = controls[(index + direction + controls.length) % controls.length]!;
        for (const item of controls) item.tabIndex = item === next ? 0 : -1;
        next.focus();
      });
    });
    this.zoomStageEl.replaceChildren(grid);

    // Whole-pixel column widths keep 1px borders crisp
    const measured = getComputedStyle(grid)
      .gridTemplateColumns.split(' ')
      .map((s) => Number.parseFloat(s));
    if (measured.length === layout.columns.length && measured.every(Number.isFinite)) {
      grid.style.gridTemplateColumns = measured.map((w) => `${Math.ceil(w)}px`).join(' ');
    }

    if (!this.userAdjustedZoom) {
      this.fitZoomToViewport();
    } else {
      this.syncZoomSizer();
    }

    this.statusEl.textContent = this.messages.statusSummary(
      layout.generations.length,
      this.people.size,
    );
  }

  private syncSelectedClasses(): void {
    const cells = this.zoomStageEl.querySelectorAll<HTMLElement>('.lm-person-cell[data-oaks-id]');
    for (const cell of cells) {
      cell.classList.toggle(
        'is-selected',
        Boolean(this.selectedOaksId && cell.dataset.oaksId === this.selectedOaksId),
      );
    }
  }
}
