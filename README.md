# WikiTree OAKS Plugins (`wikitree-oaks`)

Collection of offline [OAKS v1](https://github.com/PeWu/oaks) visualization plugins ported from [wikitree/wikitree-dynamic-tree](https://github.com/wikitree/wikitree-dynamic-tree) (MIT), sharing an offline WikiTree-to-OAKS bridge (`wikitree-bridge`).

All plugins run natively on WikiTree data sources and automatically work on GEDCOM, GEDZIP, Hub, and Simple datasets via OAKS host format conversion with zero network egress.

## Plugins

| Plugin                                                               | ID                        | Manifest URL                                                                      |
| -------------------------------------------------------------------- | ------------------------- | --------------------------------------------------------------------------------- |
| [Lineage Matrix](plugins/lineage-matrix-oaks/README.md)              | `lineage-matrix-oaks`     | https://pewu.github.io/wikitree-oaks/lineage-matrix-oaks/v1.0.0/manifest.json     |
| [Surnames List](plugins/surnames-list-oaks/README.md)                | `surnames-list-oaks`      | https://pewu.github.io/wikitree-oaks/surnames-list-oaks/v1.0.0/manifest.json      |
| [Generational Statistics](plugins/generational-stats-oaks/README.md) | `generational-stats-oaks` | https://pewu.github.io/wikitree-oaks/generational-stats-oaks/v1.0.0/manifest.json |
| [X-Chromosome Tree](plugins/x-chromosome-tree-oaks/README.md)        | `x-chromosome-tree-oaks`  | https://pewu.github.io/wikitree-oaks/x-chromosome-tree-oaks/v1.0.0/manifest.json  |

## Development

To port another view from `wikitree-dynamic-tree` with an AI coding agent, see [docs/porting-prompt.md](docs/porting-prompt.md).

```bash
pnpm install
pnpm format:check   # Verify Prettier formatting across workspace
pnpm build:packages # Build shared wikitree-bridge
pnpm typecheck      # Strict TypeScript check across all packages and plugins
pnpm test           # Run Vitest unit tests
pnpm build          # Bundle plugins and emit assembled dist/manifest.json
pnpm validate       # Validate plugin manifests, SHA-256 & 3 MB size budget
```

## Releases

Each plugin is versioned and released independently by pushing a tag of the form `<plugin-id>-v<version>` (for example `lineage-matrix-oaks-v0.1.0`). `.github/workflows/release.yml`:

1. Verifies the tag version matches `plugins/<plugin-id>/package.json#version`.
2. Formats, builds `wikitree-bridge`, typechecks, tests, packs (`oaks pack --manifest-out dist/manifest.json --bundle-url ...`), and validates the bundle.
3. Attaches a GitHub Artifact Attestation (SLSA Build Provenance) via `actions/attest-build-provenance`.
4. Publishes an immutable copy to GitHub Pages (`https://pewu.github.io/wikitree-oaks/<plugin-id>/v<version>/plugin.js`).

## License

MIT — see [LICENSE](LICENSE). Based on [wikitree-dynamic-tree](https://github.com/wikitree/wikitree-dynamic-tree) (Copyright © 2022 Interesting.com Inc and WikiTree contributors).
