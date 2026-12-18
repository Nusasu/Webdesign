// Shop (Kedai): products grouped by sector (crops, livestock, fisheries), then
// by category once a sector has many products, and one page per product.
// There is no cart or online payment yet: every product has an "Order on
// WhatsApp" button that opens a chat with the product name, price and link
// already typed. Products are managed in /admin under "Shop products".
import { assetPath, markdown } from '../content.mjs';
import { whatsapp } from '../layout.mjs';
import { esc, fill, rich, route, site, strings } from '../util.mjs';

/** Category order on the page, and the icon used when a product has no photo. */
export const CATEGORIES = {
  Sensors: 'i-sensor',
  Irrigation: 'i-drop',
  'Drone services': 'i-drone',
  Feeding: 'i-box',
  'Aeration & water quality': 'i-drop',
  'Farm tools': 'i-tool',
  'Starter packages': 'i-box',
  'Spare parts': 'i-box',
};
const ORDER = Object.keys(CATEGORIES);
/** The three sectors, in page order, with their icons. Keys match the CMS "Sector" field. */
export const SECTORS = { crops: 'i-sprout', livestock: 'i-barn', fisheries: 'i-fish' };
const SECTOR_ORDER = Object.keys(SECTORS);
const sectorOf = (data) => (SECTORS[data.sector] ? data.sector : 'crops');
/** Inside a sector, products are split into one section per category once there are more than this many. */
const GROUP_FROM = 6;

const STOCK_STYLE = {
  in_stock: 'border-green/50 text-green',
  to_order: 'border-soft-cyan/50 text-soft-cyan',
  out_of_stock: 'border-coral/60 text-coral',
};

const hasPrice = (data) => data.price !== undefined && data.price !== null && data.price !== '' && Number.isFinite(Number(data.price));

/** "RM 1,250" or "RM 1,250.50" */
export const formatPrice = (value, lang) =>
  new Intl.NumberFormat(strings[lang].locale, { style: 'currency', currency: 'MYR', minimumFractionDigits: Number(value) % 1 ? 2 : 0, maximumFractionDigits: 2 }).format(Number(value));

/** Price in large type, the unit ("per set") smaller beside it. */
const priceHtml = (data, t, lang, size) =>
  hasPrice(data)
    ? `<p class="${size} text-white tabular-nums">${esc(formatPrice(data.price, lang))}${data.unit ? ` <span class="text-base text-mist">${esc(data.unit)}</span>` : ''}</p>`
    : `<p class="${size} text-white">${esc(t.shop.askPrice)}</p>`;

const priceLine = (data, t, lang) => (hasPrice(data) ? `${formatPrice(data.price, lang)}${data.unit ? ` ${data.unit}` : ''}` : t.shop.askPrice);

/** Products sorted by category order, then "Show first", then name. */
export function sortProducts(products, lang) {
  const sec = (p) => SECTOR_ORDER.indexOf(sectorOf(p.byLang[lang].data));
  const cat = (p) => (ORDER.indexOf(p.byLang[lang].data.category) + ORDER.length + 1) % (ORDER.length + 1);
  return [...products].sort(
    (a, b) =>
      sec(a) - sec(b) ||
      cat(a) - cat(b) ||
      (b.byLang[lang].data.featured === true) - (a.byLang[lang].data.featured === true) ||
      String(a.byLang[lang].data.name).localeCompare(String(b.byLang[lang].data.name), lang),
  );
}

