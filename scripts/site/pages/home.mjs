// Home page. All copy comes from src/i18n/<lang>.json.
import { assetPath } from '../content.mjs';
import { socialLinks, whatsapp } from '../layout.mjs';
import { clip, esc, formatDate, isoDate, plainText, rich, route } from '../util.mjs';

const check = (cls = 'mt-0.5 size-4 shrink-0 text-green') => `<svg class="${cls}" aria-hidden="true"><use href="#i-check"/></svg>`;

function testimonialsSection(t, items, root) {
  if (!items.length) return ''; // No real testimonial yet: the whole section stays off the page.
  const cards = items
    .map(({ data, lang }) => {
      const photo = data.photo
        ? `<img src="${esc(assetPath(data.photo, root))}" alt="${esc(data.photo_alt ?? '')}" width="56" height="56" loading="lazy" class="size-14 shrink-0 rounded-full object-cover">`
        : `<span class="grid size-14 shrink-0 place-items-center rounded-full border border-line-light bg-cloud font-display text-lg text-teal-700" aria-hidden="true">${esc(String(data.name).trim().charAt(0))}</span>`;
      const result = data.result?.value
        ? `<p class="flex items-baseline gap-2 border-t border-line-light pt-4"><span class="metric text-3xl text-teal-700">${esc(data.result.value)}</span><span class="text-sm text-slate">${esc(data.result.label ?? '')}</span></p>`
        : '';
      return `
          <figure class="flex flex-col gap-5 rounded-card border border-line-light bg-white p-6" lang="${lang}">
            <blockquote class="flex-1 text-lg text-navy-950"><p>“${esc(data.quote)}”</p></blockquote>
            ${result}
            <figcaption class="flex items-center gap-4">
              ${photo}
              <span class="text-sm text-slate"><span class="block text-base text-navy-950">${esc(data.name)}</span>${esc([data.role, data.farm].filter(Boolean).join(', '))}<br>${esc([data.crop, data.location].filter(Boolean).join(' · '))}</span>
            </figcaption>
          </figure>`;
    })
    .join('');
  return `
    <!-- TESTIMONIALS (only rendered once a real testimonial is published in the CMS) -->
    <section id="testimonials" aria-labelledby="testimonials-title" class="section section-light border-t border-line-light">
      <div class="container-page">
        <p class="eyebrow text-teal-700">${esc(t.testimonials.eyebrow)}</p>
        <h2 id="testimonials-title" class="mt-3 max-w-3xl text-h1">${esc(t.testimonials.title)}</h2>
        <div class="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">${cards}
        </div>
      </div>
    </section>`;
}

