# Nusa Subur website

Mobile-first, fast-loading marketing site for **Nusa Subur, Precision Agrotech**.
Built as plain HTML with [Tailwind CSS v4](https://tailwindcss.com), compiled by
the Tailwind CLI. No JavaScript framework, and only about 28 KB of self-hosted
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
docs/
  BRAND-GUIDE.txt       Brand rules (source of truth for design decisions)
src/
  index.html            Home page (full landing page mockup)
  styleguide.html       Live reference of logos, tokens and components (noindex)
  styles/main.css       Tailwind entry: fonts, design tokens (@theme), shared utilities
  admin/                Decap CMS dashboard (/admin) and its config.yml
  content/              CMS entries as Markdown: testimonials/, news/, editors-notes/
  assets/uploads/       Photos uploaded through the CMS
  assets/brand/         Logos, emblem, leaf pattern, app icons, share image
  assets/fonts/         Michroma, Λ glyph, Jost 400 (woff2, OFL licensed)
  assets/img/           Photos (export as WebP/AVIF, max ~200 KB each)
  favicon.ico/.svg, apple-touch-icon.png, manifest.webmanifest, robots.txt
cms-auth/               Cloudflare Worker that handles the CMS GitHub login
scripts/
  build.mjs             Copies static files from src/ to dist/
  dev.mjs               Dev mode: watch + rebuild + local server
  serve.mjs             Zero-dependency static server for dist/
.github/workflows/
  deploy.yml            Builds and publishes dist/ to GitHub Pages on push to main
```

## Design system

Follows the NUSA SUBUR brand guide (`docs/BRAND-GUIDE.txt`). All tokens live in
`src/styles/main.css` and become Tailwind classes (`bg-navy-950`, `text-lime`,
`text-h2`, and so on). Open `/styleguide.html` to see them rendered.

**Logo.** Header: leaf plus name, no tagline (`assets/brand/logo-white-text.svg`
on navy, `logo-dark-text.svg` on light). The tagline goes in the hero and
footer. Keep clear space equal to the width of the S. Never recolour, stretch,
rotate or add shadows to the leaf. SVGs were optimised with SVGO (42 KB down
to 7.5 KB, visually identical).

**Colours.** Midnight navy `#010C1E` (background), Lime `#C8F950`, Green
`#36E9AF`, Cyan `#00B7E3` (gradient stops), Soft cyan `#8BE9F2` (tagline and
labels), White (headlines), Mist `#C9D6E2` (body text). The brand gradient is
`linear-gradient(180deg, lime, green, cyan)`, available as `bg-brand-gradient`
and `btn-primary`. **Use it on at most one element per screen.** Navy-900/800/700
are structural shades for sections, cards and borders. `cloud` light sections
are for long reading in bright sun.

**Safe text pairs** (all WCAG AA, 4.5:1 or better):

| Text | Background | Contrast |
| --- | --- | --- |
| white | `navy-950` | 19.6:1 |
| `mist` | `navy-950` / `navy-800` | 13.2:1 / 11.4:1 |
| `lime` / `green` / `soft-cyan` | `navy-950` | 12.5:1 or more |
| `cyan` | `navy-950` | 8.3:1 |
| `navy-950` | brand gradient (button) | 8.3:1 or more |
| `navy-950` | `cloud` | 18.1:1 |
| `slate` | `cloud` | 6.4:1 |
| `teal-700` | `cloud` | 5.3:1 |

**Type.** Michroma for the logo, headlines, navigation and buttons, always
uppercase: 0.1em letter spacing for headlines, 0.3 to 0.35em for small labels
and buttons. Jost Regular 400 for body text, 16 to 18px.

**The Λ signature.** Every A in Michroma renders as the open Λ automatically.
`assets/fonts/michroma-lambda.woff2` (800 bytes) holds Michroma's V flipped,
mapped to A through `unicode-range`, so the HTML keeps a real A for search and
screen readers. In big headlines, wrap each A in `<span class="lambda">` to
colour it with the gradient.

**Leaf pattern.** `leaf-pattern` adds the leaf at about 6% opacity (guide: 4 to
8%), masked away from the text column so it never sits behind small text.

**Components.** `container-page`, `section`, `section-light`, `leaf-pattern`,
`eyebrow`, `lambda`, `btn-primary`, `btn-secondary`, `card`, `metric`,
`skip-link`. Buttons are at least 48 px tall for easy tapping.

## Editing content (CMS)

Testimonials, world agri news and the Editor's Note are managed with
[Decap CMS](https://decapcms.org) at `/admin/` (live: https://nusasu.github.io/Webdesign/admin/).
Log in with GitHub, pick a section, fill in the form and tap **Publish**. Each
entry is committed to `src/content/<section>/` as a Markdown file, and photos go
to `src/assets/uploads/`; the site redeploys automatically.

- Fields for each section are defined in `src/admin/config.yml`.
- Login needs the one-time Worker setup in [`cms-auth/README.md`](cms-auth/README.md).
- Entries with **Hide from site** ticked (`draft: true`) must never be shown.
  The examples in `src/content/` are placeholders and are hidden.
- `src/content/` is not copied to `dist/`. Turning entries into pages is the next step.
- Local editing without login: run `npx decap-server` alongside `npm run dev`
  and open http://localhost:5173/admin/.

## Performance budget

Keep each page within these limits, checked on a throttled "Slow 4G" profile:

- CSS under 15 KB gzipped (currently about 5 KB)
- Fonts: only the three woff2 files already in `assets/fonts/` (about 28 KB)
- No render-blocking JavaScript; add JS only where a feature needs it
- Hero image under 150 KB, other images under 200 KB, always with `width` and `height`
- Largest Contentful Paint under 2.5 s on a mid-range Android phone

## Deploying

1. In the GitHub repo, go to **Settings > Pages** and set **Source** to **GitHub Actions**.
2. Push to `main`. The workflow builds the site and publishes `dist/`.

The site will be served at `https://<user>.github.io/<repo>/`. All links in the
HTML are relative, so it works under that sub-path and on a custom domain.

## Open decisions

- Email address for "Get a demo" (button is commented out in `src/index.html` until then)
- WhatsApp number for the three WhatsApp buttons (`TODO` in `src/index.html`)
- Where the demo form sends its data (Formspree, Google Form, email)
- Real field-trial figures for the numbers band and the app preview (current values are examples)
- Primary language(s), and whether to add a second-language version
- Whether to move to Next.js later (for a blog, CMS, or dashboard login)
