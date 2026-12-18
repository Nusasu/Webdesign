// Builds every HTML page, in each language, into dist/.
//   Bahasa Melayu (default): /, /berita/, /catatan-editor/, /catatan-editor/<slug>/
//                            /kedai/, /kedai/<slug>/
//   English:                 /en/, /en/news/, /en/editors-note/, /en/editors-note/<slug>/
//                            /en/shop/, /en/shop/<slug>/
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { loadCollection } from './content.mjs';
import { loadFeedNews } from './feeds.mjs';
import { layout } from './layout.mjs';
import { homeBody } from './pages/home.mjs';
import { newsBody } from './pages/news.mjs';
import { noteBody, noteDescription, notesListBody } from './pages/notes.mjs';
import { orderMessage, productBody, productDescription, productJsonLd, productTitle, shopListBody } from './pages/shop.mjs';
import { rootFrom, route, safeUrl, site, strings } from './util.mjs';

const DIST = 'dist';

function write(path, html) {
  const dir = join(DIST, path);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'index.html'), html);
}

const alternatesFor = (page, slug) => Object.fromEntries(site.languages.map((l) => [l, route(l, page, slug)]));

export async function renderPages({ fetchNews = true } = {}) {
  const testimonials = loadCollection('testimonials', 'quote');
  const picks = loadCollection('news', 'title');
  const notes = loadCollection('editors-notes', 'title');
  const products = loadCollection('products', 'name');
  const feed = fetchNews ? await loadFeedNews() : { fetchedAt: null, items: [] };
  let count = 0;

  for (const lang of site.languages) {
    const t = strings[lang];
    // Headlines in the page's language first, each group newest first.
    const rank = (item) => (item.lang === lang ? 0 : 1);
    const feedForLang = { ...feed, items: [...feed.items].sort((a, b) => rank(a) - rank(b) || b.date.localeCompare(a.date)) };
    const homeNews = [
      ...picks.filter((p) => safeUrl(p.byLang[lang].data.source_url)).map((p) => ({ title: p.byLang[lang].data.title, url: safeUrl(p.byLang[lang].data.source_url), source: p.byLang[lang].data.source_name, date: p.date, lang: p.byLang[lang].lang })),
      ...feedForLang.items,
    ];
    const featured = testimonials
      .map((e) => ({ ...e.byLang[lang], featured: e.byLang[lang].data.featured !== false }))
      .sort((a, b) => b.featured - a.featured)
      .slice(0, 6);
    // The Shop link appears in the menu once at least one product is published.
    const common = { lang, hasTestimonials: featured.length > 0, hasProducts: products.length > 0 };

    let path = route(lang, 'home');
    write(path, layout({
      ...common, path, overlayHeader: true, alternates: alternatesFor('home'),
      title: t.meta.title, description: t.meta.description,
      body: homeBody({ t, lang, root: rootFrom(path), testimonials: featured, news: homeNews, notes }),
    }));

    path = route(lang, 'news');
    write(path, layout({
      ...common, path, alternates: alternatesFor('news'),
      title: t.news.metaTitle, description: t.news.description,
      body: newsBody({ t, lang, root: rootFrom(path), picks, feed: feedForLang }),
    }));

    path = route(lang, 'notes');
    write(path, layout({
      ...common, path, alternates: alternatesFor('notes'),
      title: t.notes.metaTitle, description: t.notes.description,
      body: notesListBody({ t, lang, root: rootFrom(path), notes }),
    }));

    for (const note of notes) {
      path = route(lang, 'notes', note.slug);
      write(path, layout({
        ...common, path, ogType: 'article', alternates: alternatesFor('notes', note.slug),
        title: `${note.byLang[lang].data.title} | ${t.notes.title}`, description: noteDescription(note, lang),
        body: noteBody({ t, lang, root: rootFrom(path), note }),
      }));
    }
    path = route(lang, 'shop');
    write(path, layout({
      ...common, path, alternates: alternatesFor('shop'),
      title: t.shop.metaTitle, description: t.shop.description,
      body: shopListBody({ t, lang, root: rootFrom(path), products }),
    }));

    for (const product of products) {
      path = route(lang, 'shop', product.slug);
      write(path, layout({
        ...common, path, ogType: 'product', alternates: alternatesFor('shop', product.slug),
        title: productTitle(product, lang), description: productDescription(product, lang),
        head: productJsonLd(product, lang),
        // The phone bar's WhatsApp button also asks about this product.
        whatsappText: orderMessage(product, t, lang),
        body: productBody({ t, lang, root: rootFrom(path), product }),
      }));
    }
    count += 4 + notes.length + products.length;
  }

  console.log(`Rendered ${count} pages (${testimonials.length} testimonials, ${picks.length} news picks, ${feed.items.length} feed headlines, ${notes.length} editor's notes, ${products.length} products)`);
}
