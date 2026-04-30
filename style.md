# Style Guide

All styles live in `src/index.css`. To change the theme, edit the CSS variable values in `:root` (simple) or `[data-theme="dark"]`. No component files need to change.

---

## Themes

Themes are applied by setting `data-theme` on `<html>`. The toggle in `App.tsx` does this at runtime.

| Theme | Selector | Description |
|-------|----------|-------------|
| simple | `:root` (default) | Light background, indigo accent |
| dark | `[data-theme="dark"]` | Dark slate background, white text, lighter indigo accent |

To add a new theme, add a `[data-theme="yourtheme"]` block to `src/index.css` and redefine the variables below.

---

## CSS Variables

All variables are defined per theme. Components only reference variables — never raw color values.

### Primary accent

| Variable | simple | dark | Role |
|----------|--------|------|------|
| `--color-primary` | `#4f46e5` indigo-600 | `#818cf8` indigo-400 | Button bg, main accent |
| `--color-primary-hover` | `#4338ca` indigo-700 | `#a5b4fc` indigo-300 | Button hover bg |
| `--color-primary-muted` | `#a5b4fc` indigo-300 | `#3730a3` indigo-800 | Disabled button bg |
| `--color-primary-ring` | `#c7d2fe` indigo-200 | `#4338ca` indigo-700 | Focus ring glow |
| `--color-primary-text` | `#4338ca` indigo-700 | `#a5b4fc` indigo-300 | Accent text on surface |
| `--color-primary-icon` | `#6366f1` indigo-500 | `#818cf8` indigo-400 | Icons, input focus border |

### Page background

| Variable | simple | dark |
|----------|--------|------|
| `--color-page-start` | `#f1f5f9` slate-100 | `#0f172a` slate-900 |
| `--color-page-end` | `#eef2ff` indigo-50 | `#1e1b4b` indigo-950 |

Gradient direction: `to bottom right`.

### Success

| Variable | simple | dark |
|----------|--------|------|
| `--color-success-bg` | `#dcfce7` green-100 | `#14532d` green-900 |
| `--color-success` | `#16a34a` green-600 | `#4ade80` green-400 |
| `--color-success-text` | `#15803d` green-700 | `#86efac` green-300 |
| `--color-success-icon` | `#22c55e` green-500 | `#4ade80` green-400 |

### Error

| Variable | simple | dark |
|----------|--------|------|
| `--color-error-bg` | `#fef2f2` red-50 | `#450a0a` red-950 |
| `--color-error-border` | `#fecaca` red-200 | `#7f1d1d` red-900 |
| `--color-error` | `#ef4444` red-500 | `#f87171` red-400 |
| `--color-error-text` | `#b91c1c` red-700 | `#fca5a5` red-300 |
| `--color-error-body` | `#dc2626` red-600 | `#f87171` red-400 |
| `--color-error-input` | `#f87171` red-400 | `#f87171` red-400 |
| `--color-error-ring` | `#fecaca` red-200 | `#7f1d1d` red-900 |

### Neutral surfaces & borders

| Variable | simple | dark |
|----------|--------|------|
| `--color-surface` | `#ffffff` | `#1e293b` slate-800 |
| `--color-surface-muted` | `#f9fafb` gray-50 | `#0f172a` slate-900 |
| `--color-border` | `#e5e7eb` gray-200 | `#334155` slate-700 |
| `--color-border-subtle` | `#f3f4f6` gray-100 | `#1e293b` slate-800 |
| `--color-border-input` | `#d1d5db` gray-300 | `#475569` slate-600 |
| `--color-step-dot` | `#d1d5db` gray-300 | `#475569` slate-600 |

### Text

| Variable | simple | dark | Role |
|----------|--------|------|------|
| `--color-text-heading` | `#111827` gray-900 | `#f1f5f9` slate-100 | H1, H2, strong text |
| `--color-text-label` | `#374151` gray-700 | `#cbd5e1` slate-300 | Form labels |
| `--color-text-body` | `#6b7280` gray-500 | `#94a3b8` slate-400 | Descriptions, secondary text |
| `--color-text-muted` | `#9ca3af` gray-400 | `#64748b` slate-500 | Placeholders, inactive steps, metadata |
| `--color-text-subtle` | `#4b5563` gray-600 | `#cbd5e1` slate-300 | De-emphasized inline text |
| `--color-text-filename` | `#1f2937` gray-800 | `#e2e8f0` slate-200 | Selected file name |

---

## Component Classes

All component classes are defined in `@layer components` in `src/index.css`. Use these in JSX — never write raw color values in component files.

