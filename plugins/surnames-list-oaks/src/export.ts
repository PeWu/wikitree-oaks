import { annotateSvg, checkRasterSize } from 'wikitree-bridge';
/**
 * Standalone multi-line vector SVG, high-DPI PNG, and printable HTML export pipeline
 * for the Surnames List plugin.
 */
import type { ExportFormat, ExportOptions, ExportResult, ThemeMode } from '@oaksjs/plugin';
import { escapeHtml, escapeXml, svgToPngArrayBuffer } from '@oaksjs/plugin/helpers';
import type { SurnamesMessages } from './i18n.js';
import type { SurnamesModel, SurnameSlot } from './surnames-model.js';

export interface ExportSurnamesParams {
  model: SurnamesModel;
  notice?: string;
  rootOaksId: string | null;
  showUnknowns: boolean;
  theme: ThemeMode;
  messages: SurnamesMessages;
}

/**
 * Wraps surname slots onto centered lines that fit comfortably within `maxWidthPx`
 * so deep generations never overflow their column boxes.
 */
function wrapSurnameSlots(
  items: SurnameSlot[],
  fontSize: number,
  maxWidthPx: number,
): SurnameSlot[][] {
  if (items.length === 0) return [];
  const lines: SurnameSlot[][] = [];
  let current: SurnameSlot[] = [];
  let currentW = 0;
  const sepW = fontSize * 1.15;

  for (const item of items) {
    const charW = item.person ? fontSize * 0.62 : Math.min(fontSize, 12) * 0.62;
    const itemW = Math.max(24, item.surname.length * charW + 8);
    if (current.length > 0 && currentW + sepW + itemW > maxWidthPx) {
      lines.push(current);
      current = [item];
      currentW = itemW;
    } else {
      currentW += (current.length > 0 ? sepW : 0) + itemW;
      current.push(item);
    }
  }
  if (current.length > 0) lines.push(current);
  return lines;
}

/**
 * Renders the ancestor surnames matrix as a crisp standalone vector SVG with proper
 * multi-line wrapping, generation labels, and first-occurrence bold emphasis.
 */
