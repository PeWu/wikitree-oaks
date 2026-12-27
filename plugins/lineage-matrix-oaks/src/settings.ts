/**
 * Settings schema definition, bounds, and parser for the Lineage Matrix plugin.
 */
import type { SettingsSchema, SettingsValues } from '@oaksjs/plugin';
import { getMessages } from './i18n.js';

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
  const m = getMessages(locale);
  return {
    sections: [
      {
        id: 'matrix',
        title: m.title,
        fields: [
          {
            key: 'generations',
            type: 'number',
            label: m.settingsGenerations,
            description: m.settingsGenerationsDesc,
            default: DEFAULT_GENERATIONS,
            min: MIN_GENERATIONS,
            max: MAX_GENERATIONS,
            step: 1,
          },
          {
            key: 'showYears',
            type: 'boolean',
            label: m.settingsShowYears,
            description: m.settingsShowYearsDesc,
            default: true,
          },
          {
            key: 'compact',
            type: 'boolean',
            label: m.settingsCompact,
            description: m.settingsCompactDesc,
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
