// Copies static files (HTML, images, icons, fonts) from src/ to dist/.
// CSS is compiled separately by the Tailwind CLI (see package.json).
// Usage: node scripts/build.mjs [--watch]
import { cpSync, rmSync, mkdirSync, watch } from 'node:fs';
import { join, relative } from 'node:path';

const SRC = 'src';
const DIST = 'dist';
// styles: compiled by Tailwind. content: CMS source files, rendered into pages by a later build step.
const SKIP = new Set([join(SRC, 'styles'), join(SRC, 'content')]);

const filter = (path) => ![...SKIP].some((dir) => path === dir || path.startsWith(dir + '/') || path.startsWith(dir + '\\'));

export function copyStatic({ clean = true } = {}) {
  if (clean) rmSync(DIST, { recursive: true, force: true });
  mkdirSync(DIST, { recursive: true });
  cpSync(SRC, DIST, { recursive: true, filter });
}

const isMain = import.meta.url === `file://${process.argv[1]}` || process.argv[1]?.endsWith('build.mjs');

if (isMain) {
  copyStatic();
  console.log(`Copied static files from ${SRC}/ to ${DIST}/`);

  if (process.argv.includes('--watch')) {
    watch(SRC, { recursive: true }, (_event, file) => {
      if (!file || !filter(join(SRC, file))) return;
      copyStatic({ clean: false });
      console.log(`Updated ${relative('.', join(DIST, file))}`);
    });
  }
}
