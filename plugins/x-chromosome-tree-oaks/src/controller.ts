/**
 * Interactive controller for the `x-chromosome-tree-oaks` OAKS v1 plugin.
 *
 * Manages WikiTree ancestor fetching via `wikitree-bridge`, vector-sharp SVG
 * zoom and drag-panning, hover chromosome-segment tracing, in-place selection
 * updates (preserving native double-click re-rooting), detail popover display,
 * and Random Simulation re-rolling.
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
  formatWikiTreeDate,
  type NormalizedWikiTreePerson,
  type WikiTreeOaksBridge,
} from 'wikitree-bridge';
import { exportXTree } from './export.js';
import { getMessages, type XTreeMessages } from './i18n.js';
import { buildSettingsSchema, parseSettings, type PluginSettings } from './settings.js';
import stylesCss from './styles.css';
import {
  buildXTreeLayout,
  findNextXTreeNode,
  renderXTreeToSvg,
  type XTreeArrowKey,
  type XTreeLayout,
  type XTreeNode,
} from './xtree-model.js';

const APP_ID = 'XTree';
const PROFILE_FIELDS = [
  'Id',
  'Name',
  'FirstName',
  'LastNameAtBirth',
  'LastNameCurrent',
  'RealName',
  'Gender',
  'BirthDate',
  'DeathDate',
  'BirthLocation',
  'DeathLocation',
  'Father',
  'Mother',
];

const MIN_ZOOM = 0.45;
const MAX_ZOOM = 3.0;
const ZOOM_STEP = 0.15;

/** Runtime controller coordinating DOM UI, data loading, and SVG rendering. */
export class XTreeController {
  private readonly ctx: OaksPluginContext<'wikitree'>;
  private readonly bridge: WikiTreeOaksBridge;
  private scope = new ViewScope();
  private readonly chrome = new ViewChrome();
  private style?: HTMLStyleElement;
  private get notice() {
    const gender = this.rootNumericId ? this.people.get(this.rootNumericId)?.Gender : null;
    const scenario = gender === 'Female' ? 'XX' : gender === 'Male' ? 'XY' : '';
    const note = scenario ? this.messages.modelNotice(scenario) : '';
    return [this.scope.notice(this.messages.lang), note].filter(Boolean).join(' ');
  }
  private refreshChrome() {
    this.chrome.update(this.messages, this.notice, this.selectedOaksId, this.currentRootOaksId);
  }
  private readonly renderCtrl = createRenderController();

  private infobarLeftEl!: HTMLElement;
  private legendEl!: HTMLElement;
  private scrollerEl!: HTMLElement;
  private stageEl!: HTMLElement;
  private detailEl!: HTMLElement;
  private emptyEl!: HTMLElement;
  private zoomLabelEl!: HTMLButtonElement;
  private outBtnEl!: HTMLButtonElement;
  private inBtnEl!: HTMLButtonElement;
  private fitBtnEl!: HTMLButtonElement;

