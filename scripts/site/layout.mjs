// Page shell shared by every page: <head>, header with language switch,
// footer and the phone action bar.
import { esc, fill, rootFrom, route, site, strings } from './util.mjs';

// Reusable icons (stroke icons, inherit currentColor)
export const ICONS = `<svg width="0" height="0" class="absolute" aria-hidden="true">
    <symbol id="i-sensor" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22V11"/><path d="M8 22h8"/><rect x="8" y="3" width="8" height="8" rx="2"/><path d="M5 5.5a8 8 0 0 0 0 3M19 5.5a8 8 0 0 1 0 3"/></symbol>
    <symbol id="i-drone" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="6" height="6" rx="1.5"/><path d="M9 9 6 6M15 9l3-3M9 15l-3 3M15 15l3 3"/><circle cx="5" cy="5" r="2.5"/><circle cx="19" cy="5" r="2.5"/><circle cx="5" cy="19" r="2.5"/><circle cx="19" cy="19" r="2.5"/></symbol>
    <symbol id="i-drop" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3s6 6.6 6 11a6 6 0 0 1-12 0c0-4.4 6-11 6-11Z"/><path d="M9.5 14.5a2.5 2.5 0 0 0 2.5 2.5"/></symbol>
    <symbol id="i-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></symbol>
    <symbol id="i-chat" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20l1.3-3.9A8 8 0 1 1 8 19.1L4 20Z"/><path d="M9 10.5c.3 1.8 2.2 3.7 4 4l1.2-1.1 1.8.9-.5 1.4c-3 .4-7-3.6-6.6-6.6l1.4-.5.9 1.8L9 10.5Z"/></symbol>
    <symbol id="i-sprout" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21v-9"/><path d="M12 12c0-4 3-7 8-7 0 4-3 7-8 7Z"/><path d="M12 14c0-3.3-2.5-6-7-6 0 3.3 2.5 6 7 6Z"/><path d="M7 21h10"/></symbol>
    <symbol id="i-estate" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 20h18"/><path d="M3 15h18M3 10h18"/><path d="M8 5v15M16 5v15"/><path d="M3 5h18"/></symbol>
    <symbol id="i-chart" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4v16h16"/><path d="m7 15 4-4 3 3 5-6"/></symbol>
    <symbol id="i-globe" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3Z"/></symbol>
    <symbol id="i-external" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></symbol>
    <symbol id="i-arrow-up" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5"/><path d="m5 12 7-7 7 7"/></symbol>
    <symbol id="i-tool" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 6.5a4 4 0 0 0 5 5L12 19a2.1 2.1 0 0 1-3-3l7.5-7.5a4 4 0 0 1-2-2Z"/><path d="M14.5 6.5 17 4l3 3-2.5 2.5"/><path d="M4 20l2.5-2.5"/></symbol>
    <symbol id="i-box" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z"/><path d="m4 7.5 8 4.5 8-4.5M12 12v9"/></symbol>
    <symbol id="i-barn" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10 12 4l9 6v10H3V10Z"/><path d="M9 20v-6h6v6M9 14l6 6M15 14l-6 6"/></symbol>
    <symbol id="i-fish" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 12c3.5-4.5 9-6 13.5-2L20 7v10l-4-3c-4.5 4-10 2.5-13.5-2Z"/><path d="M7 11.5h.01"/></symbol>
    <symbol id="i-menu" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></symbol>
  </svg>`;

// Changes on every deploy so phones fetch the new CSS instead of a cached copy.
const ASSET_VERSION = (process.env.GITHUB_SHA ?? Date.now().toString(36)).slice(0, 8);

// TODO: add the WhatsApp number once it can be published, e.g. https://wa.me/60123456789?text=...
export const whatsapp = (message) => `https://wa.me/?text=${encodeURIComponent(message)}`;

/**
 * Asks before a news link opens the publisher's site in a new tab.
 * Uses the native <dialog> (Esc closes it, focus stays inside while open).
 * Without JavaScript the links still open in a new tab.
 */
