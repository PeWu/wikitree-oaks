import { isPartialSubgraph, escapeHtml } from '@oaksjs/plugin/helpers';
import { resolveLocale, type SupportedLocale } from './locale.js';

interface ScopeStrings {
  sourcePartial: string;
  clipped: string;
  missingRelatives: string;
  promote: string;
}

const SCOPE_STRINGS: Record<SupportedLocale, ScopeStrings> = {
  bg: {
    sourcePartial: 'Изходните данни може да са непълни.',
    clipped: 'Достигнат е лимитът за профили. Резултатите са частични.',
    missingRelatives: 'Някои роднини не можаха да бъдат заредени.',
    promote: 'Покажи диаграмата за това лице',
  },
  cs: {
    sourcePartial: 'Zdrojová data mohou být neúplná.',
    clipped: 'Byl dosažen limit profilů. Výsledky jsou částečné.',
    missingRelatives: 'Některé příbuzné se nepodařilo načíst.',
    promote: 'Zobrazit graf pro tuto osobu',
  },
  de: {
    sourcePartial: 'Die Quelldaten sind möglicherweise unvollständig.',
    clipped: 'Profillimit erreicht. Die Ergebnisse sind unvollständig.',
    missingRelatives: 'Einige Verwandte konnten nicht geladen werden.',
    promote: 'Diagramm für diese Person anzeigen',
  },
  en: {
    sourcePartial: 'Source data may be incomplete.',
    clipped: 'Profile limit reached. Results are partial.',
    missingRelatives: 'Some relatives could not be loaded.',
    promote: 'Show chart for this person',
  },
  es: {
    sourcePartial: 'Los datos de origen pueden estar incompletos.',
    clipped: 'Se alcanzó el límite de perfiles. Los resultados son parciales.',
    missingRelatives: 'No se pudieron cargar algunos parientes.',
    promote: 'Mostrar gráfico de esta persona',
  },
  fi: {
    sourcePartial: 'Lähdetiedot saattavat olla puutteellisia.',
    clipped: 'Profiiliraja saavutettu. Tulokset ovat osittaisia.',
    missingRelatives: 'Joitakin sukulaisia ei voitu ladata.',
    promote: 'Näytä kaavio tälle henkilölle',
  },
  fr: {
    sourcePartial: 'Les données sources peuvent être incomplètes.',
    clipped: 'Limite de profils atteinte. Les résultats sont partiels.',
    missingRelatives: "Certains proches n'ont pas pu être chargés.",
    promote: 'Afficher le graphique pour cette personne',
  },
  hu: {
    sourcePartial: 'A forrásadatok hiányosak lehetnek.',
    clipped: 'A profillimit elérve. Az eredmények részlegesek.',
    missingRelatives: 'Néhány rokont nem sikerült betölteni.',
    promote: 'Diagram megjelenítése ehhez a személyhez',
  },
  it: {
    sourcePartial: 'I dati di origine potrebbero essere incompleti.',
    clipped: 'Limite di profili raggiunto. I risultati sono parziali.',
    missingRelatives: 'Alcuni parenti non sono stati caricati.',
    promote: 'Mostra il grafico per questa persona',
  },
  nl: {
    sourcePartial: 'De brongegevens zijn mogelijk onvolledig.',
    clipped: 'Profiellimiet bereikt. De resultaten zijn onvolledig.',
    missingRelatives: 'Sommige verwanten konden niet worden geladen.',
    promote: 'Diagram voor deze persoon tonen',
  },
  pl: {
    sourcePartial: 'Źródło może być niepełne.',
    clipped: 'Osiągnięto limit profili. Wyniki są częściowe.',
    missingRelatives: 'Brakuje danych o krewnych.',
    promote: 'Ustaw jako osobę główną',
  },
  pt: {
    sourcePartial: 'Os dados de origem podem estar incompletos.',
    clipped: 'Limite de perfis atingido. Os resultados são parciais.',
    missingRelatives: 'Não foi possível carregar alguns parentes.',
    promote: 'Mostrar gráfico para esta pessoa',
  },
  ru: {
    sourcePartial: 'Исходные данные могут быть неполными.',
    clipped: 'Достигнут лимит профилей. Результаты частичные.',
    missingRelatives: 'Не удалось загрузить некоторых родственников.',
    promote: 'Показать диаграмму для этого человека',
  },
  sv: {
    sourcePartial: 'Källdata kan vara ofullständiga.',
    clipped: 'Profilgränsen har nåtts. Resultaten är ofullständiga.',
    missingRelatives: 'Vissa släktingar kunde inte laddas.',
    promote: 'Visa diagram för denna person',
  },
  uk: {
    sourcePartial: 'Вихідні дані можуть бути неповними.',
    clipped: 'Досягнуто ліміт профілів. Результати часткові.',
    missingRelatives: 'Не вдалося завантажити деяких родичів.',
    promote: 'Показати діаграму для цієї особи',
  },
};

