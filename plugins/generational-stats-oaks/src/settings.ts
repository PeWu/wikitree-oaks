/**
 * Settings schema definition, bounds, and parser for Generational Statistics.
 */
import type { SettingsSchema, SettingsValues } from '@oaksjs/plugin';
import { getMessages } from './i18n.js';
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
  const m = getMessages(locale);
  return {
    sections: [
      {
        id: 'stats',
        title: m.title,
        fields: [
          {
            key: 'mode',
            type: 'select',
            label: m.settingsMode,
            default: 'ancestors',
            options: [
              { value: 'ancestors', label: m.ancestors },
              { value: 'descendants', label: m.descendants },
            ],
          },
          {
            key: 'generations',
            type: 'number',
            label: m.settingsMaxGenerations,
            default: DEFAULT_GEN,
            min: MIN_GEN,
            max: MAX_GEN,
            step: 1,
          },
          {
            key: 'gender',
            type: 'select',
            label: m.settingsGender,
            default: '',
            options: [
              { value: '', label: m.settingsGenderAll },
              { value: 'Male', label: m.settingsGenderMale },
              { value: 'Female', label: m.settingsGenderFemale },
            ],
          },
          {
            key: 'includeSiblings',
            type: 'boolean',
            label: m.settingsIncludeSiblings,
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
