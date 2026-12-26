import { escapeXml } from '@oaksjs/plugin/helpers';
import type { NormalizedWikiTreePerson } from 'wikitree-bridge';
import type { XTreeMessages } from './i18n.js';

export type XTreeMode = 'probability' | 'random';

export interface ChromosomeSegment {
  start: number; // 0..1
  end: number; // 0..1
  color: string;
  sourceAhnen: number;
}

export interface XTreeNode {
  ahnen: number;
  generation: number; // 0 = root, 1 = parents, ...
  isFemale: boolean;
  person: NormalizedWikiTreePerson | null;
  oaksId: string | null;
  firstName: string;
  lastName: string;
  displayName: string;
  x: number;
  y: number;
  chr1: ChromosomeSegment[];
  chr2: ChromosomeSegment[];
  recombinationPoints: number[]; // 0..1 points on maternal source
  fatherAhnen: number | null;
  motherAhnen: number | null;
}

export interface XTreeEdge {
  fromAhnen: number; // parent
  toAhnen: number; // child
  kind: 'maternal' | 'paternal';
}

export interface XTreeLayout {
  rootName: string;
  rootIsFemale: boolean;
  mode: XTreeMode;
  generationsRendered: number;
  nodes: XTreeNode[];
  nodesByAhnen: Map<number, XTreeNode>;
  edges: XTreeEdge[];
  width: number;
  height: number;
}

// Accessible, vibrant, distinct chromosome palette (inspired by XTreeView ChromoColoursArray)
const CHROMO_PALETTE = [
  '#3b82f6',
  '#ec4899',
  '#10b981',
  '#f59e0b',
  '#8b5cf6',
  '#06b6d4',
  '#ef4444',
  '#84cc16',
  '#f97316',
  '#6366f1',
  '#14b8a6',
  '#d946ef',
  '#eab308',
  '#0ea5e9',
  '#22c55e',
  '#e11d48',
  '#a855f7',
  '#2dd4bf',
  '#fb923c',
  '#60a5fa',
  '#f472b6',
  '#34d399',
  '#facc15',
  '#a78bfa',
] as const;

const CHROMO_PALETTE_PAIR = [
  '#93c5fd',
  '#f9a8d4',
  '#6ee7b7',
  '#fcd34d',
  '#c4b5fd',
  '#67e8f9',
  '#fca5a5',
  '#bef264',
  '#fdba74',
  '#a5b4fc',
  '#5eead4',
  '#f0abfc',
  '#fef08a',
  '#7dd3fc',
  '#86efac',
  '#fda4af',
  '#d8b4fe',
  '#99f6e4',
  '#fed7aa',
  '#bfdbfe',
  '#fbcfe8',
  '#a7f3d0',
  '#fef9c3',
  '#ddd6fe',
] as const;

/**
 * Generates the exact biological X-chromosome Ahnentafel set up to `maxGenerations`.
 * - Males (root male or even Ahnentafel >= 2) only inherit X from their mother (2n + 1).
 * - Females (root female or odd Ahnentafel >= 3) inherit X from both father (2n) and mother (2n + 1).
 */
export function buildValidXAhnenNumbers(rootIsFemale: boolean, maxGenerations: number): number[] {
  const limit = 2 ** Math.max(1, maxGenerations);
  const valid = new Set<number>([1]);

  const walk = (ahnen: number) => {
    if (ahnen >= limit) return;
    valid.add(ahnen);
    const isFemale = ahnen === 1 ? rootIsFemale : ahnen % 2 === 1;
    const mother = 2 * ahnen + 1;
    const father = 2 * ahnen;
    if (isFemale && father < limit) {
      walk(father);
    }
    if (mother < limit) {
      walk(mother);
    }
  };

  walk(1);
  return [...valid].sort((a, b) => a - b);
}

