import { annotateSvg, checkRasterSize } from 'wikitree-bridge';
/**
 * Standalone vector SVG, high-DPI PNG, and printable HTML export pipeline
 * for Generational Statistics.
 */
import type { ExportFormat, ExportOptions, ExportResult, ThemeMode } from '@oaksjs/plugin';
import { escapeHtml, escapeXml, svgToPngArrayBuffer } from '@oaksjs/plugin/helpers';
import type { StatsMessages } from './i18n.js';
import type { StatsReport } from './stats-model.js';

export interface ExportStatsParams {
  report: StatsReport;
  notice?: string;
  rootOaksId: string | null;
  theme: ThemeMode;
  messages: StatsMessages;
}

/**
 * Renders the generational statistics summary cards and demographics table as a crisp,
 * standalone vector SVG suitable for SVG download, PNG rasterization, and printing.
 */
export function renderStatsToSvg(
  report: StatsReport,
  theme: ThemeMode,
  messages: StatsMessages,
  customTitle?: string,
  backgroundColor?: string,
): string {
  const isDark = theme === 'dark';
  const bg = backgroundColor ?? (isDark ? '#0f172a' : '#ffffff');
  const cardBg = isDark ? '#1e293b' : '#f8fafc';
  const headerBg = isDark ? '#1e293b' : '#f1f5f9';
  const border = isDark ? '#334155' : '#cbd5e1';
  const text = isDark ? '#f1f5f9' : '#0f172a';
  const muted = isDark ? '#94a3b8' : '#475569';
  const accent = isDark ? '#38bdf8' : '#0369a1';

  const pad = 20;
  const colWidths = [44, 195, 92, 78, 70, 70, 76, 86, 76, 82, 78, 78];
  const totalTableW = colWidths.reduce((a, b) => a + b, 0);
  const width = totalTableW + pad * 2;
  const rowH = 30;
  const cardsY = 54;
  const cardsH = 56;
  const tableY = cardsY + cardsH + 18;
  const height = tableY + 34 + report.rows.length * rowH + pad;

  const modeLabel = report.mode === 'ancestors' ? messages.ancestors : messages.descendants;
  const heading = customTitle || messages.summaryTitle(report.rootName, modeLabel);

  const cards = [
    {
      label: messages.avgGenLength,
      value:
        report.overallAvgGenLength !== null
          ? `${report.overallAvgGenLength} ${messages.yearsUnit}`
          : '—',
    },
    {
      label: messages.avgLifespan,
      value:
        report.overallAvgLifespan !== null
          ? `${report.overallAvgLifespan} ${messages.yearsUnit}`
          : '—',
    },
    {
      label: messages.oldestRelative,
      value: report.oldestOverall
        ? `${report.oldestOverall.displayName} (${messages.yearsOld(report.oldestOverall.age.annotatedAge)})`
        : '—',
    },
  ];
  const cardGap = 12;
  const cardW = (totalTableW - cardGap * (cards.length - 1)) / cards.length;

  const clipDefs: string[] = [];
  cards.forEach((_, idx) => {
    const cx = pad + idx * (cardW + cardGap);
    clipDefs.push(
      `<clipPath id="st-card-${idx}"><rect x="${cx + 6}" y="${cardsY}" width="${Math.max(20, cardW - 14)}" height="${cardsH}"/></clipPath>`,
    );
  });
  let colOffset = pad;
  colWidths.forEach((cw, ci) => {
    clipDefs.push(
      `<clipPath id="st-col-${ci}"><rect x="${colOffset + 2}" y="${tableY}" width="${Math.max(10, cw - 6)}" height="${height - tableY}"/></clipPath>`,
    );
    colOffset += cw;
  });

  const parts: string[] = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">`,
    `<defs>${clipDefs.join('')}</defs>`,
    `<rect width="100%" height="100%" fill="${bg}"/>`,
    `<text x="${pad}" y="${pad + 18}" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="16" font-weight="700" fill="${text}">${escapeXml(heading)}</text>`,
  ];

  cards.forEach((c, idx) => {
    const cx = pad + idx * (cardW + cardGap);
    parts.push(
      `<rect x="${cx}" y="${cardsY}" width="${cardW}" height="${cardsH}" rx="8" fill="${cardBg}" stroke="${border}"/>`,
      `<g clip-path="url(#st-card-${idx})">` +
        `<text x="${cx + 12}" y="${cardsY + 20}" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="11" fill="${muted}">${escapeXml(c.label)}</text>` +
        `<text x="${cx + 12}" y="${cardsY + 42}" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="13.5" font-weight="700" fill="${accent}">${escapeXml(c.value)}</text>` +
        `</g>`,
    );
  });

  const headers = [
    messages.colGen,
    messages.colRelation,
    messages.colProfiles,
    messages.colWithBirth,
    messages.colEarliest,
    messages.colLatest,
    messages.colAvgBirth,
    messages.colAvgMarrAge,
    messages.colGenLength,
    messages.colAvgLifespan,
    messages.colAvgChildren,
    messages.colAvgSiblings,
  ];

  let x = pad;
  parts.push(
    `<rect x="${pad}" y="${tableY}" width="${totalTableW}" height="34" fill="${headerBg}" stroke="${border}"/>`,
  );
  headers.forEach((h, i) => {
    parts.push(
      `<g clip-path="url(#st-col-${i})"><text x="${x + 8}" y="${tableY + 21}" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="11" font-weight="700" fill="${muted}">${escapeXml(h)}</text></g>`,
    );
    x += colWidths[i]!;
  });

  const fmt = (v: number | null) => (v === null ? '—' : String(v));
  report.rows.forEach((row, rIdx) => {
    const ry = tableY + 34 + rIdx * rowH;
    const fill = rIdx % 2 === 1 ? cardBg : bg;
    parts.push(
      `<rect x="${pad}" y="${ry}" width="${totalTableW}" height="${rowH}" fill="${fill}" stroke="${border}" stroke-width="0.75"/>`,
    );
    const profilesStr =
      report.mode === 'ancestors' && !report.includeSiblings
        ? `${row.profileCount} (${row.uniqueCount}) / ${row.expectedCount}`
        : String(row.uniqueCount);
    const cells = [
      String(row.generationNumber),
      row.relationLabel,
      profilesStr,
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
    let cx = pad;
    cells.forEach((val, ci) => {
      parts.push(
        `<g clip-path="url(#st-col-${ci})"><text x="${cx + 8}" y="${ry + 19}" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="11.5" font-weight="${ci === 1 ? '600' : '400'}" fill="${ci === 1 ? accent : text}">${escapeXml(val)}</text></g>`,
      );
      cx += colWidths[ci]!;
    });
  });

  parts.push('</svg>');
  return parts.join('');
}

