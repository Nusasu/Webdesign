# Nusa Subur website

Mobile-first, fast-loading marketing site for **Nusa Subur, Precision Agrotech**.
Built as plain HTML with [Tailwind CSS v4](https://tailwindcss.com), compiled by
the Tailwind CLI. No JavaScript framework, and only about 36 KB of self-hosted
fonts: pages should load quickly on a farmer's phone over a weak 3G signal.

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
  index.html            Home page (branded hero, landing page in progress)
  styleguide.html       Live reference of logos, tokens and components (noindex)
  styles/main.css       Tailwind entry: fonts, design tokens (@theme), shared utilities
  assets/brand/         Logos, emblem, leaf pattern, app icons, share image
  assets/fonts/         Michroma + Jost (woff2, OFL licensed)
  assets/img/           Photos (export as WebP/AVIF, max ~200 KB each)
  favicon.ico/.svg, apple-touch-icon.png, manifest.webmanifest, robots.txt
scripts/
  build.mjs             Copies static files from src/ to dist/
  dev.mjs               Dev mode: watch + rebuild + local server
  serve.mjs             Zero-dependency static server for dist/
.github/workflows/
  deploy.yml            Builds and publishes dist/ to GitHub Pages on push to main
```

## Design system

Follows the Nusa Subur logo kit. All tokens live in `src/styles/main.css` and
become Tailwind classes (`bg-navy-950`, `text-lime`, `text-h2`, and so on).
Open `/styleguide.html` to see them rendered.

**Logo.** `assets/brand/logo-white-text.svg` on dark backgrounds,
`logo-dark-text.svg` on light. SVGs from the kit were optimised with SVGO
(42 KB to 7.5 KB, visually identical). Don't recolour, stretch or add effects.

**Palette.** Navy base (`navy-950` #010C1E) with the logo's leaf gradient:
`lime` #C8F950, `green` #8FF876, `mint` #36E9AF, `teal` #0DC4C8, `cyan` #00B7E3,
plus `aqua` #8BE9F2 for the tagline. Use the gradient for primary buttons and
highlights, not large text blocks. `cloud` light sections are for long reading,
because dark screens are hard to read in direct sun.

**Safe text pairs** (all WCAG AA, 4.5:1 or better):

| Text | Background | Contrast |
| --- | --- | --- |
| white | `navy-950` | 19.6:1 |
| `mist` | `navy-950` | 9.5:1 |
| `mist` | `navy-800` | 8.2:1 |
| `lime` / `mint` / `aqua` | `navy-950` | 12.5:1 or more |
| `cyan` | `navy-950` | 8.3:1 |
| `coral` | `navy-950` | 8.5:1 |
| `navy-950` | leaf gradient (button) | 8.3:1 or more |
| `navy-950` | `cloud` | 18.1:1 |
| `slate` | `cloud` | 6.4:1 |
| `teal-700` | `cloud` | 5.3:1 |
| white | `whatsapp` | 5.4:1 |

**Type.** Headings, labels and buttons use **Michroma** in uppercase with wide
letter spacing, the closest open font to the logo lettering. Body text and
metric numbers use **Jost**. Fluid scale: `text-display`, `text-h1`, `text-h2`,
`text-h3`, `text-metric`.

**Components.** `container-page`, `section`, `section-light`, `bg-leaf-pattern`,
`eyebrow`, `text-gradient`, `btn-primary`, `btn-secondary`, `btn-whatsapp`,
`card`, `metric`, `skip-link`. Buttons are at least 48 px tall for easy tapping.

## Performance budget

Keep each page within these limits, checked on a throttled "Slow 4G" profile:

- CSS under 15 KB gzipped (currently about 5 KB)
- Fonts: only the three woff2 files already in `assets/fonts/` (about 36 KB)
- No render-blocking JavaScript; add JS only where a feature needs it
- Hero image under 150 KB, other images under 200 KB, always with `width` and `height`
- Largest Contentful Paint under 2.5 s on a mid-range Android phone

## Deploying

1. In the GitHub repo, go to **Settings > Pages** and set **Source** to **GitHub Actions**.
2. Push to `main`. The workflow builds the site and publishes `dist/`.

The site will be served at `https://<user>.github.io/<repo>/`. All links in the
HTML are relative, so it works under that sub-path and on a custom domain.

## Open decisions

- Exact brand font names (Michroma is a stand-in until confirmed)
- Primary language(s), and whether to add a second-language version
- WhatsApp business number for the inquiry button
- Whether to move to Next.js later (for a blog, CMS, or dashboard login)
