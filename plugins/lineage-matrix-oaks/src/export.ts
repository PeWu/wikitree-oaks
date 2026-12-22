import { annotateSvg, checkRasterSize } from 'wikitree-bridge';
/**
 * Standalone vector SVG, high-DPI PNG, and printable HTML export pipeline
 * for the Lineage Matrix plugin.
 */
import type { ExportFormat, ExportOptions, ExportResult, ThemeMode } from '@oaksjs/plugin';
import { escapeHtml, escapeXml, svgToPngArrayBuffer } from '@oaksjs/plugin/helpers';
import type { NormalizedWikiTreePerson } from 'wikitree-bridge';
import type { Messages } from './i18n.js';
import { formatShortYears, getPersonLabel, type LineageMatrixLayout } from './matrix-model.js';

export interface ExportSvgOptions {
  theme: ThemeMode;
  showYears: boolean;
  compact: boolean;
  messages: Messages;
  title?: string;
  backgroundColor?: string;
}

export interface ExportMatrixParams {
  layout: LineageMatrixLayout;
  people: ReadonlyMap<string, NormalizedWikiTreePerson>;
  notice?: string;
  rootOaksId: string | null;
  rootNumericId: string | null;
  theme: ThemeMode;
  showYears: boolean;
  compact: boolean;
  messages: Messages;
}

/**
 * Renders the computed Lineage Matrix as a crisp, standalone vector SVG (no `foreignObject`)
 * suitable for SVG download, PNG rasterization via `svgToPngArrayBuffer`, and printing.
 */