export function renderSurnamesToSvg(
  model: SurnamesModel,
  showUnknowns: boolean,
  theme: ThemeMode,
  messages: SurnamesMessages,
  customTitle?: string,
  backgroundColor?: string,
): string {
  const isDark = theme === 'dark';
  const bg = backgroundColor ?? (isDark ? '#0f172a' : '#ffffff');
  const patBg = isDark ? '#1e2948' : '#eef2ff';
  const matBg = isDark ? '#3b1d2e' : '#fff1f2';
  const border = isDark ? '#334155' : '#cbd5e1';
  const text = isDark ? '#f1f5f9' : '#0f172a';
  const muted = isDark ? '#94a3b8' : '#475569';
  const patAccent = isDark ? '#93c5fd' : '#1d4ed8';
  const matAccent = isDark ? '#f9a8d4' : '#be185d';

  const pad = 20;
  const badgeColW = 54;
  const colW = 420;
  const gap = 14;
  const patX = pad + badgeColW + gap;
  const matX = patX + colW + gap;
  const width = matX + colW + pad;
  const fontSizeForGen = (g: number) => Math.max(12, 26 - g * 2.5);

  const visibleSlots = (slots: SurnameSlot[]) =>
    showUnknowns ? slots : slots.filter((s) => s.person !== null);

  const rowLayouts = model.rows.map((row) => {
    const fs = fontSizeForGen(row.generation);
    const lineH = Math.round(fs * 1.45);
    const patLines = wrapSurnameSlots(visibleSlots(row.paternal), fs, colW - 24);
    const matLines = wrapSurnameSlots(visibleSlots(row.maternal), fs, colW - 24);
    const maxLines = Math.max(patLines.length, matLines.length, 1);
    const height = Math.max(46, maxLines * lineH + 22);
    return { row, fs, lineH, patLines, matLines, height };
  });

  const rootBoxY = 56;
  const rootBoxH = 54;
  const colHeaderY = rootBoxY + rootBoxH + 14;
  const rowsStartY = colHeaderY + 26;
  const totalHeight = rowsStartY + rowLayouts.reduce((a, b) => a + b.height + 10, 0) + pad;

  const heading = customTitle || messages.heading(model.rootName);
  const summary = messages.summary(model.uniqueSurnames.length, model.knownCount);

  const parts: string[] = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${totalHeight}" viewBox="0 0 ${width} ${totalHeight}">`,
    `<rect width="100%" height="100%" fill="${bg}"/>`,
    `<text x="${pad}" y="${pad + 18}" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="16" font-weight="700" fill="${text}">${escapeXml(heading)}</text>`,
    `<text x="${width - pad}" y="${pad + 18}" text-anchor="end" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="12" fill="${muted}">${escapeXml(summary)}</text>`,
    `<rect x="${pad}" y="${rootBoxY}" width="${width - pad * 2}" height="${rootBoxH}" rx="8" fill="${isDark ? '#1e293b' : '#f8fafc'}" stroke="${border}"/>`,
    `<text x="${width / 2}" y="${rootBoxY + 36}" text-anchor="middle" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="28" font-weight="800" fill="${text}">${escapeXml(model.rootSlot.surname)}</text>`,
    `<text x="${patX + colW / 2}" y="${colHeaderY + 16}" text-anchor="middle" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="12" font-weight="700" fill="${patAccent}">${escapeXml(messages.paternal.toUpperCase())}</text>`,
    `<text x="${matX + colW / 2}" y="${colHeaderY + 16}" text-anchor="middle" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="12" font-weight="700" fill="${matAccent}">${escapeXml(messages.maternal.toUpperCase())}</text>`,
  ];

  let y = rowsStartY;
  for (const { row, fs, lineH, patLines, matLines, height } of rowLayouts) {
    parts.push(
      `<text x="${pad + badgeColW / 2}" y="${y + height / 2 + 4}" text-anchor="middle" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="11" font-weight="700" fill="${muted}">${escapeXml(messages.genLabel(row.generation).toUpperCase())}</text>`,
      `<rect x="${patX}" y="${y}" width="${colW}" height="${height}" rx="6" fill="${patBg}" stroke="${border}" stroke-width="0.75"/>`,
      `<rect x="${matX}" y="${y}" width="${colW}" height="${height}" rx="6" fill="${matBg}" stroke="${border}" stroke-width="0.75"/>`,
    );

    const drawSide = (lines: SurnameSlot[][], startX: number, accent: string) => {
      if (lines.length === 0) {
        parts.push(
          `<text x="${startX + colW / 2}" y="${y + height / 2 + 4}" text-anchor="middle" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="13" fill="${muted}">—</text>`,
        );
        return;
      }
      const blockH = lines.length * lineH;
      const firstBaseline = y + (height - blockH) / 2 + fs * 0.88;
      lines.forEach((line, lineIdx) => {
        const ly = firstBaseline + lineIdx * lineH;
        const tspans = line
          .map((slot, slotIdx) => {
            const sep =
              slotIdx > 0
                ? `<tspan font-size="${Math.max(11, fs - 2)}" font-weight="400" fill="${muted}" fill-opacity="0.6">  ·  </tspan>`
                : '';
            if (!slot.person) {
              return `${sep}<tspan font-size="12" font-weight="400" fill="${muted}" fill-opacity="0.6">[?]</tspan>`;
            }
            const weight = slot.isNew ? '800' : '400';
            const opacity = slot.isNew ? '1' : '0.72';
            return `${sep}<tspan font-size="${fs}" font-weight="${weight}" fill="${accent}" fill-opacity="${opacity}">${escapeXml(slot.surname)}</tspan>`;
          })
          .join('');
        parts.push(
          `<text x="${startX + colW / 2}" y="${ly}" text-anchor="middle" font-family="system-ui,-apple-system,Segoe UI,sans-serif">${tspans}</text>`,
        );
      });
    };

    drawSide(patLines, patX, patAccent);
    drawSide(matLines, matX, matAccent);
    y += height + 10;
  }

  parts.push('</svg>');
  return parts.join('');
}

/**
 * Exports the current Surnames List as `'svg'`, `'png'`, or `'print-html'`.
 * Print output defaults to light theme on `#ffffff` paper for crisp printing.
 */
export async function exportSurnamesList(
  params: ExportSurnamesParams,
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

  const chart = renderSurnamesToSvg(
    params.model,
    params.showUnknowns,
    exportTheme,
    params.messages,
    typeof options?.title === 'string' ? options.title : undefined,
    bgColor,
  );
  const svg = annotateSvg(chart, params.notice);
  const safeBase = (params.rootOaksId || 'surnames').replace(/[^a-zA-Z0-9_-]+/g, '_');

  if (format === 'svg') {
    return { mimeType: 'image/svg+xml', data: svg, filename: `${safeBase}-surnames.svg` };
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
    return { mimeType: 'image/png', data, filename: `${safeBase}-surnames.png` };
  }

  if (format === 'print-html') {
    const title = escapeHtml(params.messages.heading(params.model.rootName));
    const html = `<!doctype html>
<html lang="${params.messages.lang}">
<head>
  <meta charset="utf-8" />
  <title>${title}</title>
  <style>
    @page { margin: 12mm; }
    body { margin: 0; padding: 12px; background: #fff; font-family: system-ui, sans-serif; }
    svg { max-width: 100%; height: auto; display: block; margin: 0 auto; }
  </style>
</head>
<body>${svg}</body>
</html>`;
    return { mimeType: 'text/html', data: html, filename: `${safeBase}-surnames.html` };
  }

  throw new Error(`Unsupported export format: ${format}`);
}
