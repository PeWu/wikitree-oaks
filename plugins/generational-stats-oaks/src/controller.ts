/**
 * Interactive DOM controller for the Generational Statistics OAKS plugin: fetches
 * ancestor/descendant neighborhoods via `wikitree-bridge`, renders summary cards,
 * the generational demographics table, and a sortable per-generation drill-down panel.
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
import { createRenderController, injectStyle, isCancelledError } from '@oaksjs/plugin/helpers';
import {
  createWikiTreeBridge,
  type NormalizedWikiTreePerson,
  type WikiTreeOaksBridge,
} from 'wikitree-bridge';
import { exportStatsReport } from './export.js';
import { getMessages, type StatsMessages } from './i18n.js';
import { buildSettingsSchema, parseSettings, type PluginSettings } from './settings.js';
import {
  computeGenerationalStats,
  type GenerationRowStats,
  type StatsPersonEntry,
  type StatsReport,
} from './stats-model.js';
import stylesCss from './styles.css';

const APP_ID = 'Stats';
const PROFILE_FIELDS = [
  'Id',
  'Name',
  'BirthDate',
  'BirthDateDecade',
  'DeathDate',
  'DeathDateDecade',
  'Father',
  'Mother',
  'Derived.BirthName',
  'Derived.BirthNamePrivate',
  'Gender',
  'Spouses',
  'Parents',
  'Children',
  'Siblings',
];

type DrillSortKey =
  'name' | 'birth' | 'marrAge' | 'marriage' | 'deathAge' | 'death' | 'children' | 'siblings';

/**
 * Stateful UI and data controller backing the Generational Statistics OAKS plugin lifecycle.
 */
export class StatsController {
  private readonly ctx: OaksPluginContext<'wikitree'>;
  private readonly bridge: WikiTreeOaksBridge;
  private readonly renderCtrl = createRenderController();

  private bodyEl!: HTMLElement;
  private emptyEl!: HTMLElement;

  private settings: PluginSettings;
  private theme: ThemeMode;
  private messages: StatsMessages;
  private currentRootOaksId: string | null;
  private currentRootNumericId: number | null = null;
  private selectedOaksId: string | null;

  private people = new Map<number, NormalizedWikiTreePerson>();
  private report: StatsReport | null = null;
  private openDrillDegree: number | null = null;
  private drillSortKey: DrillSortKey = 'birth';
  private drillSortAsc = true;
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

  /** Injects styles, mounts DOM chrome, and fetches the initial genealogy neighborhood. */
  async mount(): Promise<void> {
    injectStyle(stylesCss, 'generational-stats-oaks-styles');
    document.documentElement.dataset.theme = this.theme;
    this.buildShell();
    await this.loadData();
  }

  /** Switches the root person and reloads generational statistics. */
  async setRoot(personId: string | null): Promise<void> {
    this.currentRootOaksId = personId;
    this.openDrillDegree = null;
    await this.loadData();
  }

  /** Highlights the selected person inside the drill-down table if open. */
  setSelected(personId: string | null): void {
    this.selectedOaksId = personId;
    this.syncSelectedRows();
  }

  /** Applies updated host settings, reloading profiles only when traversal parameters change. */
  async updateSettings(raw: SettingsValues): Promise<void> {
    const prev = this.settings;
    this.settings = parseSettings(raw);
    if (
      prev.mode !== this.settings.mode ||
      prev.generations !== this.settings.generations ||
      prev.includeSiblings !== this.settings.includeSiblings
    ) {
      this.openDrillDegree = null;
      await this.loadData();
    } else {
      this.recomputeAndRender();
    }
  }

  /** Updates the active light/dark theme attribute. */
  setTheme(theme: ThemeMode): void {
    this.theme = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.dataset.theme = this.theme;
  }

  /** Switches UI language, pushes an updated settings schema, and re-renders labels. */
  setLocale(locale: string): void {
    this.messages = getMessages(locale);
    this.ctx.setSettingsSchema(buildSettingsSchema(locale));
    if (this.currentRootNumericId && this.people.size > 0) {
      this.recomputeAndRender();
    } else if (!this.currentRootOaksId) {
      this.showEmpty(this.messages.emptyNoRoot);
    }
  }

