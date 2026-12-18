// Builds every HTML page, in each language, into dist/.
//   Bahasa Melayu (default): /, /berita/, /catatan-editor/, /catatan-editor/<slug>/
//   English:                 /en/, /en/news/, /en/editors-note/, /en/editors-note/<slug>/
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { loadCollection } from './content.mjs';
import { loadFeedNews } from './feeds.mjs';
import { layout } from './layout.mjs';
import { homeBody } from './pages/home.mjs';
import { newsBody } from './pages/news.mjs';
import { noteBody, noteDescription, notesListBody } from './pages/notes.mjs';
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
    const common = { lang, hasTestimonials: featured.length > 0 };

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
    count += 3 + notes.length;
  }

  console.log(`Rendered ${count} pages (${testimonials.length} testimonials, ${picks.length} news picks, ${feed.items.length} feed headlines, ${notes.length} editor's notes)`);
}
