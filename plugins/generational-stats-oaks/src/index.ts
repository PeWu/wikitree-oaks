/*!
 * generational-stats-oaks — OAKS v1 Visualization Plugin (MIT License)
 * Ported from wikitree/wikitree-dynamic-tree (views/stats/stats.js & views/shared/Utils.js)
 * Original work: Copyright (c) 2022 Interesting.com Inc and WikiTree contributors
 * OAKS port: Copyright (c) 2026 Przemek Więch
 */
/// <reference types="@oaksjs/plugin/assets" />

import type { OaksPluginCallbacks } from '@oaksjs/plugin';
import { autoMountPlugin } from '@oaksjs/plugin/helpers';
import { StatsController } from './controller.js';
import { buildSettingsSchema } from './settings.js';

export function createStatsPluginCallbacks(): OaksPluginCallbacks<'wikitree'> {
  let controller: StatsController | null = null;

  return {
    onInit(init, ctx) {
      controller = new StatsController(init, ctx);
      controller.mount();
      return {
        settingsSchema: buildSettingsSchema(init.locale),
        supportedExports: ['svg', 'png', 'print-html'],
      };
    },
    // The SDK serializes notifications. Let a newer root abort in-flight data work.
    onRootPersonChange(personId) {
      void controller?.setRoot(personId);
    },
    onSelectedPersonChange(personId) {
      controller?.setSelected(personId);
    },
    onSettingsChange(settings) {
      void controller?.updateSettings(settings);
    },
    onThemeChange(theme) {
      controller?.setTheme(theme);
    },
    onLocaleChange(locale) {
      controller?.setLocale(locale);
    },
    async onExport(format, options) {
      if (!controller) throw new Error('Plugin not initialized');
      return controller.handleExport(format, options);
    },
    onDestroy() {
      controller?.destroy();
      controller = null;
    },
  };
}
autoMountPlugin(createStatsPluginCallbacks);