function sliceChromosome(
  segments: ChromosomeSegment[],
  from: number,
  to: number,
): ChromosomeSegment[] {
  const out: ChromosomeSegment[] = [];
  for (const seg of segments) {
    const s = Math.max(seg.start, from);
    const e = Math.min(seg.end, to);
    if (e - s > 1e-6) {
      out.push({ start: s, end: e, color: seg.color, sourceAhnen: seg.sourceAhnen });
    }
  }
  return out;
}

function mergeAdjacentSegments(segments: ChromosomeSegment[]): ChromosomeSegment[] {
  const out: ChromosomeSegment[] = [];
  for (const seg of segments) {
    const prev = out[out.length - 1];
    if (
      prev &&
      prev.color === seg.color &&
      prev.sourceAhnen === seg.sourceAhnen &&
      Math.abs(prev.end - seg.start) < 1e-6
    ) {
      prev.end = seg.end;
    } else {
      out.push({ ...seg });
    }
  }
  return out;
}

function createSeededRng(seed: number): () => number {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

export function recombineChromosomes(
  chrA: ChromosomeSegment[],
  chrB: ChromosomeSegment[],
  mode: XTreeMode,
  rng: () => number,
): { segments: ChromosomeSegment[]; breakpoints: number[] } {
  if (mode === 'probability') {
    const left = chrA.map((seg) => ({
      ...seg,
      start: seg.start / 2,
      end: seg.end / 2,
    }));
    const right = chrB.map((seg) => ({
      ...seg,
      start: 0.5 + seg.start / 2,
      end: 0.5 + seg.end / 2,
    }));
    return {
      segments: mergeAdjacentSegments([...left, ...right]),
      breakpoints: [],
    };
  }

  // Random biological crossover simulation (faithful to XTreeView.js)
  const roll = rng() * 100;
  if (roll > 93) {
    return { segments: chrA.map((s) => ({ ...s })), breakpoints: [] };
  }
  if (roll > 86) {
    return { segments: chrB.map((s) => ({ ...s })), breakpoints: [] };
  }

  let useFirst = rng() < 0.5;
  const cuts: number[] = [];
  let cursor = 0;
  const maxStep = 4 + Math.floor(roll / 12);
  while (cursor < 14) {
    const next = cursor + Math.round(2 + maxStep * rng());
    if (next >= 15) break;
    cuts.push(next / 16);
    cursor = next;
  }
  if (cuts.length === 0) {
    cuts.push(0.5);
  }

  const intervals = [0, ...cuts, 1];
  const combined: ChromosomeSegment[] = [];
  for (let i = 0; i < intervals.length - 1; i++) {
    const from = intervals[i]!;
    const to = intervals[i + 1]!;
    const src = useFirst ? chrA : chrB;
    combined.push(...sliceChromosome(src, from, to));
    useFirst = !useFirst;
  }

  return {
    segments: mergeAdjacentSegments(combined),
    breakpoints: cuts,
  };
}

export interface BuildXTreeOptions {
  people: ReadonlyMap<number, NormalizedWikiTreePerson>;
  rootNumericId: number;
  maxGenerations: number;
  mode: XTreeMode;
  showUnknowns: boolean;
  seed: number;
  unknownLabel: string;
}

export const NODE_WIDTH = 136;
export const NODE_GAP_X = 16;
export const ROW_STEP_Y = 96;
export const BAR_WIDTH = 120;
export const BAR_HEIGHT = 10;

export function buildXTreeLayout(options: BuildXTreeOptions): XTreeLayout {
  const { people, rootNumericId, maxGenerations, mode, showUnknowns, seed, unknownLabel } = options;
  const root = people.get(rootNumericId) ?? null;
  if (root?.Gender !== 'Female' && root?.Gender !== 'Male')
    throw new Error('Unsupported X inheritance scenario');
  const rootIsFemale = root.Gender === 'Female';
  const rng = createSeededRng(seed);

  // Build Ahnentafel map (ahnen -> person)
  const ahnenToPerson = new Map<number, NormalizedWikiTreePerson>();
  if (root) {
    ahnenToPerson.set(1, root);
    const limit = 2 ** maxGenerations;
    for (let a = 1; a < limit / 2; a++) {
      const p = ahnenToPerson.get(a);
      if (!p) continue;
      if (
        (!p.FatherPedigree || p.FatherPedigree === 'birth') &&
        p.Father > 0 &&
        people.has(p.Father)
      ) {
        ahnenToPerson.set(2 * a, people.get(p.Father)!);
      }
      if (
        (!p.MotherPedigree || p.MotherPedigree === 'birth') &&
        p.Mother > 0 &&
        people.has(p.Mother)
      ) {
        ahnenToPerson.set(2 * a + 1, people.get(p.Mother)!);
      }
    }
  }

  const validAhnens = buildValidXAhnenNumbers(rootIsFemale, maxGenerations);

  // Determine deepest generation that actually has at least one known person
  let maxKnownGen = 0;
  for (const ahnen of validAhnens) {
    if (ahnenToPerson.has(ahnen)) {
      maxKnownGen = Math.max(maxKnownGen, Math.floor(Math.log2(ahnen)));
    }
  }
  const generationsRendered = showUnknowns
    ? Math.min(maxGenerations, Math.max(1, maxKnownGen + 1))
    : Math.max(1, maxKnownGen + 1);

  const byGen: number[][] = Array.from({ length: generationsRendered }, () => []);
  for (const ahnen of validAhnens) {
    const gen = Math.floor(Math.log2(ahnen));
    if (gen >= generationsRendered) continue;
    if (!showUnknowns && ahnen > 1 && !ahnenToPerson.has(ahnen)) continue;
    byGen[gen]!.push(ahnen);
  }

  // Create nodes with base colors
  const nodesByAhnen = new Map<number, XTreeNode>();
  let colorIdx = 0;

  for (let gen = 0; gen < generationsRendered; gen++) {
    for (const ahnen of byGen[gen]!) {
      const person = ahnenToPerson.get(ahnen) ?? null;
      const isFemale = ahnen === 1 ? rootIsFemale : ahnen % 2 === 1;
      const isKnown = person !== null;
      const c1 = isKnown ? CHROMO_PALETTE[colorIdx % CHROMO_PALETTE.length]! : '#94a3b8';
      const c2 = isKnown ? CHROMO_PALETTE_PAIR[colorIdx % CHROMO_PALETTE_PAIR.length]! : '#cbd5e1';
      if (isKnown) colorIdx++;

      const firstName = person
        ? person.FirstName || person.RealName || person.ShortName || person.Name
        : unknownLabel;
      const lastName = person ? person.LastNameAtBirth || person.LastNameCurrent || '' : '';
      const displayName = person
        ? person.ShortName || person.LongNamePrivate || person.Name
        : unknownLabel;

      nodesByAhnen.set(ahnen, {
        ahnen,
        generation: gen,
        isFemale,
        person,
        oaksId: person ? person.Name || String(person.Id) : null,
        firstName,
        lastName,
        displayName,
        x: 0,
        y: 0,
        chr1: [{ start: 0, end: 1, color: c1, sourceAhnen: ahnen }],
        chr2: isFemale ? [{ start: 0, end: 1, color: c2, sourceAhnen: ahnen }] : [],
        recombinationPoints: [],
        fatherAhnen: null,
        motherAhnen: null,
      });
    }
  }

  // Propagate chromosomes downward from oldest generation to root (gen 0)
  const edges: XTreeEdge[] = [];
  for (let gen = generationsRendered - 1; gen >= 0; gen--) {
    for (const ahnen of byGen[gen]!) {
      const node = nodesByAhnen.get(ahnen)!;
      const mother = nodesByAhnen.get(2 * ahnen + 1);
      const father = node.isFemale ? nodesByAhnen.get(2 * ahnen) : undefined;

      if (mother) {
        node.motherAhnen = mother.ahnen;
        edges.push({ fromAhnen: mother.ahnen, toAhnen: node.ahnen, kind: 'maternal' });
        const recombined = recombineChromosomes(mother.chr1, mother.chr2, mode, rng);
        node.chr1 = recombined.segments;
        mother.recombinationPoints = recombined.breakpoints;
      }
      if (father && node.isFemale) {
        node.fatherAhnen = father.ahnen;
        edges.push({ fromAhnen: father.ahnen, toAhnen: node.ahnen, kind: 'paternal' });
        node.chr2 = father.chr1.map((s) => ({ ...s }));
      }
    }
  }

  // Compute crisp non-overlapping coordinates (oldest gen at top, root at bottom)
  const padX = 28;
  const padTop = 30;
  const maxRowCount = Math.max(1, ...byGen.map((g) => g.length));
  const contentWidth = maxRowCount * NODE_WIDTH + Math.max(0, maxRowCount - 1) * NODE_GAP_X;
  const width = Math.max(460, contentWidth + padX * 2);
  const height = padTop + generationsRendered * ROW_STEP_Y + 24;

  // Place top row evenly, then center children below parents while resolving any collisions
  for (let gen = generationsRendered - 1; gen >= 0; gen--) {
    const row = byGen[gen]!;
    const y = padTop + (generationsRendered - 1 - gen) * ROW_STEP_Y;
    const rowWidth = row.length * NODE_WIDTH + Math.max(0, row.length - 1) * NODE_GAP_X;
    const startX = (width - rowWidth) / 2;

    row.forEach((ahnen, idx) => {
      const node = nodesByAhnen.get(ahnen)!;
      node.y = y;

      const father = node.fatherAhnen ? nodesByAhnen.get(node.fatherAhnen) : undefined;
      const mother = node.motherAhnen ? nodesByAhnen.get(node.motherAhnen) : undefined;
      if (father && mother) {
        node.x = (father.x + mother.x) / 2;
      } else if (mother) {
        node.x = mother.x;
      } else if (father) {
        node.x = father.x;
      } else {
        node.x = startX + idx * (NODE_WIDTH + NODE_GAP_X);
      }
    });

    // Collision resolution pass (ensure minimum horizontal separation)
    const minStep = NODE_WIDTH + NODE_GAP_X;
    for (let i = 1; i < row.length; i++) {
      const prev = nodesByAhnen.get(row[i - 1]!)!;
      const curr = nodesByAhnen.get(row[i]!)!;
      if (curr.x < prev.x + minStep) {
        curr.x = prev.x + minStep;
      }
    }
    // Re-center row if pushed beyond right margin
    if (row.length > 0) {
      const firstX = nodesByAhnen.get(row[0]!)!.x;
      const lastX = nodesByAhnen.get(row[row.length - 1]!)!.x + NODE_WIDTH;
      if (lastX > width - padX || firstX < padX) {
        const span = lastX - firstX;
        const shift = (width - span) / 2 - firstX;
        for (const ahnen of row) {
          nodesByAhnen.get(ahnen)!.x += shift;
        }
      }
    }
  }

  return {
    rootName: root?.ShortName || root?.LongNamePrivate || root?.Name || String(rootNumericId),
    rootIsFemale,
    mode,
    generationsRendered,
    nodes: [...nodesByAhnen.values()],
    nodesByAhnen,
    edges,
    width,
    height,
  };
}

/** A segment travels from its source slot toward the root, stopping at its target. */
export function segmentPath(source: number, target: number): number[] {
  const path: number[] = [];
  while (source >= target && target > 0) {
    path.push(source);
    if (source === target) return path;
    source = Math.floor(source / 2);
  }
  return [];
}

export function renderXTreeToSvg(
  layout: XTreeLayout,
  theme: 'light' | 'dark',
  messages: XTreeMessages,
  options: { standalone?: boolean; title?: string; selectedOaksId?: string | null } = {},
): string {
  const isDark = theme === 'dark';
  const bg = isDark ? '#0f172a' : '#ffffff';
  const cardBg = isDark ? '#1e293b' : '#f8fafc';
  const cardBorder = isDark ? '#475569' : '#cbd5e1';
  const selBorder = isDark ? '#60a5fa' : '#2563eb';
  const text = isDark ? '#f1f5f9' : '#0f172a';
  const muted = isDark ? '#94a3b8' : '#64748b';
  const matEdge = isDark ? '#f472b6' : '#db2777';
  const patEdge = isDark ? '#60a5fa' : '#2563eb';
  const barStroke = isDark ? '#0f172a' : '#1e293b';

  const headerOffset = options.standalone ? 42 : 0;
  const standaloneTitle = options.standalone
    ? options.title ||
      (layout.mode === 'probability'
        ? messages.headingProbability(layout.rootName)
        : messages.headingRandom(layout.rootName))
    : '';
  const minTitleW = options.standalone ? Math.ceil(standaloneTitle.length * 8.8 + 48) : 0;
  const totalW = Math.max(layout.width, minTitleW);
  const treeOffsetX = Math.round((totalW - layout.width) / 2);
  const totalH = layout.height + headerOffset;

  const parts: string[] = [
    `<svg xmlns="http://www.w3.org/2000/svg" class="xt-svg" width="${totalW}" height="${totalH}" viewBox="0 0 ${totalW} ${totalH}">`,
  ];

  if (options.standalone) {
    parts.push(
      `<rect width="100%" height="100%" fill="${bg}"/>`,
      `<text x="${(totalW / 2).toFixed(1)}" y="28" text-anchor="middle" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="15" font-weight="700" fill="${text}">${escapeXml(standaloneTitle)}</text>`,
    );
  }

  parts.push(`<g transform="translate(${treeOffsetX}, ${headerOffset})">`);

  // Edges
  for (const edge of layout.edges) {
    const parent = layout.nodesByAhnen.get(edge.fromAhnen);
    const child = layout.nodesByAhnen.get(edge.toAhnen);
    if (!parent || !child) continue;
    const x1 = parent.x + NODE_WIDTH / 2;
    const y1 = parent.y + (parent.isFemale ? 64 : 50);
    const x2 = child.x + NODE_WIDTH / 2;
    const y2 = child.y;
    const midY = (y1 + y2) / 2;
    const stroke = edge.kind === 'maternal' ? matEdge : patEdge;
    parts.push(
      `<path d="M ${x1} ${y1} C ${x1} ${midY}, ${x2} ${midY}, ${x2} ${y2}" fill="none" stroke="${stroke}" stroke-width="2" stroke-opacity="0.75"/>`,
    );
  }

  // Nodes
  for (const node of layout.nodes) {
    const isSelected = Boolean(options.selectedOaksId && node.oaksId === options.selectedOaksId);
    const cardH = node.isFemale ? 64 : 50;
    const isKnown = node.person !== null;
    const stroke = isSelected ? selBorder : cardBorder;
    const strokeW = isSelected ? 2.2 : 1;

    parts.push(
      `<g ${!options.standalone && isKnown ? `role="button" tabindex="${node.ahnen === 1 ? 0 : -1}" aria-label="${escapeXml(node.displayName)}"` : ''} class="xt-node${isKnown ? ' is-known' : ' is-unknown'}${isSelected ? ' is-selected' : ''}" data-ahnen="${node.ahnen}"${node.oaksId ? ` data-oaks-id="${escapeXml(node.oaksId)}"` : ''} transform="translate(${node.x}, ${node.y})">`,
      `<rect x="0" y="0" width="${NODE_WIDTH}" height="${cardH}" rx="7" fill="${cardBg}" stroke="${stroke}" stroke-width="${strokeW}"/>`,
      `<text x="8" y="16" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="11.5" font-weight="700" fill="${isKnown ? text : muted}">${escapeXml(truncate(node.firstName, 17))}</text>`,
      `<text x="8" y="29" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="10.5" fill="${muted}">${escapeXml(truncate(node.lastName, 19))}</text>`,
    );

    // Chromosome bar 1 (maternal / single X)
    const barX = 8;
    const bar1Y = 35;
    for (const seg of node.chr1) {
      const sx = barX + seg.start * BAR_WIDTH;
      const sw = Math.max(1, (seg.end - seg.start) * BAR_WIDTH);
      parts.push(
        `<rect class="xt-seg" data-source-ahnen="${seg.sourceAhnen}" data-path="${segmentPath(seg.sourceAhnen, node.ahnen).join(' ')}" x="${sx.toFixed(1)}" y="${bar1Y}" width="${sw.toFixed(1)}" height="${BAR_HEIGHT}" fill="${seg.color}" stroke="${barStroke}" stroke-width="0.6"/>`,
      );
    }

    // Chromosome bar 2 (paternal X for females)
    if (node.isFemale && node.chr2.length > 0) {
      const bar2Y = 49;
      for (const seg of node.chr2) {
        const sx = barX + seg.start * BAR_WIDTH;
        const sw = Math.max(1, (seg.end - seg.start) * BAR_WIDTH);
        parts.push(
          `<rect class="xt-seg" data-source-ahnen="${seg.sourceAhnen}" data-path="${segmentPath(seg.sourceAhnen, node.ahnen).join(' ')}" x="${sx.toFixed(1)}" y="${bar2Y}" width="${sw.toFixed(1)}" height="${BAR_HEIGHT}" fill="${seg.color}" stroke="${barStroke}" stroke-width="0.6"/>`,
        );
      }
    }

    // Recombination crossover ticks (random simulation mode)
    if (layout.mode === 'random' && node.recombinationPoints.length > 0) {
      for (const pt of node.recombinationPoints) {
        const rx = barX + pt * BAR_WIDTH;
        parts.push(
          `<line x1="${rx.toFixed(1)}" y1="${bar1Y - 2}" x2="${rx.toFixed(1)}" y2="${bar1Y + BAR_HEIGHT + 16}" stroke="#ef4444" stroke-width="1.6"/>`,
        );
      }
    }

    parts.push('</g>');
  }

  parts.push('</g></svg>');
  return parts.join('');
}

export type XTreeArrowKey = 'ArrowUp' | 'ArrowDown' | 'ArrowLeft' | 'ArrowRight';

/**
 * Finds the nearest known node in the visual direction of an arrow key.
 * Root is rendered at the bottom (largest `y`) and ancestors toward the top (smallest `y`).
 */
export function findNextXTreeNode(
  nodes: readonly XTreeNode[],
  currentAhnen: number,
  key: XTreeArrowKey,
): XTreeNode | null {
  const known = nodes.filter((n) => n.person !== null);
  const current = known.find((n) => n.ahnen === currentAhnen);
  if (!current) return null;

  if (key === 'ArrowLeft' || key === 'ArrowRight') {
    const candidates = known.filter(
      (n) => n.y === current.y && (key === 'ArrowLeft' ? n.x < current.x : n.x > current.x),
    );
    if (candidates.length === 0) return null;
    candidates.sort((a, b) => (key === 'ArrowLeft' ? b.x - a.x : a.x - b.x));
    return candidates[0]!;
  }

  const candidates = known.filter((n) => (key === 'ArrowUp' ? n.y < current.y : n.y > current.y));
  if (candidates.length === 0) return null;
  candidates.sort((a, b) => {
    const dy = key === 'ArrowUp' ? b.y - a.y : a.y - b.y;
    if (dy !== 0) return dy;
    const dx = Math.abs(a.x - current.x) - Math.abs(b.x - current.x);
    return dx !== 0 ? dx : a.x - b.x;
  });
  return candidates[0]!;
}

function truncate(s: string, max: number): string {
  return s.length > max ? `${s.slice(0, max - 1)}…` : s;
}