function leaveDialog(t) {
  return `
  <dialog id="leave" class="leave-dialog" aria-labelledby="leave-title" aria-describedby="leave-text">
    <form method="dialog" class="rounded-card border border-navy-700 bg-navy-900 p-5 shadow-card">
      <h2 id="leave-title" class="text-sm tracking-[0.2em]">${esc(t.leave.title)}</h2>
      <p id="leave-text" class="mt-2 text-mist">${fill(t.leave.text, { source: '\u0000' }).replace('\u0000', '<strong data-leave-source class="text-white"></strong>')}</p>
      <label class="mt-3 flex min-h-11 w-fit cursor-pointer items-center gap-2.5 text-sm text-mist">
        <input type="checkbox" name="remember" class="check">${esc(t.leave.remember)}
      </label>
      <div class="mt-3 grid grid-cols-2 gap-2">
        <button value="stay" class="btn-secondary min-h-11 whitespace-nowrap px-2 text-[0.65rem] tracking-[0.12em]">${esc(t.leave.stay)}</button>
        <button value="go" class="btn-primary min-h-11 whitespace-nowrap px-2 text-[0.65rem] tracking-[0.12em]" autofocus>${esc(t.leave.continue)}</button>
      </div>
    </form>
  </dialog>
  <script>
    (() => {
      const dialog = document.getElementById('leave');
      if (!dialog || typeof dialog.showModal !== 'function') return;
      const KEY = 'nusa-leave-ok';
      const remembered = () => { try { return sessionStorage.getItem(KEY) === '1'; } catch { return false; } };
      let link = null;
      document.addEventListener('click', (e) => {
        const a = e.target.closest('a[data-leave]');
        if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || remembered()) return;
        e.preventDefault();
        link = a;
        dialog.querySelector('[data-leave-source]').textContent = a.dataset.leave || a.hostname;
        dialog.returnValue = '';
        dialog.showModal();
      });
      // Tap outside the box = stay.
      dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close('stay'); });
      dialog.addEventListener('close', () => {
        const box = dialog.querySelector('[name=remember]');
        if (dialog.returnValue === 'go' && link) {
          if (box.checked) { try { sessionStorage.setItem(KEY, '1'); } catch {} }
          window.open(link.href, '_blank', 'noopener');
        }
        box.checked = false;
        link?.focus();
        link = null;
      });
    })();
  </script>`;
}

/**
 * @param {object} page
 * @param {string} page.lang
 * @param {string} page.path       output path from the site root, e.g. "en/news/"
 * @param {Record<string,string>} page.alternates  same page in each language (paths from root)
 * @param {string} page.title
 * @param {string} page.description
 * @param {string} page.body       HTML inside <main>
 * @param {boolean} [page.hasTestimonials]
 * @param {boolean} [page.hasProducts]    show the Shop link (only once a product is published)
 * @param {string} [page.head]            extra tags for <head> (e.g. structured data)
 * @param {string} [page.whatsappText]    message typed into WhatsApp by the phone bar button
 * @param {string} [page.ogType]
 * @param {boolean} [page.overlayHeader]  header floats over the first section (home page)
 */
