// Editor's Note: diary list page and one page per note.
import { assetPath, markdown } from '../content.mjs';
import { clip, esc, fill, formatDate, isoDate, plainText, route, site } from '../util.mjs';

const byline = (data) => data.author || site.defaultAuthor;
const tagList = (tags, t) =>
  (tags ?? []).length
    ? `<ul class="flex flex-wrap gap-2">${tags.map((tag) => `<li class="rounded-full border border-navy-700 px-3 py-1 text-xs text-mist">${esc(t.tags[tag] ?? tag)}</li>`).join('')}</ul>`
    : '';

export function notesListBody({ t, lang, root, notes }) {
  const cards = notes
    .map((note) => {
      const { data, body, lang: noteLang } = note.byLang[lang];
      const href = root + route(lang, 'notes', note.slug);
      const excerpt = data.excerpt || clip(plainText(markdown(body, root)), 200);
      const cover = data.cover
        ? `<img src="${esc(assetPath(data.cover, root))}" alt="${esc(data.cover_alt ?? '')}" loading="lazy" class="aspect-[16/9] w-full rounded-xl object-cover">`
        : '';
      return `
        <li>
          <article class="card flex flex-col gap-4 sm:p-8" lang="${noteLang}">
            ${cover}
            <p class="text-xs uppercase tracking-widest text-soft-cyan"><time datetime="${isoDate(note.date)}">${formatDate(note.date, lang)}</time> · ${fill(t.notes.by, { author: byline(data) })}</p>
            <h2 class="text-h2"><a class="text-white hover:text-lime hover:no-underline" href="${href}">${esc(data.title)}</a></h2>
            <p>${esc(excerpt)}</p>
            <div class="flex flex-wrap items-center justify-between gap-4">${tagList(data.tags, t)}<a href="${href}" class="ml-auto">${esc(t.notes.read)}</a></div>
          </article>
        </li>`;
    })
    .join('');

  return `
    <section class="pt-12 pb-10 sm:pt-16">
      <div class="container-page">
        <p class="eyebrow">Nusa Subur</p>
        <h1 class="mt-4 text-h1">${esc(t.notes.title)}</h1>
        <p class="mt-4 max-w-2xl">${esc(t.notes.lead)}</p>
      </div>
    </section>
    <section class="pb-16">
      <div class="container-page max-w-3xl">
        ${notes.length ? `<ul class="space-y-6">${cards}\n        </ul>` : `<p class="card border-dashed bg-navy-950">${esc(t.notes.empty)}</p>`}
      </div>
    </section>`;
}

export function noteBody({ t, lang, root, note }) {
  const { data, body, lang: noteLang, fallback } = note.byLang[lang];
  const cover = data.cover
    ? `<img src="${esc(assetPath(data.cover, root))}" alt="${esc(data.cover_alt ?? '')}" class="mt-8 aspect-[16/9] w-full rounded-card object-cover">`
    : '';
  return `
    <article lang="${noteLang}">
      <header class="pt-10 pb-10 sm:pt-14">
        <div class="container-page max-w-3xl">
          <a class="text-sm" href="${root + route(lang, 'notes')}" lang="${lang}">${esc(t.notes.back)}</a>
          <p class="eyebrow mt-6" lang="${lang}">${esc(t.notes.title)}</p>
          <h1 class="mt-4 text-h1">${esc(data.title)}</h1>
          <p class="mt-4 text-sm text-mist"><time datetime="${isoDate(note.date)}">${formatDate(note.date, lang)}</time> · ${fill(t.notes.by, { author: byline(data) })}</p>
          ${fallback ? `<p class="mt-4 inline-block rounded-full border border-soft-cyan/50 px-3 py-1 text-xs text-soft-cyan" lang="${lang}">${esc(t.notes.otherLang)}</p>` : ''}
          ${cover}
        </div>
      </header>
      <!-- Light section: easier to read long text, also outdoors in bright sun -->
      <div class="section-light py-12 sm:py-16">
        <div class="container-page max-w-3xl">
          <div class="prose-note">${markdown(body, root)}</div>
          <div class="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-line-light pt-6">
            <p class="text-slate">— ${esc(byline(data))}, Nusa Subur</p>
            <a href="${root + route(lang, 'notes')}" lang="${lang}">${esc(t.notes.back)}</a>
          </div>
        </div>
      </div>
    </article>`;
}

export const noteDescription = (note, lang) => {
  const { data, body } = note.byLang[lang];
  return data.excerpt || clip(plainText(markdown(body, '')), 160);
};