export function renderMatrixToSvg(
  layout: LineageMatrixLayout,
  people: ReadonlyMap<string, NormalizedWikiTreePerson>,
  options: ExportSvgOptions,
): string {
  const isDark = options.theme === 'dark';
  const bg = options.backgroundColor ?? (isDark ? '#0f172a' : '#ffffff');
  const surface = isDark ? '#1e293b' : '#f8fafc';
  const headerBg = isDark ? '#1e293b' : '#f1f5f9';
  const borderColor = isDark ? '#475569' : '#334155';
  const gridLineColor = isDark ? '#334155' : '#cbd5e1';
  const connectorColor = isDark ? '#e2e8f0' : '#0f172a';
  const textColor = isDark ? '#f1f5f9' : '#0f172a';
  const mutedColor = isDark ? '#94a3b8' : '#475569';
  const maleColor = isDark ? '#60a5fa' : '#2563eb';
  const femaleColor = isDark ? '#f472b6' : '#db2777';

  const rowHeight = options.compact ? 22 : 26;
  const headerHeight = 28;
  const titleBarHeight = 36;
  const pad = 16;
  const familyColWidth = 24;

  // Measure approximate width per column with generous room for long names
  const colWidths = layout.columns.map((col) => {
    if (col.type === 'family') return familyColWidth;
    const rows = layout.rowsByGeneration.get(col.generationNumber) ?? [];
    let maxChars = 12;
    for (const entry of rows) {
      const name = getPersonLabel(people, String(entry.person.Id));
      const years = options.showYears ? formatShortYears(entry.person) : '';
      const totalChars = name.length + (years ? years.length + 3 : 0) + (entry.isSpouse ? 3 : 0);
      if (totalChars > maxChars) maxChars = totalChars;
    }
    return Math.min(380, Math.max(145, Math.round(maxChars * 7.2 + 36)));
  });

  const colX: number[] = [];
  let cursorX = pad;
  for (const w of colWidths) {
    colX.push(cursorX);
    cursorX += w;
  }

  const totalWidth = Math.max(400, cursorX + pad);
  const gridTop = pad + titleBarHeight;
  const bodyTop = gridTop + headerHeight;
  const totalHeight = Math.max(160, bodyTop + layout.rowCount * rowHeight + pad);

  const rootName = getPersonLabel(people, layout.rootId);
  const heading = options.title || `${options.messages.title} — ${rootName}`;
  const summary = options.messages.statusSummary(layout.generations.length, people.size);

  const clipDefs: string[] = [];
  layout.columns.forEach((col, colIdx) => {
    if (col.type !== 'generation') return;
    const x = colX[colIdx]!;
    const w = colWidths[colIdx]!;
    clipDefs.push(
      `<clipPath id="lm-col-${colIdx}"><rect x="${x + 2}" y="${gridTop}" width="${Math.max(10, w - 6)}" height="${totalHeight - gridTop}"/></clipPath>`,
    );
  });

  const svgParts: string[] = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${totalWidth}" height="${totalHeight}" viewBox="0 0 ${totalWidth} ${totalHeight}">`,
    `<defs>${clipDefs.join('')}</defs>`,
    `<rect width="100%" height="100%" fill="${bg}"/>`,
    `<text x="${pad}" y="${pad + 18}" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="14" font-weight="700" fill="${textColor}">${escapeXml(heading)}</text>`,
    `<text x="${totalWidth - pad}" y="${pad + 18}" text-anchor="end" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="11" fill="${mutedColor}">${escapeXml(summary)}</text>`,
  ];

  // Column headers
  layout.columns.forEach((col, colIdx) => {
    const x = colX[colIdx]!;
    const w = colWidths[colIdx]!;
    svgParts.push(
      `<rect x="${x}" y="${gridTop}" width="${w}" height="${headerHeight}" fill="${headerBg}" stroke="${gridLineColor}" stroke-width="1"/>`,
    );
    if (col.type === 'generation') {
      svgParts.push(
        `<text x="${x + 8}" y="${gridTop + 18}" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="11" font-weight="600" fill="${mutedColor}">${escapeXml(options.messages.generationHeader(col.generationNumber))}</text>`,
      );
    }
  });

  // Grid cells for generation columns
  layout.columns.forEach((col, colIdx) => {
    if (col.type !== 'generation') return;
    const x = colX[colIdx]!;
    const w = colWidths[colIdx]!;
    const rows = layout.rowsByGeneration.get(col.generationNumber) ?? [];

    for (const entry of rows) {
      const y = bodyTop + (entry.row - 1) * rowHeight;
      const isRoot = String(entry.person.Id) === layout.rootId && !entry.isSpouse;
      const fill = isRoot ? (isDark ? '#1e3a5f' : '#eff6ff') : surface;
      svgParts.push(
        `<rect x="${x}" y="${y}" width="${w}" height="${rowHeight}" fill="${fill}" stroke="${borderColor}" stroke-width="1"/>`,
      );

      const indent = entry.isSpouse ? 16 : 6;
      const gender = entry.person.Gender;
      const gColor = gender === 'Male' ? maleColor : gender === 'Female' ? femaleColor : mutedColor;
      const gSymbol = gender === 'Male' ? '♂' : gender === 'Female' ? '♀' : '?';

      const label = getPersonLabel(people, String(entry.person.Id));
      const years = options.showYears ? formatShortYears(entry.person) : '';
      const displayText = years ? `${label} (${years})` : label;

      svgParts.push(
        `<g clip-path="url(#lm-col-${colIdx})">` +
          `<text x="${x + indent}" y="${y + rowHeight / 2 + 4}" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="12" font-weight="700" fill="${gColor}">${gSymbol}</text>` +
          `<text x="${x + indent + 15}" y="${y + rowHeight / 2 + 4}" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="11.5" font-weight="${isRoot ? '700' : '400'}" fill="${textColor}">${escapeXml(displayText)}</text>` +
          `</g>`,
      );
    }
  });

  // Connector cells & markers
  for (const cell of layout.connectors.values()) {
    const x = colX[cell.col];
    const w = colWidths[cell.col];
    if (x == null || w == null) continue;
    const y = bodyTop + (cell.row - 1) * rowHeight;

    svgParts.push(
      `<rect x="${x}" y="${y}" width="${w}" height="${rowHeight}" fill="none" stroke="${gridLineColor}" stroke-width="0.75"/>`,
    );

    if (cell.sides.has('right')) {
      svgParts.push(
        `<line x1="${x + w}" y1="${y}" x2="${x + w}" y2="${y + rowHeight}" stroke="${connectorColor}" stroke-width="1.5"/>`,
      );
    }
    if (cell.sides.has('bottom')) {
      svgParts.push(
        `<line x1="${x}" y1="${y + rowHeight}" x2="${x + w}" y2="${y + rowHeight}" stroke="${connectorColor}" stroke-width="1.5"/>`,
      );
    }

    const cx = x + w / 2;
    const cy = y + rowHeight / 2;
    if (cell.kind === 'parent') {
      const r = 4.5;
      svgParts.push(
        `<polygon aria-label="${escapeXml(cell.label ?? '')}" points="${cx},${cy - r} ${cx + r},${cy} ${cx},${cy + r} ${cx - r},${cy}" fill="${connectorColor}"/>`,
      );
    } else if (cell.kind === 'spouse') {
      svgParts.push(`<circle cx="${cx}" cy="${cy}" r="4.2" fill="${connectorColor}"/>`);
    } else if (cell.kind === 'child') {
      svgParts.push(
        `<text x="${cx}" y="${cy + 4}" text-anchor="middle" font-family="system-ui,-apple-system,sans-serif" font-size="11" fill="${connectorColor}">★</text>`,
      );
    }
  }

  svgParts.push('</svg>');
  return svgParts.join('');
}

