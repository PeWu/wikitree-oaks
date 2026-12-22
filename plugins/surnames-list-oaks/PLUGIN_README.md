Ancestor **Surnames List** visualization ported from **[wikitree/wikitree-dynamic-tree](https://github.com/wikitree/wikitree-dynamic-tree)** (`views/surnames`, MIT) to run offline inside any OAKS v1 host.

### Highlights

- **Paternal vs. Maternal split:** Each generation row cleanly divides father's-side and mother's-side ancestors.
- **Unique surname emphasis:** Each surname is bolded and scaled by generation on its first appearance, with repeats shown subtly and optional `[?]` unknown placeholders.
- **Interactive cross-highlighting:** Hover any surname or summary chip to illuminate every occurrence across all generations; click to select or double-click to re-root.
- **Data:** The host supplies WikiTree profiles directly or converts other supported formats. Remote sources may need network access.
- **Exports:** Clean standalone **SVG**, **PNG**, and printable HTML reports.

Profile totals count distinct people. Surname frequencies count positions, including repeated ancestors. Only birth or current surnames are grouped. A known person without a surname still appears as [?].

Click or press Space to select a person. Double-click or press Enter to set the root. Partial-data notices are included in exports.
