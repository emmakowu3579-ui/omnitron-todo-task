# Design System — Omnitron Tasks

## Visual Direction: Editorial Paper & Ink
To stand apart from generic SaaS templates, Omnitron Tasks uses a warm, tactile editorial stationery palette designed for focus and readability:

| Token | Light Mode | Dark Mode | Purpose |
| :--- | :--- | :--- | :--- |
| `--bg` | `#f5f1e8` | `#141210` | Warm alabaster / warm charcoal canvas |
| `--surface` | `#fffdf9` | `#1d1a17` | Card paper / dark walnut surface |
| `--text` | `#1d1916` | `#f2ece1` | High-contrast espresso / cream ink |
| `--accent` | `#b8431f` | `#e26d47` | Terracotta primary action & active indicator |
| `--sage` | `#446632` | `#86b36b` | Olive sage completed-task indicator |
| `--danger` | `#b42318` | `#f87171` | Overdue badge & destructive actions |

## Typography
- **Display Headings:** `Fraunces` (editorial serif) for list titles and brand identity
- **Body UI:** `Plus Jakarta Sans` for crisp, legible task rows
- **Metadata & Counters:** `JetBrains Mono` with `tabular-nums` for open counts and due dates

## Accessibility & Responsive Principles
- Follows OS `prefers-color-scheme` by default with a 2-state manual override synced via `<meta name="color-scheme">` and `light-dark()`.
- Native `<dialog>` modal with `showModal()` for delete confirmations, `autofocus` on Cancel, and WCAG-compliant focus rings.
- Collapsible slide-in sidebar drawer below `768px` for one-handed mobile use.