export interface ObserveQueryBounds {
  requestedAncestors?: number;
  requestedDescendants?: number;
}

function isDepthHorizonTruncation(
  response: Parameters<typeof isPartialSubgraph>[0],
  bounds?: ObserveQueryBounds,
): boolean {
  const scope = response.scope;
  if (!scope || scope.truncated !== true || scope.reason) return false;
  if (
    bounds?.requestedAncestors !== undefined &&
    typeof scope.ancestorGenerations === 'number' &&
    scope.ancestorGenerations >= bounds.requestedAncestors
  ) {
    return true;
  }
  if (
    bounds?.requestedDescendants !== undefined &&
    typeof scope.descendantGenerations === 'number' &&
    scope.descendantGenerations >= bounds.requestedDescendants
  ) {
    return true;
  }
  return false;
}

/** One instance per render; never shared with a superseding request. */
export class ViewScope {
  sourcePartial = false;
  clipped = false;
  missingRelatives = false;
  observe(
    response: Parameters<typeof isPartialSubgraph>[0],
    source?: Parameters<typeof isPartialSubgraph>[1],
    bounds?: ObserveQueryBounds,
  ) {
    if (isDepthHorizonTruncation(response, bounds)) return;
    this.sourcePartial ||= isPartialSubgraph(response, source);
  }
  get incomplete() {
    return this.sourcePartial || this.clipped || this.missingRelatives;
  }
  notice(lang: string) {
    const s = SCOPE_STRINGS[resolveLocale(lang)];
    return [
      this.sourcePartial && s.sourcePartial,
      this.clipped && s.clipped,
      this.missingRelatives && s.missingRelatives,
    ]
      .filter(Boolean)
      .join(' ');
  }
}

/** Add visible, printable provenance without covering any chart content. */
export function annotateSvg(svg: string, notice?: string) {
  if (!notice) return svg;
  const match = svg.match(/<svg[^>]*width="(\d+)" height="(\d+)"[^>]*>/);
  if (!match) throw new Error('Missing SVG dimensions');
  const width = Math.max(Number(match[1]), notice.length * 9 + 32);
  const height = Number(match[2]) + 32;
  return svg
    .replace(
      match[0],
      match[0]
        .replace(/width="\d+" height="\d+"/, `width="${width}" height="${height}"`)
        .replace(/viewBox="[^"]+"/, `viewBox="0 0 ${width} ${height}"`),
    )
    .replace(
      '</svg>',
      `<rect y="${height - 32}" width="${width}" height="32" fill="#f1f5f9"/><text x="12" y="${height - 11}" font-family="sans-serif" font-size="13" fill="#334155">${escapeHtml(notice)}</text></svg>`,
    );
}

export function checkRasterSize(svg: Element, scale: number) {
  const w = Number(svg.getAttribute('width')) * scale;
  const h = Number(svg.getAttribute('height')) * scale;
  if (!(w > 0 && h > 0 && w <= 16384 && h <= 16384 && w * h <= 32000000))
    throw new Error('PNG too large. Use SVG or a smaller scale.');
}

/** Persistent chrome survives data redraws and linked selection changes. */
export class ViewChrome {
  private readonly notice = document.createElement('div');
  private promote?: HTMLButtonElement;
  private section!: HTMLElement;
  mount(onPromote?: () => void) {
    this.section = document.querySelector<HTMLElement>('#app > section')!;
    this.notice.setAttribute('role', 'status');
    this.notice.style.cssText =
      'font: 13px/1.4 system-ui; padding: 5px 12px; overflow-wrap: anywhere;';
    if (onPromote) {
      this.promote = document.createElement('button');
      this.promote.type = 'button';
      this.promote.className = 'wt-promote';
      this.promote.onclick = onPromote;
      this.section.prepend(this.notice, this.promote);
    } else {
      this.section.prepend(this.notice);
    }
  }
  update(
    messages: { title: string; lang: string },
    notice: string,
    selected: string | null,
    root: string | null,
  ) {
    this.section.lang = messages.lang;
    this.section.setAttribute('aria-label', messages.title);
    this.notice.textContent = notice;
    this.notice.hidden = !notice;
    if (this.promote) {
      this.promote.hidden = !selected || selected === root;
      this.promote.textContent = SCOPE_STRINGS[resolveLocale(messages.lang)].promote;
    }
  }
  destroy() {
    this.section?.remove();
  }
}
