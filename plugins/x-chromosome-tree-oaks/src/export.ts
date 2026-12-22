import { annotateSvg, checkRasterSize } from 'wikitree-bridge';
/**
 * SVG, PNG, and printable HTML export helpers for `x-chromosome-tree-oaks`.
 */

import type { ExportFormat, ExportOptions, ExportResult, ThemeMode } from '@oaksjs/plugin';
import { escapeHtml, svgToPngArrayBuffer } from '@oaksjs/plugin/helpers';
import type { XTreeMessages } from './i18n.js';
import { renderXTreeToSvg, type XTreeLayout } from './xtree-model.js';

/** Exports the active X-Chromosome Tree layout as SVG, PNG, or printable HTML. */
export async function exportXTree(params: {
  layout: XTreeLayout | null;
  notice?: string;
  rootOaksId: string | null;
  theme: ThemeMode;
  messages: XTreeMessages;
  format: ExportFormat;
  options?: ExportOptions;
}): Promise<ExportResult> {
  const { layout, rootOaksId, theme, messages, format, options } = params;
  if (!layout) {
    throw new Error('No X-Chromosome Tree available to export.');
  }

  const exportTheme: ThemeMode = format === 'print-html' ? 'light' : theme;
  const chart = renderXTreeToSvg(layout, exportTheme, messages, {
    standalone: true,
    title: typeof options?.title === 'string' ? options.title : undefined,
  });
  const svg = annotateSvg(chart, params.notice);
  const safeBase = (rootOaksId || 'xtree').replace(/[^a-zA-Z0-9_-]+/g, '_');

  if (format === 'svg') {
    return { mimeType: 'image/svg+xml', data: svg, filename: `${safeBase}-xtree.svg` };
  }

  if (format === 'png') {
    const svgEl = new DOMParser().parseFromString(svg, 'image/svg+xml')
      .documentElement as unknown as SVGSVGElement;
    const scale = typeof options?.scale === 'number' && options.scale > 0 ? options.scale : 2;
    const backgroundColor =
      typeof options?.backgroundColor === 'string'
        ? options.backgroundColor
        : exportTheme === 'dark'
          ? '#0f172a'
          : '#ffffff';
    checkRasterSize(svgEl, scale);
    const data = await svgToPngArrayBuffer(svgEl, {
      scale,
      backgroundColor,
      inlineBlobImages: false,
    });
    return { mimeType: 'image/png', data, filename: `${safeBase}-xtree.png` };
  }

  if (format === 'print-html') {
    const heading =
      layout.mode === 'probability'
        ? messages.headingProbability(layout.rootName)
        : messages.headingRandom(layout.rootName);
    const html = `<!doctype html>
<html lang="${params.messages.lang}">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(heading)}</title>
  <style>
    @page { margin: 12mm; size: landscape; }
    body { margin: 0; padding: 12px; background: #fff; font-family: system-ui, sans-serif; }
    svg { max-width: 100%; height: auto; display: block; margin: 0 auto; }
  </style>
</head>
<body>${svg}</body>
</html>`;
    return { mimeType: 'text/html', data: html, filename: `${safeBase}-xtree.html` };
  }

  throw new Error(`Unsupported export format: ${format}`);
}