/**
 * Exports the current Lineage Matrix as `'svg'`, `'png'`, or `'print-html'`.
 * Print output defaults to light theme on `#ffffff` paper for crisp printing.
 */
export async function exportLineageMatrix(
  params: ExportMatrixParams,
  format: ExportFormat,
  options?: ExportOptions,
): Promise<ExportResult> {
  const exportTheme: ThemeMode = format === 'print-html' ? 'light' : params.theme;
  const bgColor =
    typeof options?.backgroundColor === 'string'
      ? options.backgroundColor
      : format === 'print-html'
        ? '#ffffff'
        : exportTheme === 'dark'
          ? '#0f172a'
          : '#ffffff';

  const chart = renderMatrixToSvg(params.layout, params.people, {
    theme: exportTheme,
    showYears: params.showYears,
    compact: params.compact,
    messages: params.messages,
    title: typeof options?.title === 'string' ? options.title : undefined,
    backgroundColor: bgColor,
  });

  const svg = annotateSvg(chart, params.notice);
  const safeBase = (params.rootOaksId || 'lineage-matrix').replace(/[^a-zA-Z0-9_-]+/g, '_');

  if (format === 'svg') {
    return {
      mimeType: 'image/svg+xml',
      data: svg,
      filename: `${safeBase}-lineage-matrix.svg`,
    };
  }

  if (format === 'png') {
    const parsed = new DOMParser().parseFromString(svg, 'image/svg+xml');
    const svgEl = parsed.documentElement as unknown as SVGSVGElement;
    const scale =
      typeof options?.scale === 'number' && Number.isFinite(options.scale) && options.scale > 0
        ? options.scale
        : 2;
    checkRasterSize(svgEl, scale);
    const pngBuffer = await svgToPngArrayBuffer(svgEl, {
      scale,
      backgroundColor: bgColor,
      inlineBlobImages: false,
    });
    return {
      mimeType: 'image/png',
      data: pngBuffer,
      filename: `${safeBase}-lineage-matrix.png`,
    };
  }

  if (format === 'print-html') {
    const rootName = params.rootNumericId
      ? getPersonLabel(params.people, params.rootNumericId)
      : params.messages.title;
    const html = `<!DOCTYPE html>
<html lang="${params.messages.lang}">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(`${params.messages.title} — ${rootName}`)}</title>
  <style>
    @page { margin: 12mm; size: landscape; }
    body { margin: 0; padding: 12px; background: #fff; font-family: system-ui, sans-serif; }
    svg { max-width: 100%; height: auto; display: block; }
  </style>
</head>
<body>
  ${svg}
</body>
</html>`;
    return {
      mimeType: 'text/html',
      data: html,
      filename: `${safeBase}-lineage-matrix.html`,
    };
  }

  throw new Error(`Unsupported export format: ${format}`);
}
