import { isPartialSubgraph, escapeHtml } from '@oaksjs/plugin/helpers';

/** One instance per render; never shared with a superseding request. */
export class ViewScope {
  sourcePartial = false;
  clipped = false;
  missingRelatives = false;
  observe(
    response: Parameters<typeof isPartialSubgraph>[0],
    source?: Parameters<typeof isPartialSubgraph>[1],
  ) {
    this.sourcePartial ||= isPartialSubgraph(response, source);
  }
  get incomplete() {
    return this.sourcePartial || this.clipped || this.missingRelatives;
  }
  notice(lang: string) {
    const pl = lang === 'pl';
    return [
      this.sourcePartial && (pl ? 'Źródło może być niepełne.' : 'Source data may be incomplete.'),
      this.clipped &&
        (pl
          ? 'Osiągnięto limit profili. Wyniki są częściowe.'
          : 'Profile limit reached. Results are partial.'),
      this.missingRelatives &&
        (pl ? 'Brakuje danych o krewnych.' : 'Some relatives could not be loaded.'),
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
      this.promote.textContent =
        messages.lang === 'pl' ? 'Ustaw jako osobę główną' : 'Show chart for this person';
    }
  }
  destroy() {
    this.section?.remove();
  }
}
