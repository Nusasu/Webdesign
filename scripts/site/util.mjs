// Small helpers shared by the page templates.
import { readFileSync } from 'node:fs';

export const readJson = (path) => JSON.parse(readFileSync(path, 'utf8'));

export const site = readJson('src/data/site.json');
/** Official social media links, edited in /admin > Social media. */
export const social = readJson('src/data/social.json');
export const strings = Object.fromEntries(site.languages.map((l) => [l, readJson(`src/i18n/${l}.json`)]));

const ENTITIES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
/** Escape text for use in HTML text or attribute values. */
export const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => ENTITIES[c]);

/**
 * Site text from the CMS is plain text with two marks:
 *   **words**  shown highlighted (white)
 *   *word*     every A in the word gets the brand gradient (the Λ signature, for headlines)
 */
export const rich = (text) =>
  esc(text)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, (_, word) => word.replace(/[aA]/g, (a) => `<span class="lambda">${a}</span>`));

/** Fill {name} slots in a translated string. Values are escaped. */
export const fill = (template, values) => template.replace(/\{(\w+)\}/g, (_, k) => esc(values[k] ?? ''));

/** Only allow http(s) links from content and feeds. */
export const safeUrl = (url) => (/^https?:\/\//i.test(String(url ?? '').trim()) ? String(url).trim() : null);

export const toDate = (value) => {
  if (!value) return null;
  const d = value instanceof Date ? value : new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
};

export function formatDate(date, lang) {
  const d = toDate(date);
  if (!d) return '';
  return new Intl.DateTimeFormat(strings[lang].locale, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kuala_Lumpur' }).format(d);
}

export const isoDate = (date) => toDate(date)?.toISOString().slice(0, 10) ?? '';

/** Path of a page from the site root, e.g. "en/news/". */
export const route = (lang, page, slug = '') => site.routes[lang][page] + (slug ? `${slug}/` : '');

/** Relative prefix from a page back to the site root, e.g. "../../" for "en/news/". */
export const rootFrom = (path) => '../'.repeat(path.split('/').filter(Boolean).length);

/** Plain text from HTML: drops tags, decodes common entities, collapses spaces. */
export function plainText(html) {
  return String(html ?? '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&(amp|lt|gt|quot|apos|#39);/g, (m) => ({ '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&apos;': "'", '&#39;': "'" })[m])
    .replace(/\s+/g, ' ')
    .trim();
}

/** Shorten text to about n characters on a word boundary. */
export function clip(text, n = 220) {
  if (text.length <= n) return text;
  const cut = text.slice(0, n);
  return `${cut.slice(0, cut.lastIndexOf(' ') > n * 0.6 ? cut.lastIndexOf(' ') : n).replace(/[\s,.;:–-]+$/, '')}…`;
}
