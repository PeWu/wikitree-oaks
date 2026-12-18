# Lineage Matrix (`lineage-matrix-oaks`)

Orthogonal descendant matrix plugin for [OAKS v1](https://github.com/PeWu/oaks), ported from [wikitree/wikitree-dynamic-tree](https://github.com/wikitree/wikitree-dynamic-tree) (`views/lineageMatrix/LineageMatrixView.js`, MIT).

![Lineage Matrix screenshot](assets/screenshot.png)

## Plugin Manifest

Load this plugin in any OAKS v1 shell using its versioned manifest URL:

- **v0.1.0 manifest:** https://pewu.github.io/wikitree-oaks/lineage-matrix-oaks/v0.1.0/manifest.json

## Features

- **Orthogonal Generations × Unions layout:** Interleaves generation columns with union columns showing parent diamonds (`◆`), spouse circles (`●`), and child stars (`★`)
- **Interactive lineage-path highlighting:** Hover any person to highlight both their ancestor chain to the root and all descendants below
- **Quick navigation:** Click to select, double-click or click a parent diamond (`◆`) to re-root, or jump to a father/mother when viewing a leaf profile
- **Viewport & display options:** 2–10 generations, optional birth–death years, compact row density, drag-to-pan, Ctrl/Cmd+wheel zoom, auto-fit, light/dark themes, and EN/PL localization
- **Standalone exports:** Crisp vector **SVG**, high-DPI **PNG**, and printable HTML exports
- **Zero-egress offline bundle:** Runs inside `<iframe sandbox="allow-scripts">` with zero external network requests

## License

MIT — see [LICENSE](../../LICENSE). Ported from [wikitree-dynamic-tree](https://github.com/wikitree/wikitree-dynamic-tree) (Copyright © 2022 Interesting.com Inc and WikiTree contributors).
