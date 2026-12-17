// Reads CMS entries from src/content/<collection>/.
//
// The CMS saves one file per language: <slug>.ms.md (Bahasa Melayu, the
// default) and <slug>.en.md. An entry exists when its .ms.md file exists. If
// a language has no file or no title/quote yet, the other language is used
// and marked as a fallback so the page can say so.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse as parseYaml } from 'yaml';
import { marked } from 'marked';
import { site } from './util.mjs';

const CONTENT = 'src/content';
const SHOW_DRAFTS = process.env.INCLUDE_DRAFTS === '1';

function readEntry(path) {
  const raw = readFileSync(path, 'utf8');
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) return { data: {}, body: raw.trim() };
  return { data: parseYaml(match[1]) ?? {}, body: match[2].trim() };
}

/** CMS image paths start with /assets/uploads; make them relative to the page. */
export const assetPath = (path, root) => (path ? String(path).replace(/^\/+/, root) : '');

/** Markdown to HTML, with upload paths made relative to the page. */
export const markdown = (md, root) => marked.parse(md ?? '').replace(/(src|href)="\/assets\//g, `$1="${root}assets/`);

const looksPlaceholder = (entry) => /PLACEHOLDER/.test(JSON.stringify(entry));

/**
 * @param {string} collection folder name under src/content
 * @param {string} mainField a field that must be filled for a language to count as translated
 * @returns {Array<{slug: string, date: Date|null, draft: boolean, byLang: Record<string, {data, body, fallback: boolean, lang: string}>}>}
 */
export function loadCollection(collection, mainField = 'title') {
  const dir = join(CONTENT, collection);
  if (!existsSync(dir)) return [];
  const [defaultLang, ...others] = site.languages;
  const slugs = readdirSync(dir)
    .filter((f) => f.endsWith(`.${defaultLang}.md`))
    .map((f) => f.slice(0, -`.${defaultLang}.md`.length));

  const entries = slugs.map((slug) => {
    const files = Object.fromEntries(
      site.languages.map((lang) => {
        const p = join(dir, `${slug}.${lang}.md`);
        return [lang, existsSync(p) ? readEntry(p) : null];
      }),
    );
    const main = files[defaultLang];
    const has = (f) => f && String(f.data[mainField] ?? '').trim() !== '';
    const byLang = {};
    for (const lang of site.languages) {
      const own = files[lang];
      if (has(own)) {
        // Fields the CMS duplicates (date, photo, flags) come from the main file if missing.
        byLang[lang] = { data: { ...main.data, ...own.data }, body: own.body || '', lang, fallback: false };
      } else {
        const other = has(main) ? defaultLang : others.find((l) => has(files[l]));
        byLang[lang] = other ? { ...files[other], data: { ...main.data, ...files[other].data }, lang: other, fallback: true } : null;
      }
    }
    const date = main.data.date ? new Date(main.data.date) : null;
    return { slug, date, draft: main.data.draft === true, byLang, placeholder: looksPlaceholder(files) };
  });

  return entries
    .filter((e) => e.byLang[defaultLang])
    // Hidden entries and untouched placeholders never reach the public site.
    .filter((e) => SHOW_DRAFTS || (!e.draft && !e.placeholder))
    .sort((a, b) => (b.date?.getTime() ?? 0) - (a.date?.getTime() ?? 0));
}