  private settings: PluginSettings;
  private theme: ThemeMode;
  private messages: XTreeMessages;
  private currentRootOaksId: string | null;
  private selectedOaksId: string | null;
  private people = new Map<number, NormalizedWikiTreePerson>();
  private rootNumericId: number | null = null;
  private layout: XTreeLayout | null = null;
  private randomSeed = 42;
  private zoom = 1;
  private resizeObserver?: ResizeObserver;
  private userAdjustedZoom = false;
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
    this.bridge = createWikiTreeBridge(ctx);
  }

  /** Injects styles, builds the DOM shell, and loads the initial ancestor graph. */
  mount(): void {
    this.style = injectStyle(stylesCss, 'x-chromosome-tree-oaks-styles');
    applyOaksTheme(this.theme);
    this.buildShell();
    this.chrome.mount();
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
    this.renderInfoBar();
    void this.loadData();
  }

  /** Re-roots the X-chromosome tree on a new person. */
  async setRoot(personId: string | null): Promise<void> {
    this.currentRootOaksId = personId;
    this.detailEl.hidden = true;
    await this.loadData();
  }

  /** Highlights the selected person in place without rebuilding the SVG DOM. */
  setSelected(personId: string | null): void {
    this.selectedOaksId = personId;
    this.refreshChrome();
    this.syncSelectionInPlace();
    if (!personId || personId === this.currentRootOaksId) {
      this.detailEl.hidden = true;
      return;
    }
    const node = this.layout?.nodes.find((n) => n.oaksId === personId);
    if (node) {
      this.showDetail(node);
    } else {
      this.showOffGraphDetail(personId);
    }
  }

  /** Applies updated host settings and reloads ancestors if generation depth changed. */
  async updateSettings(raw: SettingsValues): Promise<void> {
    const prevGen = this.settings.generations;
    this.settings = parseSettings(raw);
    this.renderInfoBar();
    if (prevGen !== this.settings.generations) {
      await this.loadData();
    } else if (this.rootNumericId && this.people.size > 0) {
      this.rebuildAndRender();
    }
  }

  /** Switches between light and dark themes. */
  setTheme(theme: ThemeMode): void {
    this.theme = theme === 'dark' ? 'dark' : 'light';
    applyOaksTheme(this.theme);
    if (this.layout) this.renderSvg();
  }

  /** Updates UI strings and host settings schema for a new locale. */
  setLocale(locale: string): void {
    this.messages = getMessages(locale);
    this.refreshChrome();
    this.ctx.setSettingsSchema(buildSettingsSchema(locale));
    this.renderInfoBar();
    this.updateToolbarTitles();
    if (this.rootNumericId && this.people.size > 0) {
      this.rebuildAndRender();
    } else if (!this.currentRootOaksId) {
      this.showEmpty(this.messages.emptyNoRoot);
    }
  }

  /** Delegates export requests to `exportXTree`. */
  async handleExport(format: ExportFormat, options?: ExportOptions): Promise<ExportResult> {
    return exportXTree({
      layout: this.layout,
      rootOaksId: this.currentRootOaksId,
      notice: this.notice,
      theme: this.theme,
      messages: this.messages,
      format,
      options,
    });
  }

  /** Cleans up global listeners and pending data requests. */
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
    const root = document.createElement('section');
    root.className = 'xt-root';
    root.setAttribute('aria-label', this.messages.title);

    const infobar = document.createElement('header');
    infobar.className = 'xt-infobar';
    this.infobarLeftEl = document.createElement('div');
    this.infobarLeftEl.className = 'xt-infobar-left';
    this.legendEl = document.createElement('div');
    this.legendEl.className = 'xt-legend';
    infobar.append(this.infobarLeftEl, this.legendEl);

    this.scrollerEl = document.createElement('div');
    this.scrollerEl.className = 'xt-scroller';
    this.stageEl = document.createElement('div');
    this.stageEl.className = 'xt-stage';
    this.scrollerEl.append(this.stageEl);

    this.detailEl = document.createElement('div');
    this.detailEl.className = 'xt-detail';
    this.detailEl.hidden = true;

    this.emptyEl = document.createElement('div');
    this.emptyEl.className = 'xt-empty';
    this.emptyEl.hidden = true;

    const toolbar = document.createElement('div');
    toolbar.className = 'xt-toolbar';

    this.outBtnEl = document.createElement('button');
    this.outBtnEl.type = 'button';
    this.outBtnEl.className = 'xt-toolbar-btn';
    this.outBtnEl.textContent = '−';
    this.outBtnEl.addEventListener('click', () => this.setZoom(this.zoom - ZOOM_STEP, true));

    this.zoomLabelEl = document.createElement('button');
    this.zoomLabelEl.type = 'button';
    this.zoomLabelEl.className = 'xt-toolbar-btn xt-zoom-label';
    this.zoomLabelEl.textContent = '100%';
    this.zoomLabelEl.addEventListener('click', () => this.setZoom(1, true));

    this.inBtnEl = document.createElement('button');
    this.inBtnEl.type = 'button';
    this.inBtnEl.className = 'xt-toolbar-btn';
    this.inBtnEl.textContent = '+';
    this.inBtnEl.addEventListener('click', () => this.setZoom(this.zoom + ZOOM_STEP, true));

    this.fitBtnEl = document.createElement('button');
    this.fitBtnEl.type = 'button';
    this.fitBtnEl.className = 'xt-toolbar-btn';
    this.fitBtnEl.textContent = '⤢';
    this.fitBtnEl.addEventListener('click', () => {
      this.userAdjustedZoom = false;
      this.fitZoomToViewport();
    });

    this.updateToolbarTitles();
    toolbar.append(this.outBtnEl, this.zoomLabelEl, this.inBtnEl, this.fitBtnEl);
    root.append(infobar, this.scrollerEl, this.detailEl, this.emptyEl, toolbar);
    document.getElementById('app')!.replaceChildren(root);
  }

  private updateToolbarTitles(): void {
    this.outBtnEl.title = this.messages.zoomOut;
    this.zoomLabelEl.title = this.messages.zoomReset;
    this.inBtnEl.title = this.messages.zoomIn;
    this.fitBtnEl.title = this.messages.zoomFit;
    for (const btn of [this.outBtnEl, this.zoomLabelEl, this.inBtnEl, this.fitBtnEl])
      btn.setAttribute('aria-label', btn.title);
  }

  /** Renders the informational legend strip and, in Random Simulation mode, the Randomize button. */
  private renderInfoBar(): void {
    this.infobarLeftEl.replaceChildren();

    if (this.settings.mode === 'random') {
      const randBtn = document.createElement('button');
      randBtn.type = 'button';
      randBtn.className = 'xt-rand-btn';
      randBtn.textContent = `🎲 ${this.messages.randomizeBtn}`;
      randBtn.addEventListener('click', () => {
        this.randomSeed = (this.randomSeed * 1103515245 + 12345) >>> 0;
        if (this.rootNumericId && this.people.size > 0) this.rebuildAndRender();
      });
      this.infobarLeftEl.append(randBtn);
    }

    const subtitle = document.createElement('span');
    subtitle.className = 'xt-subtitle';
    subtitle.textContent =
      this.settings.mode === 'probability'
        ? this.messages.subtitleProbability
        : this.messages.subtitleRandom;
    this.infobarLeftEl.append(subtitle);

    this.legendEl.replaceChildren();
    const legendItems: Array<[string, string]> = [
      ['is-mat', this.messages.legendMaternal],
      ['is-pat', this.messages.legendPaternal],
    ];
    if (this.settings.mode === 'random') {
      legendItems.push(['is-recomb', this.messages.legendRecombination]);
    }
    for (const [cls, label] of legendItems) {
      const item = document.createElement('span');
      item.className = 'xt-legend-item';
      const sw = document.createElement('span');
      sw.className = `xt-swatch ${cls}`;
      const txt = document.createElement('span');
      txt.textContent = label;
      item.append(sw, txt);
      this.legendEl.append(item);
    }
  }

  private bindInteractions(): void {
    this.scrollerEl.addEventListener('click', (event) => {
      if (this.didDrag) {
        this.didDrag = false;
        return;
      }
      const target = event.target as Element | null;
      const nodeEl = target?.closest<SVGGElement>('.xt-node.is-known');
      if (!nodeEl) {
        this.detailEl.hidden = true;
        return;
      }
      const ahnen = Number(nodeEl.dataset.ahnen);
      const node = this.layout?.nodesByAhnen.get(ahnen);
      if (!node?.oaksId) return;
      this.selectedOaksId = node.oaksId;
      this.refreshChrome();
      this.ctx.selectPerson(node.oaksId);
      this.syncSelectionInPlace();
      this.showDetail(node);
    });

    this.scrollerEl.addEventListener('dblclick', (event) => {
      const target = event.target as Element | null;
      const nodeEl = target?.closest<SVGGElement>('.xt-node.is-known');
      const oaksId = nodeEl?.dataset.oaksId;
      if (oaksId && oaksId !== this.currentRootOaksId) {
        this.detailEl.hidden = true;
        this.ctx.setRootPerson(oaksId);
      }
    });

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

    this.scrollerEl.addEventListener('pointerdown', (event) => {
      if (event.button !== 0) return;
      const target = event.target as HTMLElement | null;
      if (target?.closest('button, select, input')) return;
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

  /** Applies vector-sharp SVG zoom by updating the SVG's rendered width/height directly. */
  private setZoom(next: number, manual = false): void {
    if (manual) this.userAdjustedZoom = true;
    const clamped = Math.round(Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, next)) * 100) / 100;
    this.zoom = clamped;
    this.zoomLabelEl.textContent = `${Math.round(clamped * 100)}%`;
    this.applySvgZoom();
  }

  private applySvgZoom(): void {
    const svgEl = this.stageEl.querySelector<SVGSVGElement>('svg.xt-svg');
    if (!svgEl || !this.layout) return;
    svgEl.setAttribute('width', String(Math.round(this.layout.width * this.zoom)));
    svgEl.setAttribute('height', String(Math.round(this.layout.height * this.zoom)));
  }

  private fitZoomToViewport(): void {
    if (!this.layout) return;
    const availW = Math.max(240, this.scrollerEl.clientWidth - 24);
    const availH = Math.max(180, this.scrollerEl.clientHeight - 24);
    const scaleW = availW / this.layout.width;
    const scaleH = availH / this.layout.height;
    const fit = Math.max(0.5, Math.min(1, scaleW, scaleH));
    this.setZoom(fit, false);
  }

  private showEmpty(msg: string): void {
    this.stageEl.replaceChildren();
    this.detailEl.hidden = true;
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
    this.layout = null;
    this.rootNumericId = null;
    this.refreshChrome();
    this.detailEl.hidden = true;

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
      this.refreshChrome();
      this.hideEmpty();
      this.rebuildAndRender();
    } catch (err) {
      if (isCancelledError(err) || !isCurrent() || this.destroyed) return;
      this.people.clear();
      this.rootNumericId = null;
      this.layout = null;
      this.showEmpty(this.messages.emptyError(this.currentRootOaksId));
    }
  }

  private rebuildAndRender(): void {
    if (this.rootNumericId === null || this.people.size === 0) return;
    const gender = this.people.get(this.rootNumericId)?.Gender;
    if (gender !== 'Male' && gender !== 'Female') {
      this.layout = null;
      this.showEmpty(this.messages.emptyUnsupportedScenario);
      return;
    }
    this.layout = buildXTreeLayout({
      people: this.people,
      rootNumericId: this.rootNumericId,
      maxGenerations: this.settings.generations,
      mode: this.settings.mode,
      showUnknowns: this.settings.showUnknowns,
      seed: this.randomSeed,
      unknownLabel: this.messages.unknownAncestor,
    });
    this.renderSvg();
    if (!this.userAdjustedZoom) {
      this.fitZoomToViewport();
    } else {
      this.applySvgZoom();
    }
  }

  /** Toggles `.is-selected` and border attributes directly on existing SVG nodes to preserve `dblclick`. */
  private syncSelectionInPlace(): void {
    const svgEl = this.stageEl.querySelector<SVGSVGElement>('svg.xt-svg');
    if (!svgEl) return;
    const isDark = this.theme === 'dark';
    const cardBorder = isDark ? '#475569' : '#cbd5e1';
    const selBorder = isDark ? '#38bdf8' : '#2563eb';
    for (const nodeEl of svgEl.querySelectorAll<SVGGElement>('.xt-node')) {
      const isSelected = Boolean(
        this.selectedOaksId && nodeEl.dataset.oaksId === this.selectedOaksId,
      );
      nodeEl.classList.toggle('is-selected', isSelected);
      const rect = nodeEl.querySelector<SVGRectElement>('rect:first-child');
      if (rect) {
        rect.setAttribute('stroke', isSelected ? selBorder : cardBorder);
        rect.setAttribute('stroke-width', isSelected ? '2.2' : '1');
      }
    }
  }

  private renderSvg(): void {
    if (!this.layout) return;
    const svgText = renderXTreeToSvg(this.layout, this.theme, this.messages, {
      standalone: false,
      selectedOaksId: this.selectedOaksId,
    });
    const parsed = new DOMParser().parseFromString(svgText, 'image/svg+xml');
    const svgEl = document.importNode(parsed.documentElement, true) as unknown as SVGSVGElement;

    const layoutNodes = this.layout.nodes;
    const nodes = [...svgEl.querySelectorAll<SVGGElement>('.xt-node.is-known')];
    const nodeElByAhnen = new Map<number, SVGGElement>();
    for (const el of nodes) {
      const ahnen = Number(el.dataset.ahnen);
      if (Number.isFinite(ahnen)) nodeElByAhnen.set(ahnen, el);
    }
    const clear = () => {
      svgEl.classList.remove('is-tracing');
      svgEl.querySelectorAll('.xt-seg.is-traced').forEach((m) => m.classList.remove('is-traced'));
    };
    nodes.forEach((nodeEl) => {
      const trace = () => {
        clear();
        const matches = svgEl.querySelectorAll(`.xt-seg[data-path~="${nodeEl.dataset.ahnen}"]`);
        if (matches.length) svgEl.classList.add('is-tracing');
        matches.forEach((m) => m.classList.add('is-traced'));
      };
      nodeEl.addEventListener('mouseenter', trace);
      nodeEl.addEventListener('mouseleave', clear);
      nodeEl.addEventListener('focus', trace);
      nodeEl.addEventListener('blur', clear);
      nodeEl.addEventListener('keydown', (event) => {
        const id = nodeEl.dataset.oaksId;
        if (!id || event.repeat) return;
        if (event.key === 'Enter') {
          event.preventDefault();
          if (id !== this.currentRootOaksId) this.ctx.setRootPerson(id);
        } else if (event.key === ' ') {
          event.preventDefault();
          nodeEl.dispatchEvent(new MouseEvent('click', { bubbles: true }));
        } else if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.key)) {
          event.preventDefault();
          const currentAhnen = Number(nodeEl.dataset.ahnen);
          const target = findNextXTreeNode(layoutNodes, currentAhnen, event.key as XTreeArrowKey);
          const next = target ? nodeElByAhnen.get(target.ahnen) : undefined;
          if (next) {
            nodeEl.tabIndex = -1;
            next.tabIndex = 0;
            next.focus();
          }
        }
      });
    });

    this.stageEl.replaceChildren(svgEl);
    this.applySvgZoom();
  }

  private showDetail(node: XTreeNode): void {
    if (!node.person || !node.oaksId) {
      this.detailEl.hidden = true;
      return;
    }
    const p = node.person;
    this.detailEl.replaceChildren();

    const top = document.createElement('div');
    top.className = 'xt-detail-top';
    const nameEl = document.createElement('h3');
    nameEl.className = 'xt-detail-name';
    nameEl.textContent = node.displayName;
    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'xt-detail-btn';
    closeBtn.textContent = '×';
    closeBtn.title = this.messages.closeDetail;
    closeBtn.addEventListener('click', () => {
      this.detailEl.hidden = true;
    });
    top.append(nameEl, closeBtn);

    const ahnenMeta = document.createElement('div');
    ahnenMeta.className = 'xt-detail-meta';
    ahnenMeta.textContent = this.messages.ahnenLabel(node.ahnen);

    const birthDate = formatWikiTreeDate(p, 'BirthDate', { returnUnknown: '' });
    const deathDate = formatWikiTreeDate(p, 'DeathDate', { returnUnknown: '' });

    this.detailEl.append(top, ahnenMeta);

    if (birthDate || p.BirthLocation) {
      const bDiv = document.createElement('div');
      bDiv.className = 'xt-detail-meta';
      bDiv.textContent = `${this.messages.bornPrefix} ${[birthDate, p.BirthLocation].filter(Boolean).join(' · ')}`;
      this.detailEl.append(bDiv);
    }
    if (deathDate || p.DeathLocation) {
      const dDiv = document.createElement('div');
      dDiv.className = 'xt-detail-meta';
      dDiv.textContent = `${this.messages.diedPrefix} ${[deathDate, p.DeathLocation].filter(Boolean).join(' · ')}`;
      this.detailEl.append(dDiv);
    }

    if (node.oaksId !== this.currentRootOaksId) {
      const actions = document.createElement('div');
      actions.className = 'xt-detail-actions';
      const rootBtn = document.createElement('button');
      rootBtn.type = 'button';
      rootBtn.className = 'xt-detail-btn is-primary';
      rootBtn.textContent = this.messages.setAsRoot;
      rootBtn.addEventListener('click', () => {
        if (!node.oaksId) return;
        this.detailEl.hidden = true;
        this.ctx.setRootPerson(node.oaksId);
      });
      actions.append(rootBtn);
      this.detailEl.append(actions);
    }

    this.detailEl.hidden = false;
  }

  private showOffGraphDetail(personId: string): void {
    this.detailEl.replaceChildren();

    const top = document.createElement('div');
    top.className = 'xt-detail-top';
    const nameEl = document.createElement('h3');
    nameEl.className = 'xt-detail-name';
    nameEl.textContent = this.messages.unknownAncestor;
    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'xt-detail-btn';
    closeBtn.textContent = '×';
    closeBtn.title = this.messages.closeDetail;
    closeBtn.setAttribute('aria-label', this.messages.closeDetail);
    closeBtn.addEventListener('click', () => {
      this.detailEl.hidden = true;
    });
    top.append(nameEl, closeBtn);

    const actions = document.createElement('div');
    actions.className = 'xt-detail-actions';
    const rootBtn = document.createElement('button');
    rootBtn.type = 'button';
    rootBtn.className = 'xt-detail-btn is-primary';
    rootBtn.textContent = this.messages.setAsRoot;
    rootBtn.addEventListener('click', () => {
      this.detailEl.hidden = true;
      this.ctx.setRootPerson(personId);
    });
    actions.append(rootBtn);

    this.detailEl.append(top, actions);
    this.detailEl.hidden = false;

    void this.ctx
      .getPeople({ ids: [personId], depth: 0 })
      .then((res) => {
        if (this.destroyed || this.selectedOaksId !== personId || this.detailEl.hidden) return;
        const p = res.data.people[0];
        const label =
          p?.LongName?.trim() ||
          p?.RealName?.trim() ||
          [p?.FirstName, p?.LastNameCurrent || p?.LastNameAtBirth].filter(Boolean).join(' ').trim();
        if (label) nameEl.textContent = label;
      })
      .catch(() => {
        // Keep localized fallback name on query failure
      });
  }
}
