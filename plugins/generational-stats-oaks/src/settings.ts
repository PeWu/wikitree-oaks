/**
 * Settings schema definition, bounds, and parser for Generational Statistics.
 */
import type { SettingsSchema, SettingsValues } from '@oaksjs/plugin';
import type { GenderFilter, StatsMode } from './stats-model.js';

export const MIN_GEN = 2;
export const MAX_GEN = 10;
export const DEFAULT_GEN = 5;

export interface PluginSettings {
  mode: StatsMode;
  generations: number;
  gender: GenderFilter;
  includeSiblings: boolean;
}

/**
 * Builds the localized OAKS settings schema for mode, generation depth, gender filter,
 * and sibling inclusion.
 */
export function buildSettingsSchema(locale: string): SettingsSchema {
  const isPl = locale.toLowerCase().startsWith('pl');
  return {
    sections: [
      {
        id: 'stats',
        title: isPl ? 'Statystyki pokoleniowe' : 'Generational Statistics',
        fields: [
          {
            key: 'mode',
            type: 'select',
            label: isPl ? 'Tryb' : 'Mode',
            default: 'ancestors',
            options: [
              { value: 'ancestors', label: isPl ? 'Przodkowie' : 'Ancestors' },
              { value: 'descendants', label: isPl ? 'Potomkowie' : 'Descendants' },
            ],
          },
          {
            key: 'generations',
            type: 'select',
            label: isPl ? 'Maks. pokoleń' : 'Max Generations',
            default: String(DEFAULT_GEN),
            options: Array.from({ length: MAX_GEN - MIN_GEN + 1 }, (_, i) => {
              const v = String(MIN_GEN + i);
              return { value: v, label: v };
            }),
          },
          {
            key: 'gender',
            type: 'select',
            label: isPl ? 'Płeć' : 'Gender Filter',
            default: '',
            options: [
              { value: '', label: isPl ? 'Wszystkie' : 'All' },
              { value: 'Male', label: isPl ? 'Tylko mężczyźni' : 'Males only' },
              { value: 'Female', label: isPl ? 'Tylko kobiety' : 'Females only' },
            ],
          },
          {
            key: 'includeSiblings',
            type: 'boolean',
            label: isPl ? 'Uwzględnij rodzeństwo' : 'Include siblings (Ancestors)',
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
  const mode: StatsMode = raw?.mode === 'descendants' ? 'descendants' : 'ancestors';
  const genNum = Number(raw?.generations ?? DEFAULT_GEN);
  const generations =
    Number.isInteger(genNum) && genNum >= MIN_GEN && genNum <= MAX_GEN ? genNum : DEFAULT_GEN;
  const gender: GenderFilter = raw?.gender === 'Male' || raw?.gender === 'Female' ? raw.gender : '';
  return {
    mode,
    generations,
    gender,
    includeSiblings: raw?.includeSiblings === true,
  };
}
