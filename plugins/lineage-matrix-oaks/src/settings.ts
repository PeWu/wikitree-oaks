/**
 * Settings schema definition, bounds, and parser for the Lineage Matrix plugin.
 */
import type { SettingsSchema, SettingsValues } from '@oaksjs/plugin';

export const MIN_GENERATIONS = 2;
export const MAX_GENERATIONS = 10;
export const DEFAULT_GENERATIONS = 5;

export interface PluginSettings {
  generations: number;
  showYears: boolean;
  compact: boolean;
}

/**
 * Builds the localized OAKS settings schema for generations count, life years, and row density.
 */
export function buildSettingsSchema(locale: string): SettingsSchema {
  const isPl = locale.toLowerCase().startsWith('pl');
  return {
    sections: [
      {
        id: 'matrix',
        title: isPl ? 'Macierz potomków' : 'Lineage Matrix',
        fields: [
          {
            key: 'generations',
            type: 'select',
            label: isPl ? 'Liczba pokoleń' : 'Generations',
            description: isPl
              ? 'Liczba pokoleń potomków w macierzy (2–10).'
              : 'Number of descendant generations to include in the matrix (2–10).',
            default: String(DEFAULT_GENERATIONS),
            options: Array.from({ length: MAX_GENERATIONS - MIN_GENERATIONS + 1 }, (_, i) => {
              const n = String(MIN_GENERATIONS + i);
              return { value: n, label: n };
            }),
          },
          {
            key: 'showYears',
            type: 'boolean',
            label: isPl ? 'Pokaż lata życia' : 'Show life years',
            description: isPl
              ? 'Wyświetla lata urodzenia i śmierci obok nazwiska.'
              : 'Display compact birth–death years next to each person.',
            default: true,
          },
          {
            key: 'compact',
            type: 'boolean',
            label: isPl ? 'Tryb kompaktowy' : 'Compact rows',
            description: isPl
              ? 'Mniejsza wysokość wierszy dla rozbudowanych drzew.'
              : 'Use denser row height for large multi-generation trees.',
            default: false,
          },
        ],
      },
    ],
  };
}

/**
 * Parses and validates raw OAKS settings values into a typed `PluginSettings` object.
 */
export function parseSettings(raw: SettingsValues | undefined): PluginSettings {
  const genRaw = Number(raw?.generations ?? DEFAULT_GENERATIONS);
  const generations =
    Number.isInteger(genRaw) && genRaw >= MIN_GENERATIONS && genRaw <= MAX_GENERATIONS
      ? genRaw
      : DEFAULT_GENERATIONS;
  return {
    generations,
    showYears: raw?.showYears !== false,
    compact: raw?.compact === true,
  };
}
