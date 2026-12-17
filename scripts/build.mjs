// Builds the site into dist/:
//   1. copies static files (images, icons, fonts, /admin, styleguide) from src/
//   2. renders every page in Bahasa Melayu and English (scripts/site/render.mjs)
// CSS is compiled separately by the Tailwind CLI (see package.json).
// Usage: node scripts/build.mjs [--watch] [--pages-only]
import { spawnSync } from 'node:child_process';
import { cpSync, rmSync, mkdirSync, watch } from 'node:fs';
import { join, relative } from 'node:path';
import { renderPages } from './site/render.mjs';

const SRC = 'src';
const DIST = 'dist';
// styles: compiled by Tailwind. content, i18n, data: turned into pages by scripts/site/.
const SKIP = new Set(['styles', 'content', 'i18n', 'data'].map((d) => join(SRC, d)));
const PAGE_SOURCES = ['content', 'i18n', 'data'].map((d) => join(SRC, d));

const inside = (path, dirs) => [...dirs].some((dir) => path === dir || path.startsWith(dir + '/') || path.startsWith(dir + '\\'));
const filter = (path) => !inside(path, SKIP);

export function copyStatic({ clean = true } = {}) {
  if (clean) rmSync(DIST, { recursive: true, force: true });
  mkdirSync(DIST, { recursive: true });
  cpSync(SRC, DIST, { recursive: true, filter });
}

// Re-render in a fresh process so edited copy and templates are picked up.
// Uses the saved news headlines instead of fetching the feeds again.
const rerender = () => spawnSync(process.execPath, ['scripts/build.mjs', '--pages-only'], { stdio: 'inherit', env: { ...process.env, NEWS_FEEDS: 'off' } });

if (process.argv.includes('--pages-only')) {
  await renderPages();
} else {
  copyStatic();
  console.log(`Copied static files from ${SRC}/ to ${DIST}/`);
  await renderPages();

  if (process.argv.includes('--watch')) {
    let timer;
    const later = (fn) => { clearTimeout(timer); timer = setTimeout(fn, 150); };
    watch(SRC, { recursive: true }, (_event, file) => {
      if (!file) return;
      const path = join(SRC, file);
      if (inside(path, PAGE_SOURCES)) return later(rerender);
      if (!filter(path)) return;
      copyStatic({ clean: false });
      console.log(`Updated ${relative('.', join(DIST, file))}`);
    });
    watch('scripts/site', { recursive: true }, () => later(rerender));
  }
}
