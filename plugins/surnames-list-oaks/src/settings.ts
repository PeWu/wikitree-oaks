/**
 * Settings schema definition, bounds, and parser for the Surnames List plugin.
 */
import type { SettingsSchema, SettingsValues } from '@oaksjs/plugin';
import { getMessages } from './i18n.js';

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
  const m = getMessages(locale);
  return {
    sections: [
      {
        id: 'surnames',
        title: m.title,
        fields: [
          {
            key: 'generations',
            type: 'number',
            label: m.settingsGenerations,
            default: DEFAULT_GEN,
            min: MIN_GEN,
            max: MAX_GEN,
            step: 1,
          },
          {
            key: 'showUnknowns',
            type: 'boolean',
            label: m.settingsShowUnknowns,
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
