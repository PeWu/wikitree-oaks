/**
 * Settings schema definition, bounds, and parser for the Surnames List plugin.
 */
import type { SettingsSchema, SettingsValues } from '@oaksjs/plugin';

export const MIN_GEN = 2;
export const MAX_GEN = 8;
export const DEFAULT_GEN = 6;

export interface PluginSettings {
  generations: number;
  showUnknowns: boolean;
}

/**
 * Builds the localized OAKS settings schema for ancestor generations and unknown placeholders.
 */
export function buildSettingsSchema(locale: string): SettingsSchema {
  const isPl = locale.toLowerCase().startsWith('pl');
  return {
    sections: [
      {
        id: 'surnames',
        title: isPl ? 'Nazwiska przodków' : 'Ancestor Surnames',
        fields: [
          {
            key: 'generations',
            type: 'select',
            label: isPl ? 'Pokolenia przodków' : 'Ancestor Generations',
            default: String(DEFAULT_GEN),
            options: Array.from({ length: MAX_GEN - MIN_GEN + 1 }, (_, i) => {
              const v = String(MIN_GEN + i);
              return { value: v, label: v };
            }),
          },
          {
            key: 'showUnknowns',
            type: 'boolean',
            label: isPl ? 'Pokaż nieznane [?]' : 'Show unknown [?] placeholders',
            default: true,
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
  const g = Number(raw?.generations ?? DEFAULT_GEN);
  return {
    generations: Number.isInteger(g) && g >= MIN_GEN && g <= MAX_GEN ? g : DEFAULT_GEN,
    showUnknowns: raw?.showUnknowns !== false,
  };
}