export function layout(page) {
  const { lang, path, alternates, title, description, body, hasTestimonials = false, hasProducts = false, head = '', whatsappText, ogType = 'website', overlayHeader = false } = page;
  const t = strings[lang];
  const root = rootFrom(path);
  const home = root + route(lang, 'home');
  const isHome = path === route(lang, 'home');
  const anchor = (id) => (isHome ? `#${id}` : `${home}#${id}`);
  const abs = (p) => site.siteUrl + p;

  const navItems = [
    [anchor('solutions'), t.nav.solutions, false],
    [anchor('how'), t.nav.how, false],
    ...(hasTestimonials ? [[anchor('testimonials'), t.nav.testimonials, false]] : []),
    [root + route(lang, 'news'), t.nav.news, path.startsWith(route(lang, 'news'))],
    [root + route(lang, 'notes'), t.nav.notes, path.startsWith(route(lang, 'notes'))],
    ...(hasProducts ? [[root + route(lang, 'shop'), t.nav.shop, path.startsWith(route(lang, 'shop'))]] : []),
    [anchor('faq'), t.nav.faq, false],
  ];
  const navLink = ([href, label, current], cls) =>
    `<li><a class="${cls}" href="${href}"${current ? ' aria-current="page"' : ''}>${esc(label)}</a></li>`;

  const langSwitch = `<nav aria-label="${esc(t.a11y.language)}" class="flex rounded-full border border-navy-700 bg-navy-950/70 p-0.5 font-display text-[0.7rem] tracking-[0.2em]">
          ${site.languages
            .map((l) => {
              const s = strings[l];
              const active = l === lang;
              return `<a href="${root + alternates[l]}" hreflang="${l}" lang="${l}" ${active ? 'aria-current="true"' : ''} title="${esc(s.langName)}"
             class="grid min-h-9 min-w-11 place-items-center rounded-full px-2.5 no-underline hover:no-underline ${active ? 'bg-soft-cyan text-navy-950' : 'text-mist hover:text-white'}">${s.langShort}<span class="sr-only"> ${esc(s.langName)}</span></a>`;
            })
            .join('\n          ')}
        </nav>`;

  return `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <meta name="theme-color" content="#010C1E">
  <link rel="canonical" href="${abs(path)}">
  ${site.languages.map((l) => `<link rel="alternate" hreflang="${l}" href="${abs(alternates[l])}">`).join('\n  ')}
  <link rel="alternate" hreflang="x-default" href="${abs(alternates[site.defaultLang])}">

  <link rel="icon" href="${root}favicon.ico" sizes="32x32">
  <link rel="icon" href="${root}favicon.svg" type="image/svg+xml">
  <link rel="apple-touch-icon" href="${root}apple-touch-icon.png">
  <link rel="manifest" href="${root}manifest.webmanifest">

  <!-- Link previews (WhatsApp, Facebook, LinkedIn). -->
  <meta property="og:type" content="${ogType}">
  <meta property="og:site_name" content="Nusa Subur">
  <meta property="og:locale" content="${t.locale.replace('-', '_')}">
  <meta property="og:url" content="${abs(path)}">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:image" content="${abs('assets/brand/share-image.png')}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">

  <link rel="preload" href="${root}assets/fonts/michroma-400.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="${root}assets/fonts/michroma-lambda.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="${root}assets/fonts/jost-400.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="${root}styles/main.css?v=${ASSET_VERSION}">
  ${head}
</head>
<body class="flex min-h-dvh flex-col pb-20 lg:pb-0">
  <span id="top" tabindex="-1" class="sr-only">Nusa Subur</span>
  <a class="skip-link" href="#main">${esc(t.a11y.skip)}</a>

  ${ICONS}

  <header class="${overlayHeader ? 'absolute inset-x-0 top-0' : 'relative border-b border-navy-700'} z-10">
    <div class="container-page flex h-20 items-center justify-between gap-3 xl:gap-6 2xl:max-w-[85rem]">
      <a href="${home}" aria-label="${esc(t.a11y.home)}" class="shrink-0">
        <img src="${root}assets/brand/logo-white-text.svg" alt="Nusa Subur" width="192" height="30" class="h-5 w-auto sm:h-8">
      </a>
      <!-- Thin divider + space so the first menu item never reads as part of the brand name -->
      <span class="hidden h-6 w-px shrink-0 bg-navy-700 xl:block" aria-hidden="true"></span>
      <nav aria-label="${esc(t.a11y.mainNav)}" class="hidden min-w-0 flex-1 xl:block">
        <ul class="flex items-center justify-center gap-4 font-display text-[0.6875rem] uppercase tracking-[0.1em] 2xl:text-xs">
          ${navItems.map((i) => navLink(i, 'whitespace-nowrap text-mist hover:text-white hover:no-underline aria-[current=page]:text-lime')).join('\n          ')}
        </ul>
      </nav>
      <div class="flex items-center gap-2">
        ${langSwitch}
        <a href="${anchor('contact')}" class="btn-secondary hidden min-h-10 whitespace-nowrap px-5 py-2 2xl:inline-flex">${esc(t.nav.demo)}</a>
        <!-- Phone and tablet menu: works without JavaScript -->
        <details class="menu relative xl:hidden">
          <summary class="grid size-11 cursor-pointer place-items-center rounded-full border border-navy-700 text-mist" aria-label="${esc(t.a11y.menu)}">
            <svg class="size-5" aria-hidden="true"><use href="#i-menu"/></svg>
          </summary>
          <ul class="absolute right-0 mt-2 w-60 rounded-card border border-navy-700 bg-navy-900 p-2 shadow-card">
            ${navItems.map((i) => navLink(i, 'block rounded-lg px-4 py-3 text-mist hover:bg-navy-800 hover:text-white hover:no-underline aria-[current=page]:text-lime')).join('\n            ')}
          </ul>
        </details>
      </div>
    </div>
  </header>

  <main id="main" class="flex-1">
${body}
  </main>

  <footer class="border-t border-navy-700 py-10 text-sm">
    <div class="container-page flex flex-col justify-between gap-8 sm:flex-row sm:items-end">
      <div>
        <img src="${root}assets/brand/logo-white-text.svg" alt="Nusa Subur" width="154" height="24" class="h-5 w-auto">
        <p class="eyebrow mt-3 text-xs">${esc(t.footer.tagline)}</p>
      </div>
      <nav aria-label="${esc(t.a11y.footerNav)}">
        <ul class="flex flex-wrap gap-x-6 gap-y-2">
          ${navItems.map((i) => navLink(i, 'text-mist')).join('\n          ')}
          <li><a class="text-mist" href="${anchor('contact')}">${esc(t.nav.contact)}</a></li>
        </ul>
      </nav>
      <p>© ${new Date().getFullYear()} Nusa Subur</p>
    </div>
  </footer>

  <!-- Phones: actions always within thumb reach -->
  <div id="action-bar" class="fixed inset-x-0 bottom-0 z-20 border-t border-navy-700 bg-navy-950/95 px-4 py-3 backdrop-blur transition-transform duration-300 data-[hidden]:translate-y-full lg:hidden">
    <div class="mx-auto flex max-w-md gap-3">
      <a class="btn flex-1 bg-green px-3 tracking-[0.2em] text-navy-950 hover:brightness-110" href="${esc(whatsapp(whatsappText ?? t.actionBar.whatsappText))}">
        <svg class="size-5 shrink-0" aria-hidden="true"><use href="#i-chat"/></svg>${esc(t.actionBar.whatsapp)}
      </a>
      <a class="btn-secondary flex-1 px-3 tracking-[0.2em]" href="${anchor('contact')}">${esc(t.actionBar.demo)}</a>
    </div>
  </div>

  <!-- Back to top: shows once the reader has scrolled past the first screen.
       Without JavaScript it is still a plain link to the top of the page. -->
  <a id="to-top" href="#top" class="to-top" data-hidden aria-label="${esc(t.a11y.toTop)}" title="${esc(t.a11y.toTop)}">
    <svg class="size-5" aria-hidden="true"><use href="#i-arrow-up"/></svg>
  </a>
${body.includes('data-leave=') ? leaveDialog(t) : ''}
  <script>
    // Hide the phone action bar while the home hero (with its own buttons) or the demo form is on screen,
    // and close the menu after a link in it is tapped.
    (() => {
      document.querySelectorAll('details.menu a').forEach((a) => a.addEventListener('click', () => a.closest('details').removeAttribute('open')));

      // Back to top: visible after one screen of scrolling. Scrolls smoothly (unless the reader
      // prefers reduced motion, handled in CSS) and moves keyboard focus back to the top.
      const toTop = document.getElementById('to-top');
      if (toTop) {
        let ticking = false;
        const update = () => { toTop.toggleAttribute('data-hidden', window.scrollY < window.innerHeight * 0.8); ticking = false; };
        window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
        update();
        toTop.addEventListener('click', (e) => {
          e.preventDefault();
          window.scrollTo({ top: 0 });
          document.getElementById('top')?.focus({ preventScroll: true });
          history.replaceState(null, '', location.pathname + location.search);
        });
      }

      const bar = document.getElementById('action-bar');
      const watched = [document.getElementById('hero'), document.getElementById('contact')].filter(Boolean);
      if (!bar || !watched.length || !('IntersectionObserver' in window)) return;
      const onScreen = new Set();
      const io = new IntersectionObserver((entries) => {
        entries.forEach((e) => (e.isIntersecting ? onScreen.add(e.target) : onScreen.delete(e.target)));
        bar.toggleAttribute('data-hidden', onScreen.size > 0);
      }, { threshold: 0.15 });
      watched.forEach((el) => io.observe(el));
    })();
  </script>
</body>
</html>
`;
}