/** The WhatsApp message for a product: name, price and page address, as plain text. */
export function orderMessage(product, t, lang) {
  const { data } = product.byLang[lang];
  const link = site.siteUrl + route(lang, 'shop', product.slug);
  const text = hasPrice(data)
    ? fill(t.shop.orderText, { product: data.name, price: priceLine(data, t, lang), link })
    : fill(t.shop.askText, { product: data.name, link });
  // fill() escapes for HTML; the message itself must be plain text.
  return text.replace(/&(amp|lt|gt|quot|#39);/g, (m) => ({ '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'" })[m]);
}

/** wa.me link with the order message already typed. */
export const orderLink = (product, t, lang) => whatsapp(orderMessage(product, t, lang));

function photo(data, root, t, cls) {
  if (data.photo) {
    return `<img src="${esc(assetPath(data.photo, root))}" alt="${esc(data.photo_alt ?? '')}" loading="lazy" class="${cls} object-cover">`;
  }
  // No photo yet: a quiet tile with the category icon, so the grid stays even.
  // Kept short on phones so the price and Order button stay near the top of the screen.
  return `<div class="${cls.replace('aspect-[4/3]', 'aspect-[5/2] sm:aspect-[4/3]')} grid place-items-center bg-navy-950 text-navy-700" role="img" aria-label="${esc(t.shop.noPhoto)}">
              <svg class="size-16 text-soft-cyan/40" aria-hidden="true"><use href="#${CATEGORIES[data.category] ?? SECTORS[sectorOf(data)]}"/></svg>
            </div>`;
}

const stockBadge = (data, t) =>
  data.stock && t.shop.stock[data.stock]
    ? `<span class="rounded-full border px-2.5 py-0.5 text-xs ${STOCK_STYLE[data.stock] ?? ''}">${esc(t.shop.stock[data.stock])}</span>`
    : '';

function orderButton(product, t, lang, extra = '') {
  const { data } = product.byLang[lang];
  const soldOut = data.stock === 'out_of_stock';
  const label = hasPrice(data) && !soldOut ? t.shop.order : t.shop.ask;
  return `<a class="btn bg-green px-4 whitespace-nowrap tracking-[0.12em] text-navy-950 hover:brightness-110 ${extra}" href="${esc(orderLink(product, t, lang))}">
              <svg class="size-5 shrink-0" aria-hidden="true"><use href="#i-chat"/></svg>${esc(label)}
            </a>`;
}

function productCard(product, t, lang, root, showCategory = false) {
  const { data, lang: entryLang } = product.byLang[lang];
  const href = root + route(lang, 'shop', product.slug);
  return `
          <li>
            <article class="card flex h-full flex-col overflow-hidden p-0" lang="${entryLang}">
              <a href="${href}" tabindex="-1" aria-hidden="true">${photo(data, root, t, 'aspect-[4/3] w-full')}</a>
              <div class="flex flex-1 flex-col gap-3 p-5">
                <p class="flex flex-wrap items-center gap-2 text-xs uppercase tracking-widest text-soft-cyan" lang="${lang}">${showCategory ? `<span>${esc(t.shop.categories[data.category] ?? data.category ?? '')}</span>` : ''}${stockBadge(data, t)}</p>
                <h3 class="font-sans text-xl normal-case tracking-normal"><a class="text-white hover:text-lime hover:no-underline" href="${href}">${esc(data.name)}</a></h3>
                <p class="text-sm">${esc(data.summary)}</p>
                <div class="mt-auto flex items-baseline justify-between gap-4 pt-2" lang="${lang}">
                  ${priceHtml(data, t, lang, 'text-2xl')}
                  <a href="${href}" class="shrink-0 text-sm">${esc(t.shop.details)}</a>
                </div>
                <div lang="${lang}">${orderButton(product, t, lang, 'w-full')}</div>
              </div>
            </article>
          </li>`;
}

function howToOrder(t) {
  return `
    <section aria-labelledby="order-how" class="border-y border-navy-700 bg-navy-900 py-10">
      <div class="container-page">
        <h2 id="order-how" class="eyebrow">${esc(t.shop.howTitle)}</h2>
        <ol class="mt-6 grid gap-6 md:grid-cols-3">
          ${t.shop.steps
            .map(
              (s, i) => `<li class="flex gap-4">
            <span class="grid size-10 shrink-0 place-items-center rounded-full border border-green/60 font-display text-sm text-green">${i + 1}</span>
            <div><h3 class="font-sans text-lg normal-case tracking-normal">${esc(s.title)}</h3><p class="mt-1 text-sm">${esc(s.text)}</p></div>
          </li>`,
            )
            .join('\n          ')}
        </ol>
        <p class="mt-6 text-xs text-mist/80">${esc(t.shop.note)}</p>
      </div>
    </section>`;
}

export function shopListBody({ t, lang, root, products }) {
  const sorted = sortProducts(products, lang);
  const catName = (c) => t.shop.categories[c] ?? c;
  const slug = (v) => String(v).toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const groupBy = (items, key) => {
    const out = [];
    for (const p of items) {
      const k = key(p.byLang[lang].data);
      if (out.at(-1)?.key !== k) out.push({ key: k, items: [] });
      out.at(-1).items.push(p);
    }
    return out;
  };
  const grid = (items, showCategory) => `<ul class="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">${items.map((p) => productCard(p, t, lang, root, showCategory)).join('')}
        </ul>`;

  // Few products in a sector: one grid with the category on each card. Many: one block per category.
  const sectorBody = (items, sector) => {
    const cats = groupBy(items, (d) => d.category ?? '');
    if (cats.length < 2 || items.length <= GROUP_FROM) return grid(items, true);
    return cats
      .map(
        (c) => `
        <section aria-labelledby="${sector}-${slug(c.key)}" class="pt-8">
          <h3 id="${sector}-${slug(c.key)}" class="flex items-center gap-2.5 text-sm tracking-[0.2em] text-soft-cyan">
            <svg class="size-5" aria-hidden="true"><use href="#${CATEGORIES[c.key] ?? 'i-box'}"/></svg>${esc(catName(c.key))}
          </h3>
          ${grid(c.items, false)}
        </section>`,
      )
      .join('');
  };

  // Sector headings and jump links only when more than one sector has products.
  const sectors = groupBy(sorted, sectorOf);
  const many = sectors.length > 1;
  const jump = many
    ? `<nav aria-label="${esc(t.shop.jump)}" class="mt-6 flex flex-wrap gap-2">
          ${sectors.map((g) => `<a class="chip gap-2 no-underline hover:no-underline" href="#${g.key}"><svg class="size-4 text-soft-cyan" aria-hidden="true"><use href="#${SECTORS[g.key]}"/></svg>${esc(t.shop.sectors[g.key])}</a>`).join('\n          ')}
        </nav>`
    : '';
  const list = many
    ? sectors
        .map(
          (g) => `
      <section id="${g.key}" aria-labelledby="${g.key}-title" class="scroll-mt-6 pt-12 first:pt-0">
        <h2 id="${g.key}-title" class="flex items-center gap-3 border-b border-navy-700 pb-4 text-h2">
          <svg class="size-7 text-lime" aria-hidden="true"><use href="#${SECTORS[g.key]}"/></svg>${esc(t.shop.sectors[g.key])}
        </h2>
        ${sectorBody(g.items, g.key)}
      </section>`,
        )
        .join('')
    : sectorBody(sorted, sectors[0]?.key ?? 'crops');

  return `
    <section class="leaf-pattern pt-12 pb-10 sm:pt-16">
      <div class="container-page">
        <p class="eyebrow">Nusa Subur</p>
        <h1 class="mt-4 text-h1">${esc(t.shop.title)}</h1>
        <p class="mt-4 max-w-2xl">${rich(t.shop.lead)}</p>
        ${jump}
      </div>
    </section>
    <div class="container-page pb-12 sm:pb-16">
      ${
        sorted.length
          ? list
          : `<div class="card mx-auto max-w-2xl border-dashed bg-navy-950">
        <p>${esc(t.shop.empty)}</p>
        <a class="btn mt-5 bg-green tracking-[0.15em] text-navy-950 hover:brightness-110" href="${esc(whatsapp(t.actionBar.whatsappText))}"><svg class="size-5 shrink-0" aria-hidden="true"><use href="#i-chat"/></svg>${esc(t.actionBar.whatsapp)}</a>
      </div>`
      }
    </div>
    ${howToOrder(t)}`;
}

export function productBody({ t, lang, root, product }) {
  const { data, body, lang: entryLang, fallback } = product.byLang[lang];
  const specs = (data.specs ?? []).filter((s) => s && (s.label || s.value));
  const back = root + route(lang, 'shop');
  return `
    <article lang="${entryLang}" class="pt-8 pb-16 sm:pt-12">
      <div class="container-page">
        <a class="text-sm" href="${back}" lang="${lang}">${esc(t.shop.back)}</a>
        <div class="mt-6 grid gap-8 lg:grid-cols-2 lg:gap-12">
          ${photo(data, root, t, 'aspect-[4/3] w-full rounded-card border border-navy-700')}
          <div class="flex flex-col gap-4">
            <p class="flex flex-wrap items-center gap-3" lang="${lang}">
              <span class="eyebrow"><a class="text-soft-cyan hover:no-underline" href="${back}#${sectorOf(data)}">${esc(t.shop.sectors[sectorOf(data)])}</a> · ${esc(t.shop.categories[data.category] ?? data.category ?? '')}</span>
              ${stockBadge(data, t)}
            </p>
            <h1 class="font-sans text-h1 normal-case tracking-normal">${esc(data.name)}</h1>
            ${fallback ? `<p class="w-fit rounded-full border border-soft-cyan/50 px-3 py-1 text-xs text-soft-cyan" lang="${lang}">${esc(t.shop.otherLang)}</p>` : ''}
            <p class="text-lg">${esc(data.summary)}</p>
            <div lang="${lang}">${priceHtml(data, t, lang, 'metric')}</div>
            <div lang="${lang}">${orderButton(product, t, lang, 'w-full sm:w-auto')}</div>
            <p class="text-sm text-mist/80" lang="${lang}">${esc(t.shop.steps[1].text)} ${esc(t.shop.note)}</p>
          </div>
        </div>
        ${
          specs.length || body
            ? `<div class="mt-12 grid gap-8 lg:grid-cols-2 lg:gap-12">
          ${
            specs.length
              ? `<section aria-labelledby="specs-title">
            <h2 id="specs-title" class="text-h3" lang="${lang}">${esc(t.shop.specs)}</h2>
            <dl class="mt-4 divide-y divide-navy-700 border-y border-navy-700">
              ${specs.map((s) => `<div class="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-4 py-3"><dt class="text-sm text-mist">${esc(s.label)}</dt><dd class="text-white">${esc(s.value)}</dd></div>`).join('\n              ')}
            </dl>
          </section>`
              : ''
          }
          ${body ? `<div class="prose-dark">${markdown(body, root)}</div>` : ''}
        </div>`
            : ''
        }
      </div>
    </article>`;
}

/** schema.org Product data, so search engines can show the price. */
export function productJsonLd(product, lang) {
  const { data } = product.byLang[lang];
  const url = site.siteUrl + route(lang, 'shop', product.slug);
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: data.name,
    description: data.summary,
    url,
    brand: { '@type': 'Brand', name: 'Nusa Subur' },
    ...(data.photo ? { image: site.siteUrl + String(data.photo).replace(/^\/+/, '') } : {}),
    ...(hasPrice(data)
      ? {
          offers: {
            '@type': 'Offer',
            price: Number(data.price).toFixed(2),
            priceCurrency: 'MYR',
            url,
            availability: `https://schema.org/${{ in_stock: 'InStock', to_order: 'PreOrder', out_of_stock: 'OutOfStock' }[data.stock] ?? 'InStock'}`,
          },
        }
      : {}),
  };
  return `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>`;
}

export const productDescription = (product, lang) => {
  const { data } = product.byLang[lang];
  return `${data.summary ?? ''}`.trim() || data.name;
};

export const productTitle = (product, lang) => `${product.byLang[lang].data.name} | ${strings[lang].shop.title} Nusa Subur`;