function updatesSection(t, lang, root, news, notes) {
  const newsItems = news.slice(0, 3);
  const note = notes[0];
  const newsList = newsItems.length
    ? `<ul class="divide-y divide-navy-700 border-y border-navy-700">${newsItems
        .map(
          (n) => `
            <li class="py-4">
              <p class="text-xs uppercase tracking-widest text-soft-cyan">${esc(n.source)} · <time datetime="${isoDate(n.date)}">${formatDate(n.date, lang)}</time></p>
              <a class="mt-1 block text-white hover:text-lime" href="${esc(n.url)}" target="_blank" rel="noopener" data-leave="${esc(n.source)}" lang="${n.lang}">${esc(n.title)}<span class="sr-only"> (${esc(t.a11y.opensNewTab)})</span></a>
            </li>`,
        )
        .join('')}
          </ul>`
    : `<p class="text-mist">${esc(t.updates.noNews)}</p>`;

  const noteCard = note
    ? (() => {
        const { data, body, lang: noteLang } = note.byLang[lang];
        const href = root + route(lang, 'notes', note.slug);
        const excerpt = data.excerpt || clip(plainText(body), 180);
        return `
          <article class="card flex h-full flex-col" lang="${noteLang}">
            <p class="text-xs uppercase tracking-widest text-soft-cyan"><time datetime="${isoDate(note.date)}">${formatDate(note.date, lang)}</time></p>
            <h3 class="mt-3 text-h3"><a class="text-white hover:text-lime hover:no-underline" href="${href}">${esc(data.title)}</a></h3>
            <p class="mt-3 flex-1">${esc(excerpt)}</p>
            <a class="mt-5 inline-block" href="${href}">${esc(t.updates.readNote)}</a>
          </article>`;
      })()
    : `<div class="card flex h-full flex-col justify-center border-dashed bg-navy-950"><p>${esc(t.updates.noNotes)}</p></div>`;

  return `
    <!-- NEWS + EDITOR'S NOTE -->
    <section id="updates" aria-labelledby="updates-title" class="section border-t border-navy-700 bg-navy-900">
      <div class="container-page">
        <p class="eyebrow">${esc(t.updates.eyebrow)}</p>
        <h2 id="updates-title" class="mt-3 max-w-3xl text-h1">${esc(t.updates.title)}</h2>
        <div class="mt-10 grid gap-10 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <div class="mb-4 flex items-baseline justify-between gap-4">
              <h3 class="text-h3">${esc(t.updates.newsTitle)}</h3>
              <a class="shrink-0 text-sm" href="${root + route(lang, 'news')}">${esc(t.updates.allNews)}</a>
            </div>
            ${newsList}
          </div>
          <div class="flex flex-col">
            <div class="mb-4 flex items-baseline justify-between gap-4">
              <h3 class="text-h3">${esc(t.updates.noteTitle)}</h3>
              <a class="shrink-0 text-sm" href="${root + route(lang, 'notes')}">${esc(t.updates.allNotes)}</a>
            </div>
            ${noteCard}
          </div>
        </div>
      </div>
    </section>`;
}

