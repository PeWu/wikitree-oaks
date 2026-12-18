/*!
 * lineage-matrix-oaks — OAKS v1 Visualization Plugin (MIT License)
 * Ported from wikitree/wikitree-dynamic-tree (views/lineageMatrix/LineageMatrixView.js)
 * Original work: Copyright (c) 2022 Interesting.com Inc and WikiTree contributors
 * OAKS port: Copyright (c) 2026 Przemek Więch
 */
/// <reference types="@oaksjs/plugin/assets" />

import { createPlugin } from '@oaksjs/plugin';
import { LineageMatrixController } from './controller.js';
import { buildSettingsSchema } from './settings.js';

let controller: LineageMatrixController | null = null;

createPlugin<'wikitree'>({
  async onInit(init, ctx) {
    controller = new LineageMatrixController(init, ctx);
    await controller.mount();
    return {
      settingsSchema: buildSettingsSchema(init.locale),
      supportedExports: ['svg', 'png', 'print-html'],
    };
  },

  async onRootPersonChange(personId) {
    await controller?.setRoot(personId);
  },

  onSelectedPersonChange(personId) {
    controller?.setSelected(personId);
  },

  async onSettingsChange(settings) {
    await controller?.updateSettings(settings);
  },

  onThemeChange(theme) {
    controller?.setTheme(theme);
  },

  onLocaleChange(locale) {
    controller?.setLocale(locale);
  },

  async onExport(format, options) {
    if (!controller) {
      throw new Error('Plugin not initialized');
    }
    return controller.handleExport(format, options);
  },

  onDestroy() {
    controller?.destroy();
    controller = null;
  },
});