  /** Exports the computed statistics report as SVG, PNG, or printable HTML. */
  async handleExport(format: ExportFormat, options?: ExportOptions): Promise<ExportResult> {
    if (!this.report || this.report.rows.length === 0) {
      throw new Error('No statistics available to export.');
    }
    return exportStatsReport(
      {
        report: this.report,
        rootOaksId: this.currentRootOaksId,
        theme: this.theme,
        messages: this.messages,
      },
      format,
      options,
    );
  }

  /** Cancels in-flight requests and releases bridge caches. */
  destroy(): void {
    this.destroyed = true;
    this.renderCtrl.cancel();
    this.bridge.destroy();
  }

  private buildShell(): void {
    const mountTarget = document.getElementById('app') ?? document.body;
    const root = document.createElement('section');
    root.className = 'st-root';
    root.setAttribute('aria-label', this.messages.title);

    this.bodyEl = document.createElement('div');
    this.bodyEl.className = 'st-body';

    this.emptyEl = document.createElement('div');
    this.emptyEl.className = 'st-empty';
    this.emptyEl.hidden = true;

    root.append(this.bodyEl, this.emptyEl);
    mountTarget.replaceChildren(root);
  }

  private showEmpty(text: string): void {
    this.bodyEl.replaceChildren();
    this.emptyEl.textContent = text;
    this.emptyEl.hidden = false;
  }

  private hideEmpty(): void {
    this.emptyEl.hidden = true;
  }

  private async loadData(): Promise<void> {
    const { isCurrent } = this.renderCtrl.begin();
    if (!this.currentRootOaksId) {
      this.people.clear();
      this.report = null;
      this.currentRootNumericId = null;
      this.showEmpty(this.messages.emptyNoRoot);
      return;
    }

    this.showEmpty(this.messages.loading);

    try {
      const rootNumStr = await this.bridge.resolveNumericRootId(this.currentRootOaksId);
      if (!isCurrent() || this.destroyed) return;

      const reqDepth = this.settings.generations; // Fetch +1 gen for outer children/siblings counts
      const [, , peopleRecord] = await this.bridge.WikiTreeAPI.getPeople(
        APP_ID,
        [rootNumStr],
        PROFILE_FIELDS,
        this.settings.mode === 'ancestors'
          ? { ancestors: reqDepth, limit: 2000 }
          : { descendants: reqDepth, limit: 2000 },
      );
      if (!isCurrent() || this.destroyed) return;

      const loaded = new Map<number, NormalizedWikiTreePerson>();
      const addAll = (rec: Record<string, NormalizedWikiTreePerson>) => {
        for (const p of Object.values(rec)) {
          if (p.Id > 0) loaded.set(p.Id, p);
        }
      };
      addAll(peopleRecord);

      // If including siblings in ancestor mode, fetch any sibling profiles not yet loaded
      if (this.settings.mode === 'ancestors' && this.settings.includeSiblings) {
        const missingSibIds: string[] = [];
        for (const p of loaded.values()) {
          if (p.Siblings) {
            for (const sib of Object.values(p.Siblings)) {
              if (sib.Id > 0 && !loaded.has(sib.Id)) {
                missingSibIds.push(String(sib.Id));
              }
            }
          }
        }
        if (missingSibIds.length > 0) {
          const [, , sibs] = await this.bridge.WikiTreeAPI.getPeople(
            APP_ID,
            missingSibIds.slice(0, 500),
            PROFILE_FIELDS,
            { limit: 500 },
          );
          if (!isCurrent() || this.destroyed) return;
          addAll(sibs);
        }
      }

      if (loaded.size === 0) {
        throw new Error('No profiles returned');
      }

      const rootNum = Number(rootNumStr);
      const resolvedRootNum = loaded.has(rootNum) ? rootNum : loaded.values().next().value!.Id;

      this.people = loaded;
      this.currentRootNumericId = resolvedRootNum;
      this.hideEmpty();
      this.recomputeAndRender();
    } catch (err) {
      if (isCancelledError(err) || !isCurrent() || this.destroyed) return;
      this.people.clear();
      this.report = null;
      this.bodyEl.replaceChildren();
      this.hideEmpty();
      const errBox = document.createElement('div');
      errBox.className = 'st-error';
      errBox.textContent = this.messages.emptyError(this.currentRootOaksId);
      this.bodyEl.append(errBox);
    }
  }

