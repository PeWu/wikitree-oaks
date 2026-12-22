/**
 * Host settings schema and parsing for `x-chromosome-tree-oaks`.
 */

import type { SettingsSchema, SettingsValues } from '@oaksjs/plugin';
import type { XTreeMode } from './xtree-model.js';

export const MIN_GEN = 2;
export const MAX_GEN = 7;
export const DEFAULT_GEN = 5;

/** Resolved plugin configuration driven by the OAKS host settings panel. */
export interface PluginSettings {
  mode: XTreeMode;
  generations: number;
  showUnknowns: boolean;
}

/** Builds the localized OAKS settings schema for X-Chromosome Tree. */
export function buildSettingsSchema(locale: string): SettingsSchema {
  const isPl = locale.toLowerCase().startsWith('pl');
  return {
    sections: [
      {
        id: 'xtree',
        title: isPl ? 'Drzewo chromosomu X' : 'X-Chromosome Tree',
        fields: [
          {
            key: 'mode',
            type: 'select',
            label: isPl ? 'Tryb' : 'Mode',
            default: 'probability',
            options: [
              {
                value: 'probability',
                label: isPl ? 'Drzewo prawdopodobieństwa' : 'Probability tree',
              },
              { value: 'random', label: isPl ? 'Symulacja losowa' : 'Random simulation' },
            ],
          },
          {
            key: 'generations',
            type: 'number',
            label: isPl ? 'Pokolenia' : 'Generations',
            default: DEFAULT_GEN,
            min: MIN_GEN,
            max: MAX_GEN,
            step: 1,
          },
          {
            key: 'showUnknowns',
            type: 'boolean',
            label: isPl ? 'Pokaż nieznane miejsca' : 'Show unknown ancestor slots',
            default: false,
          },
        ],
      },
    ],
  };
}

/** Parses raw OAKS `SettingsValues` into validated `PluginSettings`. */
export function parseSettings(raw: SettingsValues | undefined): PluginSettings {
  const g = Number(raw?.generations ?? DEFAULT_GEN);
  return {
    mode: raw?.mode === 'random' ? 'random' : 'probability',
    generations: Number.isInteger(g) && g >= MIN_GEN && g <= MAX_GEN ? g : DEFAULT_GEN,
    showUnknowns: raw?.showUnknowns === true,
  };
}
