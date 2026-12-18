// World agri news page: CMS picks first, then automatic feed headlines.
import { markdown } from '../content.mjs';
import { esc, fill, formatDate, isoDate, safeUrl } from '../util.mjs';

function pickCard(entry, t, lang, root) {
  const { data, body, lang: entryLang } = entry.byLang[lang];
  const url = safeUrl(data.source_url);
  return `
        <li>
          <article class="card border-green/40" lang="${entryLang}">
            <p class="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs uppercase tracking-widest">
              <span class="rounded-full bg-green/15 px-2.5 py-1 text-green">${esc(t.news.pick)}</span>
              <span class="text-soft-cyan">${esc(data.source_name)} · <time datetime="${isoDate(entry.date)}">${formatDate(entry.date, lang)}</time></span>
            </p>
            <h2 class="mt-3 font-sans text-xl normal-case tracking-normal">${esc(data.title)}</h2>
            <p class="mt-2">${esc(data.summary)}</p>
            ${body ? `<div class="prose-dark mt-4 border-l-2 border-green/60 pl-4"><p class="text-xs uppercase tracking-widest text-green">${esc(t.news.ourTake)}</p>${markdown(body, root)}</div>` : ''}
            ${url ? `<a class="mt-4 inline-flex items-center gap-2" href="${esc(url)}" target="_blank" rel="noopener" data-leave="${esc(data.source_name)}">${fill(t.news.readAt, { source: data.source_name })}<svg class="size-4" aria-hidden="true"><use href="#i-external"/></svg><span class="sr-only"> (${esc(t.a11y.opensNewTab)})</span></a>` : ''}
          </article>
        </li>`;
}

function feedItem(item, t, lang) {
  const otherLang = item.lang !== lang ? `<span class="rounded-full border border-navy-700 px-2 py-0.5 normal-case tracking-normal text-mist">${esc(t.news.inLang[item.lang] ?? item.lang)}</span>` : '';
  return `
        <li class="py-5">
          <p class="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs uppercase tracking-widest text-soft-cyan">
            <span>${esc(item.source)}</span><span aria-hidden="true">·</span><time datetime="${isoDate(item.date)}">${formatDate(item.date, lang)}</time>${otherLang}
          </p>
          <h2 class="mt-2 font-sans text-lg normal-case tracking-normal" lang="${item.lang}">
            <a class="text-white hover:text-lime" href="${esc(item.url)}" target="_blank" rel="noopener" data-leave="${esc(item.source)}">${esc(item.title)}<svg class="ml-1.5 inline size-4 align-[-0.1em] text-mist" aria-hidden="true"><use href="#i-external"/></svg><span class="sr-only"> (${esc(t.a11y.opensNewTab)})</span></a>
          </h2>
          ${item.summary ? `<p class="mt-2 text-sm" lang="${item.lang}">${esc(item.summary)}</p>` : ''}
        </li>`;
}

/** Headlines shown before the "see more" button. */
const FIRST = 10;

export function newsBody({ t, lang, root, picks, feed }) {
  const items = feed.items;
  const empty = !picks.length && !items.length;
  return `
    <section class="pt-12 pb-10 sm:pt-16">
      <div class="container-page">
        <p class="eyebrow"><svg class="mr-2 inline size-4 align-[-0.2em]" aria-hidden="true"><use href="#i-globe"/></svg>${esc(t.updates.eyebrow)}</p>
        <h1 class="mt-4 text-h1">${esc(t.news.title)}</h1>
        <p class="mt-4 max-w-2xl">${esc(t.news.lead)}</p>
        ${feed.fetchedAt ? `<p class="mt-3 text-sm text-mist/80">${fill(t.news.updated, { date: formatDate(feed.fetchedAt, lang) })}</p>` : ''}
      </div>
    </section>
    <section class="pb-16">
      <div class="container-page max-w-3xl">
        ${picks.length ? `<ul class="space-y-5">${picks.map((p) => pickCard(p, t, lang, root)).join('')}\n        </ul>` : ''}
        ${items.length ? `<ul class="${picks.length ? 'mt-8 ' : ''}divide-y divide-navy-700 border-y border-navy-700">${items.slice(0, FIRST).map((i) => feedItem(i, t, lang)).join('')}\n        </ul>` : ''}
        ${items.length > FIRST ? `<!-- The rest stay folded until the visitor asks for them (works without JavaScript). -->
        <details class="more-news">
          <summary class="btn-secondary mt-6 w-full cursor-pointer text-center tracking-[0.2em] sm:w-auto">${esc(fill(t.news.more, { count: items.length - FIRST }))}</summary>
          <ul class="divide-y divide-navy-700 border-b border-navy-700">${items.slice(FIRST).map((i) => feedItem(i, t, lang)).join('')}\n          </ul>
        </details>` : ''}
        ${empty ? `<p class="card border-dashed bg-navy-950">${esc(t.news.empty)}</p>` : ''}
        <p class="mt-8 text-xs text-mist/80">${esc(t.news.disclaimer)}</p>
      </div>
    </section>`;
}