/**
 * Exports the current statistics report as `'svg'`, `'png'`, or `'print-html'`.
 * Print output defaults to light theme on `#ffffff` paper for crisp printing.
 */
export async function exportStatsReport(
  params: ExportStatsParams,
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

  const chart = renderStatsToSvg(
    params.report,
    exportTheme,
    params.messages,
    typeof options?.title === 'string' ? options.title : undefined,
    bgColor,
  );
  const svg = annotateSvg(chart, params.notice);
  const safeBase = (params.rootOaksId || 'stats').replace(/[^a-zA-Z0-9_-]+/g, '_');

  if (format === 'svg') {
    return { mimeType: 'image/svg+xml', data: svg, filename: `${safeBase}-stats.svg` };
  }

  if (format === 'png') {
    const svgEl = new DOMParser().parseFromString(svg, 'image/svg+xml')
      .documentElement as unknown as SVGSVGElement;
    const scale =
      typeof options?.scale === 'number' && Number.isFinite(options.scale) && options.scale > 0
        ? options.scale
        : 2;
    checkRasterSize(svgEl, scale);
    const data = await svgToPngArrayBuffer(svgEl, {
      scale,
      backgroundColor: bgColor,
      inlineBlobImages: false,
    });
    return { mimeType: 'image/png', data, filename: `${safeBase}-stats.png` };
  }

  if (format === 'print-html') {
    const title = escapeHtml(`${params.messages.title} — ${params.report.rootName}`);
    const html = `<!doctype html>
<html lang="${params.messages.lang}">
<head>
  <meta charset="utf-8" />
  <title>${title}</title>
  <style>
    @page { margin: 12mm; size: landscape; }
    body { margin: 0; padding: 12px; background: #fff; font-family: system-ui, sans-serif; }
    svg { max-width: 100%; height: auto; display: block; }
  </style>
</head>
<body>${svg}</body>
</html>`;
    return { mimeType: 'text/html', data: html, filename: `${safeBase}-stats.html` };
  }

  throw new Error(`Unsupported export format: ${format}`);
}