### Layout

| Class | Description |
|-------|-------------|
| `.page` | Full-screen centered wrapper with page gradient background |
| `.card` | White/surface rounded card with shadow and subtle border |
| `.theme-toggle` | Fixed top-right icon button for switching themes |

### Stats bar

| Class | Description |
|-------|-------------|
| `.stats-bar` | Centered flex row shown above the page heading; uses `--color-text-muted` |
| `.stats-item` | Individual stat — icon + number + label in a flex row |

Rendered only when the `GET /api/stats` response is available; hidden silently on fetch failure.

### Typography

| Class | Size | Weight | Color variable |
|-------|------|--------|----------------|
| `.heading` | `text-3xl` | `font-bold` | `--color-text-heading` |
| `.subheading` | `text-xl` | `font-semibold` | `--color-text-heading` |
| `.description` | `text-sm` | normal | `--color-text-body` |
| `.field-label` | `text-sm` | `font-medium` | `--color-text-label` |
| `.field-error` | `text-xs` | normal | `--color-error` |
| `.text-body` | `text-sm` | normal | `--color-text-body` |
| `.text-muted` | `text-sm` | normal | `--color-text-muted` |

### Buttons

| Class | Padding | Description |
|-------|---------|-------------|
| `.btn-primary` | `px-4 py-3` | Full-width form submit button |
| `.btn-primary-sm` | `px-6 py-2.5` | Smaller inline button (e.g. Start Over) |

Both use `--color-primary` as background, `--color-primary-hover` on hover, `--color-primary-muted` when disabled.

### Text input

| Class | Description |
|-------|-------------|
| `.input-field` | Base input — border, bg, text color all from variables |
| `.input-field--error` | Add alongside `.input-field` when field has a validation error |

States: `:focus` shows `--color-primary-ring` box-shadow; `:disabled` uses `--color-surface-muted` bg.

### File drop zone

| Class | Description |
|-------|-------------|
| `.drop-zone` | Dashed border clickable zone |
| `.drop-zone--disabled` | Add when input is disabled |
| `.drop-zone-icon` | Image icon inside the zone (empty state color) |
| `.drop-zone-icon--filled` | Add when a file is selected (accent color) |
| `.drop-zone-text` | Filename / placeholder text |
| `.drop-zone-text--filled` | Add when a file is selected (stronger text color) |
| `.drop-zone-remove` | "Remove" button — muted, turns error color on hover |

### Status panel & steps

| Class | Description |
|-------|-------------|
| `.status-panel` | Container for the three progress steps |
| `.step-text` | Base step label (pending color) |
| `.step-text--active` | Active step — accent color, medium weight |
| `.step-text--done` | Completed step — success text color |
| `.step-text--error` | Failed step — error body color |
| `.step-text--pending` | Not yet reached — muted color |
| `.step-spinner` | Spinning SVG icon for active step |
| `.step-check` | Checkmark SVG for done step |
| `.step-error-icon` | × SVG for error step |
| `.step-dot` | Empty circle for pending step |

Usage pattern: `<span className={\`step-text step-text--${status}\`}>`.

### Success state

| Class | Description |
|-------|-------------|
| `.success-icon-ring` | Green circle background for the checkmark |
| `.success-icon` | Checkmark SVG inside the ring |
| `.job-id-box` | Muted surface box displaying the job ID |
| `.job-id-label` | Uppercase metadata label ("Job ID") |
| `.job-id-value` | Monospace accent-colored job ID value |
| `.success-email` | Inline email address highlight |

### Error banner

| Class | Description |
|-------|-------------|
| `.error-banner` | Red-tinted container with border |
| `.error-banner-icon` | Warning SVG icon |
| `.error-banner-title` | Bold error heading |
| `.error-banner-body` | Smaller error detail text |

---

## Rules

- **Never write raw color values in component files.** All colors come from CSS variables via the component classes above.
- **Never write hardcoded Tailwind color classes** (`text-gray-500`, `bg-indigo-600`, etc.) in JSX. Use the semantic component classes instead.
- **Layout utilities stay in JSX** (`flex`, `gap-*`, `w-full`, `max-w-lg`, `text-center`, spacing helpers like `mt-1`, `ml-1`). Only color and brand tokens belong in `src/index.css`.
- **To add a theme:** add a `[data-theme="yourtheme"]` block to `src/index.css`, redefine all variables, then add the option to the toggle in `App.tsx`.
- **To change the accent color:** update the six `--color-primary-*` variables in the target theme block only.
