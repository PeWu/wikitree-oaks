# Prompt: Port a WikiTree Visualization to `wikitree-oaks`

Use this prompt with an AI coding agent to port another view from [wikitree/wikitree-dynamic-tree](https://github.com/wikitree/wikitree-dynamic-tree) into `plugins/<plugin-id>` while reusing the shared `wikitree-bridge` package and repository conventions.

Fill in the bracketed placeholders under **Target** before running it. For general OAKS v1 prompts (standalone plugins and host shells), see [`PeWu/oaks/docs/agent-prompts.md`](https://github.com/PeWu/oaks/blob/main/docs/agent-prompts.md).

```text
Port a WikiTree visualization from `wikitree/wikitree-dynamic-tree` into a new offline OAKS v1 plugin inside this `wikitree-oaks` repository, reusing the shared `wikitree-bridge` package.

### Target
- **Upstream view:** `https://github.com/wikitree/wikitree-dynamic-tree/tree/main/views/<VIEW_DIR>` (e.g. `views/xTree`)
- **Plugin ID / folder:** `plugins/<plugin-id>` (kebab-case ending in `-oaks`)
- **Title (EN, plus optional localized overrides):** `<English Title>` (translate the remaining locales in `SUPPORTED_LOCALES` unless specified)
- **Notes / scope (optional):** `<any specific modes, limits, or differences from upstream>`

### First: Read Context & Check Repo State
1. Check `git status` and the current branch in `wikitree-oaks`. Create a new feature branch from `origin/main` before editing (do not commit directly to `main`, and do not edit unrelated repos).
2. Inspect the upstream view via `gh api` or a temporary directory (do **not** clone it into the workspace parent directory). Confirm its license and copyright header (typically MIT; stop and ask if incompatible with this repo's MIT license or if the view requires live network/API features that cannot work offline).
3. Read the OAKS v1 `docs/protocol-v1.md` and `docs/plugin-authoring.md` from `PeWu/oaks` (using a local sibling `../oaks` checkout if present), plus the `oaks-plugin-ux` and `oaks-plugin-descriptions` skills if available in your environment.
4. Use the existing plugins in `plugins/` (e.g. `x-chromosome-tree-oaks`, `lineage-matrix-oaks`, `generational-stats-oaks`, `surnames-list-oaks`), `packages/wikitree-bridge/src/`, `tests/lifecycle.test.ts`, and `.github/workflows/{ci,release}.yml` as the authoritative pattern.

### Implementation Requirements
1. **Package & manifest (`plugins/<plugin-id>/`):**
   - `package.json`: `"private": true`, `"type": "module"`, `"version": "0.1.0"`, `"license": "MIT"`, `repository` pointing to `PeWu/wikitree-oaks.git` with `"directory": "plugins/<plugin-id>"`, scripts matching sibling plugins (`dev`, `typecheck`, `test`, `build`, `validate`), and dependencies matching the sibling `@oaksjs/plugin` version plus `"wikitree-bridge": "workspace:*"`.
   - `tsconfig.json`: extend `../../tsconfig.base.json` with `"noEmit": true`.
   - `manifest.json`: `protocolVersion: "1"`, `networkAccess: []`, `supportedFormats: ["wikitree"]`, minimal `capabilities.queries`, `requiresCompleteDataset: false`, `author: "Przemek Wiech (ported from wikitree/wikitree-dynamic-tree)"`, `homepageUrl` pointing to the plugin folder, and `locales` entries (`title`, `description`) for every non-English locale in `SUPPORTED_LOCALES`.
   - Add the plugin to the root `README.md` table.
2. **Reuse `wikitree-bridge`:**
   - Use `createWikiTreeBridge` / `WikiTreeOaksBridge`, `normalizeWikiTreePerson`, `formatWikiTreeDate`, `formatWikiTreeName`, `ViewScope`, `ViewChrome`, `annotateSvg`, `checkRasterSize`, and the shared locale helpers (`SUPPORTED_LOCALES`, `SupportedLocale`, `resolveLocale`, `pluralPl`, `pluralCs`, `pluralEastSlavic`) instead of reimplementing WikiTree API shims, date/name formatting, locale resolution/pluralization, or provenance chrome.
   - Only extend `packages/wikitree-bridge` if the view genuinely needs a missing compatibility helper; if you do, add unit tests in `packages/wikitree-bridge/src/bridge.test.ts`.
   - Replace any upstream jQuery/external CDN dependencies or direct `fetch` calls with bundled TypeScript/DOM/SVG code so the plugin works completely offline (including on GEDCOM/GEDZIP/Hub/Simple datasets converted to `wikitree` by the host).
3. **Architecture & lifecycle (`src/`):**
   - `src/index.ts`: include the MIT/copyright header crediting the original WikiTree view and port, export `create<Name>PluginCallbacks(): OaksPluginCallbacks<'wikitree'>`, and call `autoMountPlugin(...)`.
   - `src/controller.ts`: mount inside `#app > section` (leave sibling elements in `document.body` untouched), attach `ViewChrome` for persistent status notices and off-graph root promotion (`.wt-promote` — avoid duplicate promote buttons), use a fresh `ViewScope` per render, and manage async work with `createRenderController()` and `isCancelledError`.
   - Ensure superseding root changes cancel in-flight queries, `onDestroy` removes `#app > section` and disconnects observers/listeners, and a loading, empty (`rootPersonId === null`), or failed root rejects exports and is never revived by a subsequent `onLocaleChange` or `onSettingsChange`.
   - Split pure data/layout logic into `src/<name>-model.ts` with unit tests in `src/<name>-model.test.ts`.
   - Never inject untrusted person strings via `innerHTML` (use DOM text APIs and `escapeHtml`).
4. **UX, interaction, theming & i18n:**
   - Put `data-oaks-id` on interactive person elements. Single-click calls `ctx.selectPerson(id)` (update selection in place so native double-click isn't broken); double-click and `Enter` call `ctx.setRootPerson(id)`.
   - Honor `onSelectedPersonChange`, `onThemeChange` (`applyOaksTheme` + `--oaks-*` CSS tokens in `src/styles.css` imported via `@oaksjs/plugin/assets`), `onLocaleChange` (re-emitting `settingsSchema`), and `onSettingsChange`.
   - Provide translations in `src/i18n.ts` and `src/settings.ts` for every locale in `SUPPORTED_LOCALES` (exported by `wikitree-bridge`). Use `resolveLocale` (falling back to `en`) and the shared pluralization helpers where needed, avoid untranslated enum values, and follow repo terminology (e.g. `osoba główna` in Polish, never `korzeń`).
   - Keep `settingsSchema` focused (most impactful settings first; `type: 'number'` for counts) and follow `oaks-plugin-ux` (neutral selection styling, accessible focus rings, centered empty states, keyboard navigation where appropriate).
5. **Exports (`src/export.ts`):**
   - Support `'svg'`, `'png'`, and `'print-html'` (or only what fits the view, matching `tests/lifecycle.test.ts`).
   - Append partial-data/scope notices via `annotateSvg`, guard PNG dimensions with `checkRasterSize(svgEl, scale)` before calling `svgToPngArrayBuffer` (honoring `options.scale` and `options.backgroundColor`), and emit light-themed `print-html` with `lang` set to the active locale.
6. **Docs & tests:**
   - Add `README.md`, `CHANGELOG.md`, `PLUGIN_README.md` (English), and `PLUGIN_README.<locale>.md` for every non-English locale in `SUPPORTED_LOCALES`, following `oaks-plugin-descriptions` and sibling plugins' localized headings/license labels (no H1, explicit localized license label such as `MIT license` / `licencja MIT`, `###` highlights heading, flat bullets, colon inside bold, bold `**SVG**`/`**PNG**`, no `OAKS`/`host`/`sandbox`/offline/data-source/language-list/generic-navigation wording).
   - In `src/<name>-model.test.ts`, add a locale-parity test covering every entry in `SUPPORTED_LOCALES` (matching sibling plugins: key/type parity against `en`, `buildSettingsSchema` title, BCP-47/POSIX tag normalization, and `en` fallback).
   - Add the new plugin to the `views` list in `tests/lifecycle.test.ts` (plus any view-specific regression tests, e.g. `ResizeObserver` cleanup or partial-data handling).

### Verification
1. Run `pnpm install` if workspace linking is needed, then run the full CI sequence after your final edit:
   - `pnpm format:check` (run `pnpm format` first if needed)
   - `pnpm build:packages`
   - `pnpm typecheck`
   - `pnpm test`
   - `pnpm build`
   - `pnpm validate`
2. Smoke-test in a headless browser via `pnpm --dir plugins/<plugin-id> exec oaks dev --no-watch --manifest dist/manifest.json --port 4173` (wait for `#status-pill.status-ready`, not `networkidle`): verify rendering on Mock WikiTree and GEDCOM datasets, light/dark themes, locale switching across a sample of `SUPPORTED_LOCALES` (including `en`, `pl`, and a Cyrillic locale such as `bg`/`ru`/`uk` to catch layout/wrapping issues), selection/re-root, and zero console or CSP errors.

### Delivery
- Do **not** push, push a release tag, open a PR, or edit `oaks-registry` unless asked.
- Summarize what was ported, any upstream behavior intentionally adapted or omitted for offline OAKS, any changes to `wikitree-bridge`, and the verification results (noting any check that could not run locally).
```
