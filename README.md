# Agritech website

Mobile-first, fast-loading marketing site for an agritech venture. Built as plain
HTML with [Tailwind CSS v4](https://tailwindcss.com), compiled by the Tailwind CLI.
No JavaScript framework, no web-font downloads: pages should load quickly on a
farmer's phone over a weak 3G signal.

## Quick start

Requires Node.js 20 or newer (`.nvmrc` pins 22).

```bash
npm install
npm run dev       # builds, watches src/, serves at http://localhost:5173
npm run build     # production build into dist/ (minified CSS)
npm run preview   # serve the existing dist/ build
```

## Project layout

```
src/
  index.html          Home page (holding page for now)
  styleguide.html     Live reference of design tokens and components (noindex)
  styles/main.css     Tailwind entry: design tokens (@theme) and shared utilities
  assets/icons/       Favicon and SVG icons
  assets/img/         Photos (export as WebP/AVIF, max ~200 KB each)
  robots.txt
scripts/
  build.mjs           Copies static files from src/ to dist/
  dev.mjs             Dev mode: watch + rebuild + local server
  serve.mjs           Zero-dependency static server for dist/
.github/workflows/
  deploy.yml          Builds and publishes dist/ to GitHub Pages on push to main
```

## Design system

All tokens live in `src/styles/main.css` and become Tailwind classes
(`bg-forest-900`, `text-harvest`, `text-h2`, and so on). Open
`/styleguide.html` to see them rendered.

**Palette.** Deep forest greens for brand and trust, soil and sand neutrals for
warmth, an off-white `paper` background (less glare than pure white outdoors), and
four high-contrast data accents (`harvest`, `signal`, `alert`, `sky`) reserved for
metrics and charts.

**Safe text pairs** (all WCAG AA, 4.5:1 or better):

| Text | Background | Contrast |
| --- | --- | --- |
| `ink` | `paper` | 15.3:1 |
| `forest-900` | `paper` | 10.9:1 |
| `forest-700` | `paper` | 7.3:1 |
| `soil-700` | `paper` | 6.9:1 |
| `muted` | `paper` | 6.0:1 |
| `muted` | `sand` | 5.2:1 |
| `paper` | `forest-900` | 10.9:1 |
| `harvest` | `forest-900` | 7.1:1 |
| `signal` | `forest-900` | 6.5:1 |
| white | `whatsapp` | 5.4:1 |

**Type.** System font stacks (no download), with a fluid scale: `text-display`,
`text-h1`, `text-h2`, `text-h3`, and `text-metric` for big numbers.

**Components.** `container-page`, `section`, `btn-primary`, `btn-secondary`,
`btn-whatsapp`, `card`, `metric`, `skip-link`. Buttons are at least 48 px tall
for easy tapping.

## Performance budget

Keep each page within these limits, checked on a throttled "Slow 4G" profile:

- CSS under 15 KB gzipped (currently about 4 KB)
- No render-blocking JavaScript; add JS only where a feature needs it
- Hero image under 150 KB, other images under 200 KB, always with `width` and `height`
- Largest Contentful Paint under 2.5 s on a mid-range Android phone

## Deploying

1. In the GitHub repo, go to **Settings > Pages** and set **Source** to **GitHub Actions**.
2. Push to `main`. The workflow builds the site and publishes `dist/`.

The site will be served at `https://<user>.github.io/<repo>/`. All links in the
HTML are relative, so it works under that sub-path and on a custom domain.

## Open decisions

- Brand name, logo and real copy (placeholders marked with `TODO`)
- Primary language(s), and whether to add a second-language version
- WhatsApp business number for the inquiry button
- Whether to move to Next.js later (for a blog, CMS, or dashboard login)
