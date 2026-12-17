// Pulls headlines for the World agri news page from the RSS/Atom feeds listed
// in src/data/news-feeds.json. Only the headline, date, source and a short
// extract are kept; every story links to the publisher's own page.
//
// The last good result is saved in .cache/news-feed.json (the deploy workflow
// keeps that folder between runs). If every feed fails, or NEWS_FEEDS=off is
// set (handy for local work), the saved result is used instead.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { XMLParser } from 'fast-xml-parser';
import { clip, plainText, readJson, safeUrl, toDate } from './util.mjs';

const CACHE = '.cache/news-feed.json';
const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: '@', textNodeName: '#text', processEntities: true, htmlEntities: true });

const text = (v) => (v == null ? '' : typeof v === 'object' ? String(v['#text'] ?? '') : String(v));
const list = (v) => (v == null ? [] : Array.isArray(v) ? v : [v]);

function atomLink(links) {
  const all = list(links);
  const alt = all.find((l) => !l['@rel'] || l['@rel'] === 'alternate') ?? all[0];
  return alt?.['@href'] ?? text(alt);
}

export function parseFeed(xml, feed) {
  const doc = parser.parse(xml);
  const rssItems = list(doc?.rss?.channel?.item ?? doc?.['rdf:RDF']?.item);
  const atomItems = list(doc?.feed?.entry);
  const raw = rssItems.length
    ? rssItems.map((i) => ({
        title: text(i.title),
        url: text(i.link) || text(i.guid),
        date: text(i.pubDate) || text(i['dc:date']),
        summary: text(i.description),
        source: text(i.source),
      }))
    : atomItems.map((e) => ({
        title: text(e.title),
        url: atomLink(e.link),
        date: text(e.published) || text(e.updated),
        summary: text(e.summary) || text(e.content),
        source: '',
      }));

  return raw.map((r) => {
    let title = plainText(r.title);
    let source = feed.aggregator ? plainText(r.source) : feed.name;
    // Google News titles end with " - Publisher".
    if (feed.aggregator && source && title.endsWith(` - ${source}`)) title = title.slice(0, -(source.length + 3));
    let summary = plainText(r.summary);
    // Aggregator descriptions only repeat the headline and links.
    if (feed.aggregator || summary.startsWith(title)) summary = '';
    return {
      title,
      url: safeUrl(r.url),
      date: toDate(r.date)?.toISOString() ?? null,
      summary: clip(summary.replace(/\s*(The post .* appeared first on .*|Continue reading.*|Read more.*)$/i, '')),
      source: source || feed.name,
      lang: feed.lang,
      region: feed.region ?? 'Global',
      origin: 'feed',
    };
  });
}

async function fetchFeed(feed) {
  const res = await fetch(feed.url, {
    headers: { 'user-agent': 'Mozilla/5.0 (compatible; NusaSuburSite/1.0; +https://nusasu.github.io/Webdesign/)', accept: 'application/rss+xml, application/atom+xml, application/xml, text/xml' },
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return parseFeed(await res.text(), feed);
}

const norm = (s) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

export async function loadFeedNews() {
  const config = readJson('src/data/news-feeds.json');
  const cached = existsSync(CACHE) ? JSON.parse(readFileSync(CACHE, 'utf8')) : { fetchedAt: null, items: [] };
  if (process.env.NEWS_FEEDS === 'off') return cached;

  const cutoff = Date.now() - config.max_age_days * 86400e3;
  const results = await Promise.allSettled(config.feeds.map(fetchFeed));
  const items = [];
  results.forEach((r, i) => {
    const feed = config.feeds[i];
    if (r.status === 'rejected') return console.warn(`News feed skipped: ${feed.name} (${r.reason?.message ?? r.reason})`);
    const keep = r.value
      .filter((it) => it.title && it.url && it.date && new Date(it.date).getTime() >= cutoff)
      .filter((it) => !feed.keep_if || feed.keep_if.some((w) => `${it.title} ${it.summary}`.toLowerCase().includes(w.toLowerCase())))
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, config.per_feed);
    console.log(`News feed ok: ${feed.name} (${keep.length} items)`);
    items.push(...keep);
  });

  if (!items.length) {
    console.warn('No feed items fetched; using the last saved news.');
    return cached;
  }

  const seen = new Set();
  const unique = items
    .sort((a, b) => b.date.localeCompare(a.date))
    .filter((it) => {
      const key = norm(it.title);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, config.max_items);

  const result = { fetchedAt: new Date().toISOString(), items: unique };
  mkdirSync('.cache', { recursive: true });
  writeFileSync(CACHE, JSON.stringify(result, null, 2));
  return result;
}