  private recomputeAndRender(): void {
    if (this.currentRootNumericId === null || this.people.size === 0) return;
    this.report = computeGenerationalStats({
      people: this.people,
      rootNumericId: this.currentRootNumericId,
      maxGenerations: this.settings.generations,
      mode: this.settings.mode,
      gender: this.settings.gender,
      includeSiblings: this.settings.includeSiblings,
      messages: this.messages,
    });
    this.renderReport();
  }

  private renderReport(): void {
    if (!this.report) return;
    const report = this.report;
    this.bodyEl.replaceChildren();

    const modeLabel =
      report.mode === 'ancestors' ? this.messages.ancestors : this.messages.descendants;
    const heading = document.createElement('h2');
    heading.className = 'st-heading';
    heading.textContent = this.messages.summaryTitle(report.rootName, modeLabel);
    this.bodyEl.append(heading);

    // Summary Cards
    const cardsEl = document.createElement('div');
    cardsEl.className = 'st-cards';

    const makeTextCard = (label: string, value: string) => {
      const card = document.createElement('div');
      card.className = 'st-card';
      const l = document.createElement('span');
      l.className = 'st-card-label';
      l.textContent = label;
      const v = document.createElement('span');
      v.className = 'st-card-value';
      v.textContent = value;
      card.append(l, v);
      return card;
    };

    const makeOldestCard = (label: string, rec: StatsReport['oldestOverall']) => {
      const card = document.createElement('div');
      card.className = 'st-card';
      const l = document.createElement('span');
      l.className = 'st-card-label';
      l.textContent = label;
      card.append(l);
      if (rec) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'st-card-link';
        btn.textContent = `${rec.displayName} (${this.messages.yearsOld(rec.age.annotatedAge)})`;
        btn.addEventListener('click', () => this.selectOaksPerson(rec.oaksId));
        card.append(btn);
      } else {
        const v = document.createElement('span');
        v.className = 'st-card-value';
        v.textContent = '—';
        card.append(v);
      }
      return card;
    };

    cardsEl.append(
      makeTextCard(
        this.messages.avgGenLength,
        report.overallAvgGenLength !== null
          ? `${report.overallAvgGenLength} ${this.messages.yearsUnit}`
          : '—',
      ),
      makeTextCard(
        this.messages.avgLifespan,
        report.overallAvgLifespan !== null
          ? `${report.overallAvgLifespan} ${this.messages.yearsUnit}`
          : '—',
      ),
      makeOldestCard(this.messages.oldestRelative, report.oldestOverall),
    );
    if (!report.gender) {
      cardsEl.append(
        makeOldestCard(this.messages.oldestMale, report.oldestMale),
        makeOldestCard(this.messages.oldestFemale, report.oldestFemale),
      );
    }
    this.bodyEl.append(cardsEl);

    // Main Generational Table
    const tableWrap = document.createElement('div');
    tableWrap.className = 'st-table-wrap';
    const table = document.createElement('table');
    table.className = 'st-table';

    const thead = document.createElement('thead');
    const headRow = document.createElement('tr');
    const colHeaders = [
      this.messages.colGen,
      this.messages.colRelation,
      this.messages.colProfiles,
      this.messages.colWithBirth,
      this.messages.colEarliest,
      this.messages.colLatest,
      this.messages.colAvgBirth,
      this.messages.colAvgMarrAge,
      this.messages.colGenLength,
      this.messages.colAvgLifespan,
      this.messages.colAvgChildren,
      this.messages.colAvgSiblings,
    ];
    for (const h of colHeaders) {
      const th = document.createElement('th');
      th.textContent = h;
      headRow.append(th);
    }
    thead.append(headRow);

