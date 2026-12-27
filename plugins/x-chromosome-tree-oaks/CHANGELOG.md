# Changelog

All notable changes to this project will be documented in this file.

## [0.1.5] - 2026-12-27

- Add localization for 13 additional languages (Bulgarian, Czech, German, Spanish, Finnish, French, Hungarian, Italian, Dutch, Portuguese, Russian, Swedish, and Ukrainian) alongside English and Polish, with primary subtag locale matching and English fallback.

## [0.1.4] - 2026-12-26

- Fix arrow-key navigation to move in visual tree order (root at bottom, ancestors above, nearest node by column).

## [0.1.3] - 2026-12-23

- Remove the duplicate "Show chart for this person" button above the chart, keeping the one in the bottom-left detail card.

## [0.1.2] - 2026-12-23

- Switch the selected person node border to the shared neutral OAKS selection theme tokens with a soft halo.
- Remove the default browser focus outline on mouse clicks while keeping keyboard focus outlines visible.
- Upgrade to @oaksjs/plugin 0.1.10.

## [0.1.1] - 2026-12-22

- Upgrade to @oaksjs/plugin 0.1.9 and @oaksjs/devtools 0.3.4.
- Consume pedigree metadata, avoid assuming unspecified sex is male, preserve intermediate ancestors in X tracing, propagate cancellation, and add keyboard controls and locale updates.

## [0.1.0] - 2026-12-21

### Added

- Initial standalone OAKS v1 release ported from WikiTree's X-Chromosome Tree view (views/xTree)
- Supports Theoretical Probability and Random Recombination Simulation modes (2–7 generations), optional unknown ancestor slots, hover segment tracing, ancestor detail card, vector-sharp zoom and drag-pan, light/dark themes, EN/PL localization, and SVG/PNG/printable HTML exports
