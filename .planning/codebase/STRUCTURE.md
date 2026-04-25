# STRUCTURE.md — Directory Structure
_Last updated: 2026-04-25_

## Directory Layout

```
learn-by-doing/
├── package.json              # Minimal npm manifest (no deps)
├── public/                   # All deliverable web files
│   ├── index.html            # Landing page (398 lines)
│   ├── learning.html         # Learning/IDE screen (525 lines)
│   ├── styles.css            # Shared design tokens + base component styles (135 lines)
│   └── assets/
│       └── logo.svg          # JSLab brand logo (SVG, inline-renderable)
├── .planning/                # GSD planning artifacts
│   └── codebase/             # This codebase map
└── .claude/                  # Claude Code config + GSD workflow definitions
```

## Key File Locations

| Purpose | Path |
|---------|------|
| Landing page | `public/index.html` |
| Learning / IDE screen | `public/learning.html` |
| Design tokens (CSS vars) | `public/styles.css` |
| Brand logo | `public/assets/logo.svg` |
| npm manifest | `package.json` |

## Naming Conventions

- **Files:** lowercase kebab-case (`index.html`, `learning.html`, `logo.svg`)
- **CSS classes:** kebab-case (`.btn-primary`, `.nav-logo`, `.hero-h1`, `.mod-card`)
- **JS functions:** camelCase (`runCode`, `updateLineNumbers`, `toggleHint`, `switchTab`)
- **JS variables:** camelCase (`currentExercise`, `hintVisible`, `isResizing`)
- **CSS custom properties:** `--category-name` pattern (`--color-bg-base`, `--fg-muted`, `--accent-h`)
- **localStorage keys:** `jslab-{context}` (`jslab-ex3-code`)

## CSS Class Naming Patterns

Prefix-based BEM-lite:
- `btn-*` — buttons (`btn-primary`, `btn-ghost`, `btn-run`, `btn-sm`, `btn-danger`)
- `nav-*` — navigation elements (`nav-logo`, `nav-badge`, `nav-links`, `nav-cta`)
- `hero-*` — hero section (`hero-h1`, `hero-sub`, `hero-code`, `hero-glow`)
- `mod-*` — module cards (`mod-card`, `mod-name`, `mod-desc`, `mod-footer`)
- `badge-*` / `b-*` — badge variants (`badge-green`, `b-green`, `b-gray`)
- `out-*` — output terminal lines (`out-ok`, `out-err`, `out-muted`, `out-val`)
- `ide-*` — IDE chrome (`ide-header`, `ide-actions`)

## HTML Structure Patterns

Each page follows:
```html
<head>
  <!-- Google Fonts link -->
  <style>/* all page styles inline */</style>
</head>
<body>
  <!-- semantic sections -->
  <script>/* all page JS inline */</script>
</body>
```

## What Doesn't Exist Yet

- No `src/` directory (no JS modules, no bundler)
- No `tests/` directory
- No server (`index.js` referenced in package.json doesn't exist)
- No `.env` / config files
- No build output directory