export function homeBody({ t, lang, root, testimonials, news, notes }) {
  const sc = t.app.screen;
  const follow = socialLinks(t);
  return `
    <!-- 1. HERO -->
    <section id="hero" class="leaf-pattern overflow-hidden pt-28 pb-14 sm:pt-36 sm:pb-20">
      <div class="container-page grid items-center gap-12 lg:grid-cols-[1.35fr_1fr]">
        <div>
          <p class="eyebrow">${esc(t.hero.eyebrow)}</p>
          <h1 class="mt-4 text-display">${rich(t.hero.title)}</h1>
          <p class="mt-6 max-w-xl text-lg sm:text-xl">${esc(t.hero.lead)}</p>
          <div class="mt-8 flex flex-col gap-3 sm:flex-row">
            <a class="btn-primary" href="#contact">${esc(t.nav.demo)}</a>
            <a class="btn-secondary" href="${whatsapp(t.hero.whatsappText)}">
              <svg class="size-5 shrink-0" aria-hidden="true"><use href="#i-chat"/></svg>${esc(t.hero.whatsapp)}
            </a>
          </div>
          <ul class="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-mist">
            ${t.hero.points.map((p) => `<li class="flex items-center gap-2">${check('size-4 text-green')}${esc(p)}</li>`).join('\n            ')}
          </ul>
        </div>

        <!-- Emblem with a live field reading card. On phones only the card shows. -->
        <div class="relative mx-auto w-full max-w-sm">
          <img src="${root}assets/brand/emblem.svg" alt="" width="470" height="570" class="ml-auto hidden w-full max-w-[15rem] lg:block" fetchpriority="high">
          <figure class="card relative border-navy-700/80 bg-navy-900/90 backdrop-blur lg:absolute lg:-bottom-10 lg:-left-6 lg:w-64" aria-label="${esc(t.hero.card.label)}">
            <div class="flex items-center justify-between text-sm">
              <span class="text-white">${esc(t.hero.card.block)}</span>
              <span class="flex items-center gap-1.5 text-xs text-green"><span class="size-2 rounded-full bg-green"></span>${esc(t.hero.card.live)}</span>
            </div>
            <p class="mt-3 text-xs uppercase tracking-widest text-mist">${esc(t.hero.card.metric)}</p>
            <p class="flex items-baseline gap-2"><span class="metric text-white">21%</span><span class="text-sm text-coral">${esc(t.hero.card.below)}</span></p>
            <svg viewBox="0 0 240 56" class="mt-3 w-full" aria-hidden="true">
              <rect x="0" y="10" width="240" height="18" fill="#36E9AF" opacity=".12"/>
              <polyline fill="none" stroke="#36E9AF" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"
                points="0,14 24,16 48,20 72,18 96,24 120,27 144,25 168,31 192,35 216,40 240,44"/>
              <circle cx="240" cy="44" r="4" fill="#FF8A65" stroke="#061630" stroke-width="2"/>
            </svg>
            <p class="mt-1 flex justify-between text-xs text-mist"><span>${esc(t.hero.card.target)}</span><span>${esc(t.hero.card.range)}</span></p>
            <p class="mt-4 flex items-center gap-2 border-t border-navy-700 pt-3 text-sm text-soft-cyan">
              <svg class="size-4" aria-hidden="true"><use href="#i-drop"/></svg>${esc(t.hero.card.next)}
            </p>
          </figure>
        </div>
      </div>
    </section>

    <!-- 2. PROOF NUMBERS. TODO: replace with real field-trial figures and cite the source. -->
    <section aria-labelledby="results" class="border-y border-navy-700 bg-navy-900 py-10 sm:py-12">
      <div class="container-page">
        <h2 id="results" class="eyebrow">${esc(t.numbers.title)}</h2>
        <dl class="mt-6 grid grid-cols-2 gap-x-6 gap-y-8 lg:grid-cols-4">
          ${t.numbers.items
            .map((n, i) => `<div class="flex flex-col-reverse"><dt class="mt-2 text-sm">${esc(n.label)}</dt><dd class="metric ${['text-lime', 'text-green', 'text-cyan', 'text-white'][i]}">${esc(n.value)}</dd></div>`)
            .join('\n          ')}
        </dl>
        <p class="mt-6 text-xs text-mist/80">${esc(t.numbers.note)}</p>
      </div>
    </section>

    <!-- 3. SOLUTIONS -->
    <section id="solutions" aria-labelledby="solutions-title" class="section">
      <div class="container-page">
        <p class="eyebrow">${esc(t.solutions.eyebrow)}</p>
        <h2 id="solutions-title" class="mt-3 max-w-3xl text-h1">${esc(t.solutions.title)}</h2>
        <p class="mt-4 max-w-2xl">${esc(t.solutions.lead)}</p>

        <div class="mt-10 grid gap-5 md:grid-cols-3">
          ${t.solutions.items
            .map(
              (s, i) => `<article class="card flex flex-col">
            <span class="grid size-12 place-items-center rounded-xl border border-navy-700 bg-navy-950 ${['text-lime', 'text-green', 'text-cyan'][i]}"><svg class="size-6" aria-hidden="true"><use href="#${['i-sensor', 'i-drone', 'i-drop'][i]}"/></svg></span>
            <h3 class="mt-5 text-h3">${esc(s.title)}</h3>
            <p class="mt-3">${esc(s.text)}</p>
            <ul class="mt-5 space-y-2.5 text-sm">
              ${s.points.map((p) => `<li class="flex gap-2">${check()}${esc(p)}</li>`).join('\n              ')}
            </ul>
          </article>`,
            )
            .join('\n          ')}
        </div>
      </div>
    </section>

    <!-- 4. HOW IT WORKS -->
    <section id="how" aria-labelledby="how-title" class="section border-t border-navy-700 bg-navy-900">
      <div class="container-page">
        <p class="eyebrow">${esc(t.how.eyebrow)}</p>
        <h2 id="how-title" class="mt-3 max-w-3xl text-h1">${esc(t.how.title)}</h2>
        <ol class="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          ${t.how.steps
            .map(
              (s, i) => `<li class="grid grid-cols-[3.5rem_1fr] border-t border-navy-700 pt-5 sm:block">
            <span class="row-span-2 font-display text-2xl ${['text-lime', 'text-green', 'text-cyan', 'text-soft-cyan'][i]}">0${i + 1}</span>
            <h3 class="text-h3 sm:mt-3">${esc(s.title)}</h3>
            <p class="mt-2">${esc(s.text)}</p>
          </li>`,
            )
            .join('\n          ')}
        </ol>
      </div>
    </section>

    <!-- 5. DASHBOARD PREVIEW -->
    <section aria-labelledby="dash-title" class="section overflow-hidden">
      <div class="container-page grid items-center gap-12 lg:grid-cols-[1fr_1.4fr]">
        <div>
          <p class="eyebrow">${esc(t.app.eyebrow)}</p>
          <h2 id="dash-title" class="mt-3 text-h2">${esc(t.app.title)}</h2>
          <p class="mt-4">${esc(t.app.lead)}</p>
          <ul class="mt-6 space-y-4">
            ${t.app.points.map((p) => `<li class="flex gap-3">${check('mt-1 size-5 shrink-0 text-lime')}<span>${rich(p)}</span></li>`).join('\n            ')}
          </ul>
        </div>

        <!-- Illustrative app screen (static, sample data) -->
        <figure class="rounded-card border border-navy-700 bg-navy-900 p-4 shadow-card sm:p-6" aria-label="${esc(sc.label)}">
          <div class="flex flex-wrap items-center justify-between gap-3 border-b border-navy-700 pb-4">
            <div>
              <p class="text-xs uppercase tracking-widest text-mist">${esc(sc.farm)}</p>
              <p class="text-white">${esc(sc.status)}</p>
            </div>
            <span class="rounded-full border border-navy-700 px-3 py-1 text-xs text-mist">${esc(sc.updated)}</span>
          </div>

          <div class="mt-5 grid gap-6 sm:grid-cols-[1fr_1.3fr]">
            <!-- Block health map: one hue (green), lighter = weaker; coral marks blocks under stress -->
            <div>
              <p class="text-sm text-white">${esc(sc.health)}</p>
              <div class="mt-3 grid max-w-72 grid-cols-6 gap-0.5 overflow-hidden rounded-lg" aria-hidden="true">
                <span class="aspect-square bg-green"></span><span class="aspect-square bg-green"></span><span class="aspect-square bg-green/70"></span><span class="aspect-square bg-green"></span><span class="aspect-square bg-green/70"></span><span class="aspect-square bg-green"></span>
                <span class="aspect-square bg-green/70"></span><span class="aspect-square bg-green"></span><span class="aspect-square bg-coral"></span><span class="aspect-square bg-green/40"></span><span class="aspect-square bg-green"></span><span class="aspect-square bg-green"></span>
                <span class="aspect-square bg-green"></span><span class="aspect-square bg-green/40"></span><span class="aspect-square bg-coral"></span><span class="aspect-square bg-green/70"></span><span class="aspect-square bg-green"></span><span class="aspect-square bg-green/70"></span>
                <span class="aspect-square bg-green"></span><span class="aspect-square bg-green"></span><span class="aspect-square bg-green/70"></span><span class="aspect-square bg-green"></span><span class="aspect-square bg-coral"></span><span class="aspect-square bg-green"></span>
              </div>
              <ul class="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-mist">
                <li class="flex items-center gap-1.5"><span class="size-2.5 rounded-sm bg-green"></span>${esc(sc.healthy)}</li>
                <li class="flex items-center gap-1.5"><span class="size-2.5 rounded-sm bg-green/40"></span>${esc(sc.weaker)}</li>
                <li class="flex items-center gap-1.5"><span class="size-2.5 rounded-sm bg-coral"></span>${esc(sc.stressed)}</li>
              </ul>
            </div>

            <!-- Soil moisture, 7 days, single series with target band -->
            <div>
              <p class="text-sm text-white">${esc(sc.chart)}</p>
              <svg viewBox="0 0 320 160" class="mt-3 w-full" aria-hidden="true" font-family="Jost, sans-serif" font-size="11">
                <g stroke="#1C2F4A" stroke-width="1">
                  <line x1="30" y1="20" x2="320" y2="20"/><line x1="30" y1="60" x2="320" y2="60"/><line x1="30" y1="100" x2="320" y2="100"/><line x1="30" y1="140" x2="320" y2="140"/>
                </g>
                <g fill="#C9D6E2"><text x="0" y="24">40%</text><text x="0" y="64">30%</text><text x="0" y="104">20%</text><text x="0" y="144">10%</text></g>
                <rect x="30" y="40" width="290" height="40" fill="#36E9AF" opacity=".12"/>
                <text x="316" y="54" fill="#36E9AF" text-anchor="end">${esc(sc.target)}</text>
                <!-- irrigation events -->
                <g stroke="#00B7E3" stroke-width="2" stroke-dasharray="3 3"><line x1="112" y1="20" x2="112" y2="140"/><line x1="236" y1="20" x2="236" y2="140"/></g>
                <polyline fill="none" stroke="#C8F950" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"
                  points="30,58 51,64 72,72 92,80 112,88 116,50 137,56 158,63 179,70 200,79 220,90 236,96 240,52 261,58 282,66 303,78 320,96"/>
                <circle cx="320" cy="96" r="4" fill="#FF8A65" stroke="#061630" stroke-width="2"/>
                <g fill="#C9D6E2" text-anchor="middle">${sc.days.map((d, i) => `<text x="${[51, 112, 179, 236][i]}" y="158">${esc(d)}</text>`).join('')}</g>
              </svg>
              <p class="mt-2 flex items-center gap-2 text-xs text-mist"><span class="inline-block h-3 border-l-2 border-dashed border-cyan"></span>${esc(sc.irrigation)}</p>
            </div>
          </div>

          <div class="mt-5 grid grid-cols-3 gap-3 border-t border-navy-700 pt-4 text-center">
            <div><p class="text-xs text-mist">${esc(sc.water)}</p><p class="text-lg text-white">412 m³</p></div>
            <div><p class="text-xs text-mist">${esc(sc.vsLast)}</p><p class="text-lg text-lime">−27%</p></div>
            <div><p class="text-xs text-mist">${esc(sc.nextRun)}</p><p class="text-lg text-white">05:30</p></div>
          </div>
        </figure>
      </div>
    </section>

    <!-- 6. WHO IT'S FOR (light section: long reading, works in bright sun) -->
    <section id="who" aria-labelledby="who-title" class="section section-light">
      <div class="container-page">
        <p class="eyebrow text-teal-700">${esc(t.who.eyebrow)}</p>
        <h2 id="who-title" class="mt-3 max-w-3xl text-h1">${esc(t.who.title)}</h2>
        <div class="mt-10 grid gap-5 md:grid-cols-3">
          ${t.who.items
            .map(
              (w, i) => `<article class="rounded-card border border-line-light bg-white p-6">
            <svg class="size-8 text-teal-700" aria-hidden="true"><use href="#${['i-sprout', 'i-estate', 'i-chart'][i]}"/></svg>
            <h3 class="mt-4 text-h3">${esc(w.title)}</h3>
            <p class="mt-3 text-slate">${esc(w.text)}</p>
            <a class="mt-4 inline-block" href="#contact">${esc(w.link)}</a>
          </article>`,
            )
            .join('\n          ')}
        </div>
      </div>
    </section>
${testimonialsSection(t, testimonials, root)}
${updatesSection(t, lang, root, news, notes)}

    <!-- 7. FAQ -->
    <section id="faq" aria-labelledby="faq-title" class="section">
      <div class="container-page grid gap-10 lg:grid-cols-[1fr_1.6fr]">
        <div>
          <p class="eyebrow">${esc(t.faq.eyebrow)}</p>
          <h2 id="faq-title" class="mt-3 text-h2">${esc(t.faq.title)}</h2>
          <p class="mt-4">${esc(t.faq.lead)}</p>
        </div>
        <div class="divide-y divide-navy-700 border-y border-navy-700">
          ${t.faq.items
            .map(
              (f, i) => `<details class="faq group py-5"${i === 0 ? ' open' : ''}>
            <summary class="flex cursor-pointer items-center justify-between gap-4 text-lg text-white">${esc(f.q)}<span class="faq-icon" aria-hidden="true"></span></summary>
            <p class="mt-3">${esc(f.a)}</p>
          </details>`,
            )
            .join('\n          ')}
        </div>
      </div>
    </section>

    <!-- 8. CONTACT / DEMO -->
    <section id="contact" aria-labelledby="contact-title" class="section border-t border-navy-700 bg-navy-900">
      <div class="container-page grid gap-10 lg:grid-cols-[1fr_1.2fr]">
        <div>
          <p class="eyebrow">${esc(t.contact.eyebrow)}</p>
          <h2 id="contact-title" class="mt-3 text-h1">${rich(t.contact.title)}</h2>
          <p class="mt-4 max-w-md">${esc(t.contact.lead)}</p>
          <div class="mt-8 card max-w-md bg-navy-950">
            <p class="text-white">${esc(t.contact.chatTitle)}</p>
            <p class="mt-1 text-sm">${esc(t.contact.chatText)}</p>
            <a class="btn-secondary mt-4 w-full sm:w-auto" href="${whatsapp(t.contact.whatsappText)}">
              <svg class="size-5 shrink-0" aria-hidden="true"><use href="#i-chat"/></svg>${esc(t.hero.whatsapp)}
            </a>
            ${follow ? `<div class="mt-6 border-t border-navy-700 pt-5">
              <p class="mb-3 text-sm">${esc(t.contact.followText)}</p>
              ${follow}
            </div>` : ''}
          </div>
        </div>

        <!-- TODO: connect the form to a backend (e.g. Formspree, Google Form or email) -->
        <form class="card bg-navy-950 p-6 sm:p-8" action="#" method="post">
          <div class="grid gap-5 sm:grid-cols-2">
            <label class="field sm:col-span-2">
              <span>${esc(t.contact.name)}</span>
              <input name="name" type="text" autocomplete="name" required>
            </label>
            <label class="field">
              <span>${esc(t.contact.phone)}</span>
              <input name="phone" type="tel" autocomplete="tel" inputmode="tel" required>
            </label>
            <label class="field">
              <span>${esc(t.contact.location)}</span>
              <input name="location" type="text" placeholder="${esc(t.contact.locationHint)}" autocomplete="address-level2">
            </label>
            <label class="field">
              <span>${esc(t.contact.crop)}</span>
              <input name="crop" type="text" placeholder="${esc(t.contact.cropHint)}">
            </label>
            <label class="field">
              <span>${esc(t.contact.size)}</span>
              <select name="size">
                ${t.contact.sizes.map((s) => `<option>${esc(s)}</option>`).join('\n                ')}
              </select>
            </label>
            <fieldset class="sm:col-span-2">
              <legend class="text-sm text-mist">${esc(t.contact.interest)}</legend>
              <div class="mt-2 flex flex-wrap gap-2">
                ${t.contact.interests.map((s, i) => `<label class="chip"><input type="checkbox" name="interest" value="${['sensors', 'drone', 'irrigation'][i]}" class="sr-only">${esc(s)}</label>`).join('\n                ')}
              </div>
            </fieldset>
          </div>
          <button type="submit" class="btn-primary mt-7 w-full">${esc(t.contact.submit)}</button>
          <p class="mt-3 text-center text-xs text-mist">${esc(t.contact.privacy)}</p>
        </form>
      </div>
    </section>`;
}

