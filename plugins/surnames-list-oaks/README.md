# Surnames List (`surnames-list-oaks`)

Ancestor surnames list plugin for [OAKS v1](https://github.com/PeWu/oaks), ported from [wikitree/wikitree-dynamic-tree](https://github.com/wikitree/wikitree-dynamic-tree) (`views/surnames/surnames.js`, MIT).

![Surnames List screenshot](assets/screenshot.png)

## Plugin Manifest

Load this plugin in any OAKS v1 shell using its versioned manifest URL:

- **v0.1.2 manifest:** https://pewu.github.io/wikitree-oaks/surnames-list-oaks/v0.1.2/manifest.json

## Features

- **Paternal & maternal split:** Organizes 2–8 ancestor generations into side-by-side paternal and maternal columns
- **First-occurrence emphasis:** Bolds and scales each unique surname on its earliest appearance while styling repeats subtly
- **Cross-generation highlighting:** Hover any surname or summary chip to highlight every matching ancestor across all generations
- **Interactive navigation:** Click any surname to select that ancestor or double-click to make them the new root, with toggleable `[?]` unknown placeholders
- **Themes, localization & exports:** Light/dark themes, EN/PL localization, and standalone **SVG**, **PNG**, and printable HTML exports
- **Zero-egress offline bundle:** Runs inside `<iframe sandbox="allow-scripts">` with zero external network requests

## License

MIT — see [LICENSE](../../LICENSE). Ported from [wikitree-dynamic-tree](https://github.com/wikitree/wikitree-dynamic-tree) (Copyright © 2022 Interesting.com Inc and WikiTree contributors).