    const tbody = document.createElement('tbody');
    const fmt = (v: number | null) => (v === null ? '—' : String(v));

    for (const row of report.rows) {
      const tr = document.createElement('tr');
      if (this.openDrillDegree === row.degree) tr.classList.add('is-active-gen');

      const tdGen = document.createElement('td');
      tdGen.textContent = String(row.generationNumber);

      const tdRel = document.createElement('td');
      const relBtn = document.createElement('button');
      relBtn.type = 'button';
      relBtn.className = 'st-relation-btn';
      relBtn.dataset.degree = String(row.degree);
      relBtn.textContent = row.relationLabel;
      relBtn.addEventListener('click', () => {
        this.openDrillDegree = this.openDrillDegree === row.degree ? null : row.degree;
        this.renderReport();
      });
      tdRel.append(relBtn);

      const tdProfiles = document.createElement('td');
      tdProfiles.textContent =
        report.mode === 'ancestors' && !report.includeSiblings
          ? `${row.profileCount} (${row.uniqueCount}) / ${row.expectedCount}`
          : String(row.uniqueCount);

      const values = [
        `${row.withBirthYear}/${row.uniqueCount}`,
        fmt(row.earliestBirthYear),
        fmt(row.latestBirthYear),
        fmt(row.avgBirthYear),
        fmt(row.avgMarriageAge),
        fmt(row.genLength),
        fmt(row.avgLifespan),
        fmt(row.avgChildren),
        fmt(row.avgSiblings),
      ];

      tr.append(tdGen, tdRel, tdProfiles);
      for (const val of values) {
        const td = document.createElement('td');
        td.textContent = val;
        tr.append(td);
      }
      tbody.append(tr);
    }

    table.append(thead, tbody);
    tableWrap.append(table);
    this.bodyEl.append(tableWrap);

    const hint = document.createElement('p');
    hint.className = 'st-hint';
    hint.textContent = this.messages.drilldownHint;
    this.bodyEl.append(hint);

