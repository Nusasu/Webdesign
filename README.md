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
  i18n/ms.json, en.json All page copy, Bahasa Melayu (default) and English
  data/site.json        Site URL, routes per language, default Editor's Note byline
  data/news-feeds.json  News sources for the automatic World agri news page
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
  build.mjs             Copies static files from src/ to dist/, then renders the pages
  site/                 Page builder: layout, home/news/notes templates, CMS + feed loaders
  dev.mjs               Dev mode: watch + rebuild + local server
  serve.mjs             Zero-dependency static server for dist/
.github/workflows/
  deploy.yml            Builds and publishes dist/ on push to main and every 6 hours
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

## Languages

The site is bilingual. Bahasa Melayu is the default at the root (`/`), English
lives under `/en/`. Every page has a BM | EN switch at the top that opens the
same page in the other language.

| Page | Bahasa Melayu | English |
| --- | --- | --- |
| Home | `/` | `/en/` |
| World agri news | `/berita/` | `/en/news/` |
| Editor's Note | `/catatan-editor/` | `/en/editors-note/` |
| One note | `/catatan-editor/<slug>/` | `/en/editors-note/<slug>/` |
| Shop | `/kedai/` | `/en/shop/` |
| One product | `/kedai/<slug>/` | `/en/shop/<slug>/` |

All fixed copy is in `src/i18n/ms.json` and `src/i18n/en.json` (same keys in
both). It can be edited in /admin under **Site text** (one entry per language),
or directly in the files. The wording is plain text with two marks: `*word*`
colours the A letters of that word with the brand gradient (headlines), and
`**words**` highlights them in white. Words in `{curly}` brackets are filled in
automatically. If you add or remove a key in the JSON files, run
`npm run cms:site-text` to update the Site text form in `src/admin/config.yml`. Pages are generated from the templates in `scripts/site/pages/`; there is
no hand-written `index.html` any more. The Malay copy was written by Claude and
should get a read-through by a native speaker.

## World agri news (automatic)

The news page fills itself from the RSS feeds in `src/data/news-feeds.json`
(Phys.org agriculture, AgFunderNews, and Google News searches for agritech in
English and *pertanian* in Malay). Feeds are read at build time, and the deploy
workflow rebuilds every 6 hours. Only the headline, date, publisher and a short
extract are shown. Tapping a story first shows a short BM/EN popup ("You're leaving Nusa Subur", Continue reading / Stay on Nusa Subur), then opens the publisher's site in a new tab so Nusa Subur stays open. Visitors can tick "Don't ask again during this visit". Without JavaScript, links simply open in a new tab. Malay headlines
are listed first on the Malay page, English ones first on the English page.

- A feed that fails is skipped. If all fail, the last good list (kept in the
  Actions cache, `.cache/news-feed.json`) is used.
- Stories older than `max_age_days` are dropped; at most `max_items` are shown.
- To add or remove a source, edit `news-feeds.json`. `keep_if: ["word", ...]`
  keeps only items mentioning one of the words.
- Stories added in the CMS (News collection) are pinned at the top as
  "Nusa Subur's pick", with your summary and optional take.
- Local builds have no feed access in some environments: `NEWS_FEEDS=off npm run dev`
  uses the saved list instead of fetching.

## Shop (order on WhatsApp)

The shop lists products added in /admin under **Shop products**: name, sector
(crops, livestock or fisheries), category,
price in RM (optional; empty shows "Ask for price"), unit ("per set"), stock
(in stock, made to order, out of stock), photo, short description,
specifications and optional longer details. Each product gets its own page.

- There is no cart or online payment yet. Every product has an **Order on
  WhatsApp** button that opens a chat with the product name, price and page
  link already typed. On a product page the phone bar's WhatsApp button sends
  the same message. Payment links (ToyyibPay, Billplz) can be added later.
- The WhatsApp number is not on the site yet: buttons open WhatsApp without a
  recipient until the number is added in `whatsapp()` in `scripts/site/layout.mjs`.
- The **Shop** menu link only appears once at least one product is published.
  Until then `/kedai/` shows a short "coming soon, WhatsApp us" note.
- Products are grouped by sector (Tanaman, Ternakan, Perikanan) with jump links.
  A sector only appears once it has a published product; with a single sector
  there are no sector headings. Inside a sector, up to 6 products share one grid
  with the category on each card; with more, they split by category.
- Product pages include schema.org Product data (name, price in MYR, stock) so
  search engines can show the price.
- The five products in `src/content/products/` are hidden examples (one per
  sector at least)
  (`draft: true`, marked PLACEHOLDER). See them with `INCLUDE_DRAFTS=1 npm run dev`.

## Editing content (CMS)

Testimonials, world agri news, the Editor's Note and shop products are managed with
[Decap CMS](https://decapcms.org) at `/admin/` (live: https://nusasu.github.io/Webdesign/admin/).
Log in with GitHub, pick a section, fill in the form and tap **Publish**. Each
entry is committed to `src/content/<section>/` as a Markdown file, and photos go
to `src/assets/uploads/`; the site redeploys automatically.

- Fields for each section are defined in `src/admin/config.yml`.
- Login needs the one-time Worker setup in [`cms-auth/README.md`](cms-auth/README.md).
- Each entry has a Bahasa Melayu and an English tab, saved as
  `<slug>.ms.md` and `<slug>.en.md`. Only Malay is required. If English is
  left empty, the English page shows the Malay text with a short note.
- Entries with **Hide from site** ticked (`draft: true`) are never shown, and
  neither is any entry still containing the word `PLACEHOLDER`. The examples in
  `src/content/` are hidden placeholders. To preview hidden entries locally:
  `INCLUDE_DRAFTS=1 npm run dev`.
- **Testimonials**: the section (and its menu link) only appears on the home
  page once at least one real testimonial is published. Never add made-up ones.
- **Editor's Note**: diary posts, signed by the Author field (default
  "Arslan"). To change the default byline, edit `default:` on the Author field in
  `src/admin/config.yml` and `defaultAuthor` in `src/data/site.json`. Notes
  already saved keep the name they were saved with.
- The home page shows the 3 latest headlines and the latest note.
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

- Email address and WhatsApp number: kept off the site on purpose for now. The
  number goes in `whatsapp()` in `scripts/site/layout.mjs` (one place for every button)
- Where the demo form sends its data (Formspree, Google Form, email)
- Real field-trial figures for the numbers band and the app preview (current values are examples)
- Whether to move to Next.js later (for a blog, CMS, or dashboard login)
