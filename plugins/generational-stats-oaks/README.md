# Generational Statistics (`generational-stats-oaks`)

Generational demographics and longevity plugin for [OAKS v1](https://github.com/PeWu/oaks), ported from [wikitree/wikitree-dynamic-tree](https://github.com/wikitree/wikitree-dynamic-tree) (`views/stats/stats.js`, MIT).

![Generational Statistics screenshot](assets/screenshot.png)

## Plugin Manifest

Load this plugin in any OAKS v1 shell using its versioned manifest URL:

- **v0.1.1 manifest:** https://pewu.github.io/wikitree-oaks/generational-stats-oaks/v0.1.1/manifest.json

## Features

- **Ancestors & Descendants analysis:** Up to 10 generations with optional gender filtering and sibling inclusion
- **Demographic summary cards:** Overall average generation length, average lifespan, and longest-lived relatives (overall, male, female)
- **Full generational table:** Profile completeness & pedigree collapse (`P (U) / E`), birth-year spans, average marriage age, generation length, lifespan, children, and siblings
- **Sortable drill-down panel:** Click any generation relation to inspect, sort, select, or re-root individual profiles
- **Themes, localization & exports:** Light/dark themes, EN/PL localization, and standalone **SVG**, **PNG**, and printable HTML exports
- **Zero-egress offline bundle:** Runs inside `<iframe sandbox="allow-scripts">` with zero external network requests

## License

MIT — see [LICENSE](../../LICENSE). Ported from [wikitree-dynamic-tree](https://github.com/wikitree/wikitree-dynamic-tree) (Copyright © 2022 Interesting.com Inc and WikiTree contributors).