    // Optional Drill-down People Panel
    if (this.openDrillDegree !== null) {
      const targetRow = report.rows.find((r) => r.degree === this.openDrillDegree);
      if (targetRow) {
        this.bodyEl.append(this.buildDrilldownPanel(targetRow));
      }
    }
  }

  private buildDrilldownPanel(row: GenerationRowStats): HTMLElement {
    const panel = document.createElement('div');
    panel.className = 'st-drilldown';

    const header = document.createElement('div');
    header.className = 'st-drilldown-header';
    const title = document.createElement('h3');
    title.className = 'st-drilldown-title';
    title.textContent = `${this.report?.rootName ?? ''} — ${row.relationLabel} (${row.people.length})`;

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'st-close-btn';
    closeBtn.textContent = this.messages.closeDrilldown;
    closeBtn.addEventListener('click', () => {
      this.openDrillDegree = null;
      this.renderReport();
    });
    header.append(title, closeBtn);

    const wrap = document.createElement('div');
    wrap.className = 'st-table-wrap';
    wrap.style.border = 'none';
    wrap.style.borderRadius = '0';

    const table = document.createElement('table');
    table.className = 'st-table';

    const cols: Array<{ key: DrillSortKey; label: string }> = [
      { key: 'name', label: this.messages.drillColName },
      { key: 'birth', label: this.messages.drillColBirth },
      { key: 'marrAge', label: this.messages.drillColMarrAge },
      { key: 'marriage', label: this.messages.drillColMarriage },
      { key: 'deathAge', label: this.messages.drillColDeathAge },
      { key: 'death', label: this.messages.drillColDeath },
      { key: 'children', label: this.messages.drillColChildren },
      { key: 'siblings', label: this.messages.drillColSiblings },
    ];

    const thead = document.createElement('thead');
    const headRow = document.createElement('tr');
    for (const c of cols) {
      const th = document.createElement('th');
      th.className = 'st-sort-th';
      const arrow = this.drillSortKey === c.key ? (this.drillSortAsc ? ' ▲' : ' ▼') : '';
      th.textContent = `${c.label}${arrow}`;
      th.addEventListener('click', () => {
        if (this.drillSortKey === c.key) {
          this.drillSortAsc = !this.drillSortAsc;
        } else {
          this.drillSortKey = c.key;
          this.drillSortAsc = true;
        }
        this.renderReport();
      });
      headRow.append(th);
    }
    thead.append(headRow);

    const sorted = [...row.people].sort((a, b) => this.compareDrillEntries(a, b));
    const tbody = document.createElement('tbody');
    for (const entry of sorted) {
      const tr = document.createElement('tr');
      tr.dataset.oaksId = entry.oaksId;
      if (this.selectedOaksId && this.selectedOaksId === entry.oaksId) {
        tr.classList.add('is-selected-person');
      }

      const tdName = document.createElement('td');
      const nameBtn = document.createElement('button');
      nameBtn.type = 'button';
      nameBtn.className = 'st-person-btn';
      nameBtn.textContent = `${entry.isDuplicate ? '* ' : ''}${entry.displayName}`;
      nameBtn.addEventListener('click', () => this.selectOaksPerson(entry.oaksId));
      tdName.append(nameBtn);

      if (entry.oaksId !== this.currentRootOaksId) {
        const focusBtn = document.createElement('button');
        focusBtn.type = 'button';
        focusBtn.className = 'st-focus-mini';
        focusBtn.title = this.messages.focusPerson;
        focusBtn.textContent = '◎';
        focusBtn.addEventListener('click', () => {
          this.currentRootOaksId = entry.oaksId;
          this.openDrillDegree = null;
          this.ctx.setRootPerson(entry.oaksId);
          void this.loadData();
        });
        tdName.append(focusBtn);
      }

      const vals = [
        entry.birth.display || '—',
        entry.ageAtMarriage.annotatedAge || '—',
        entry.marriage.display || '—',
        entry.ageAtDeath.annotatedAge || '—',
        entry.death.display || '—',
        String(entry.childrenCount),
        String(entry.siblingsCount),
      ];
      tr.append(tdName);
      for (const v of vals) {
        const td = document.createElement('td');
        td.textContent = v;
        tr.append(td);
      }
      tbody.append(tr);
    }

    table.append(thead, tbody);
    wrap.append(table);
    panel.append(header, wrap);
    return panel;
  }

  private compareDrillEntries(a: StatsPersonEntry, b: StatsPersonEntry): number {
    const dir = this.drillSortAsc ? 1 : -1;
    switch (this.drillSortKey) {
      case 'name':
        return dir * a.displayName.localeCompare(b.displayName);
      case 'birth':
        return dir * a.birth.date.localeCompare(b.birth.date);
      case 'marrAge':
        return dir * (a.ageAtMarriage.sortValue - b.ageAtMarriage.sortValue);
      case 'marriage':
        return dir * a.marriage.date.localeCompare(b.marriage.date);
      case 'deathAge':
        return dir * (a.ageAtDeath.sortValue - b.ageAtDeath.sortValue);
      case 'death':
        return dir * a.death.date.localeCompare(b.death.date);
      case 'children':
        return dir * (a.childrenCount - b.childrenCount);
      case 'siblings':
        return dir * (a.siblingsCount - b.siblingsCount);
    }
  }

  private selectOaksPerson(oaksId: string): void {
    this.selectedOaksId = oaksId;
    this.syncSelectedRows();
    this.ctx.selectPerson(oaksId);
  }

  private syncSelectedRows(): void {
    for (const tr of this.bodyEl.querySelectorAll<HTMLElement>('tr[data-oaks-id]')) {
      tr.classList.toggle(
        'is-selected-person',
        Boolean(this.selectedOaksId && tr.dataset.oaksId === this.selectedOaksId),
      );
    }
  }
}
