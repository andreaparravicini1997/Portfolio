/* Photography portfolio. All pages are rendered from data/content.js (made by npm run build) */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const store = {
    get: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } },
  };

  // ---------------------------------------------------------------- texts
  const I18N = {
    en: {
      'nav.home': 'Home', 'nav.places': 'Places', 'nav.explore': 'Explore', 'nav.map': 'Map', 'nav.about': 'About', 'nav.contact': 'Contact',
      'home.places': 'Places', 'home.selected': 'Selected work', 'home.exploreAll': 'Explore all photos', 'home.scroll': 'Scroll', 'home.photography': 'Photography', 'home.readMore': 'Read more', 'home.view': 'view',
      'home.empty': 'No photos yet. Put your photos in the Photos folder (one subfolder per place), run "npm run build" and refresh this page.',
      photos: 'photos', photo: 'photo',
      'places.lead': 'Each place is a small story: a trip, a city, a day worth remembering.',
      'place.prev': 'Previous', 'place.next': 'Next', 'place.all': 'All places', 'place.notFound': 'Place not found.',
      'explore.lead': 'Every photo, all in one place.', 'explore.all': 'All',
      'tag.landscape': 'Landscape', 'tag.street': 'Street', 'tag.architecture': 'Architecture', 'tag.wildlife': 'Wildlife',
      'tag.motorsport': 'Motorsport', 'tag.bw': 'Black & white', 'tag.people': 'People', 'tag.cycling': 'Cycling', 'tag.night': 'Night', 'tag.everyday': 'Everyday',
      'map.lead': 'Where the photos were taken.', 'map.open': 'Open gallery',
      'about.featured': 'Featured by', 'lb.shared': 'Shared by {n} on {w}', 'lb.link': 'Share this photo', 'lb.copied': 'Link copied',
      'about.gear': 'Gear', 'about.cameras': 'Cameras', 'about.lenses': 'Lenses', 'about.cta': 'Get in touch',
      'contact.lead': 'Collaborations, editorial projects, prints, or just a hello: write to me.',
      'contact.name': 'Name', 'contact.email': 'Email', 'contact.subject': 'Subject', 'contact.message': 'Message',
      'subj.collab': 'Collaboration', 'subj.prints': 'Prints', 'subj.other': 'Other', 'contact.send': 'Send message',
      'contact.sent': "Thank you! I'll get back to you soon.", 'contact.error': 'Something went wrong. Please try again, or write to me on Instagram.',
      'contact.prints': 'Prints available on request: fine-art paper, sizes and prices on request.',
      'contact.notConfigured': "The form isn't active yet. Please reach me on Instagram.", 'contact.elsewhere': 'Elsewhere',
      'footer.rights': 'All rights reserved. Photos may not be used without permission.',
      'ui.theme': 'Switch light / dark', 'ui.light': 'Light', 'ui.dark': 'Dark', 'ui.search': 'Search places', 'ui.noResults': 'No results', 'ui.menu': 'Menu', 'ui.close': 'Close', 'ui.prev': 'Previous photo', 'ui.next': 'Next photo',
    },
    it: {
      'nav.home': 'Home', 'nav.places': 'Luoghi', 'nav.explore': 'Esplora', 'nav.map': 'Mappa', 'nav.about': 'Chi sono', 'nav.contact': 'Contatti',
      'home.places': 'Luoghi', 'home.selected': 'Selezione', 'home.exploreAll': 'Esplora tutte le foto', 'home.scroll': 'Scorri', 'home.photography': 'Fotografia', 'home.readMore': 'Continua a leggere', 'home.view': 'vedi',
      'home.empty': 'Ancora nessuna foto. Metti le tue foto nella cartella Photos (una sottocartella per luogo), esegui "npm run build" e ricarica questa pagina.',
      photos: 'foto', photo: 'foto',
      'places.lead': 'Ogni luogo è una piccola storia: un viaggio, una città, una giornata da ricordare.',
      'place.prev': 'Precedente', 'place.next': 'Successivo', 'place.all': 'Tutti i luoghi', 'place.notFound': 'Luogo non trovato.',
      'explore.lead': 'Tutte le foto, in un unico posto.', 'explore.all': 'Tutte',
      'tag.landscape': 'Paesaggio', 'tag.street': 'Street', 'tag.architecture': 'Architettura', 'tag.wildlife': 'Fauna',
      'tag.motorsport': 'Motorsport', 'tag.bw': 'Bianco e nero', 'tag.people': 'Persone', 'tag.cycling': 'Ciclismo', 'tag.night': 'Notte', 'tag.everyday': 'Quotidiano',
      'map.lead': 'Dove sono state scattate le foto.', 'map.open': 'Apri la galleria',
      'about.featured': 'Pubblicato da', 'lb.shared': 'Condivisa da {n} su {w}', 'lb.link': 'Condividi questa foto', 'lb.copied': 'Link copiato',
      'about.gear': 'Attrezzatura', 'about.cameras': 'Fotocamere', 'about.lenses': 'Obiettivi', 'about.cta': 'Scrivimi',
      'contact.lead': 'Collaborazioni, progetti editoriali, stampe o anche solo un saluto: scrivimi.',
      'contact.name': 'Nome', 'contact.email': 'Email', 'contact.subject': 'Argomento', 'contact.message': 'Messaggio',
      'subj.collab': 'Collaborazione', 'subj.prints': 'Stampe', 'subj.other': 'Altro', 'contact.send': 'Invia messaggio',
      'contact.sent': 'Grazie! Ti risponderò presto.', 'contact.error': 'Qualcosa è andato storto. Riprova, oppure scrivimi su Instagram.',
      'contact.prints': 'Stampe disponibili su richiesta: carta fine-art, formati e prezzi su richiesta.',
      'contact.notConfigured': 'Il modulo non è ancora attivo. Scrivimi su Instagram.', 'contact.elsewhere': 'Altrove',
      'footer.rights': 'Tutti i diritti riservati. Le foto non possono essere usate senza permesso.',
      'ui.theme': 'Tema chiaro / scuro', 'ui.light': 'Chiaro', 'ui.dark': 'Scuro', 'ui.search': 'Cerca luoghi', 'ui.noResults': 'Nessun risultato', 'ui.menu': 'Menu', 'ui.close': 'Chiudi', 'ui.prev': 'Foto precedente', 'ui.next': 'Foto successiva',
    },
  };

  let lang = store.get('lang') || ((navigator.language || '').toLowerCase().startsWith('it') ? 'it' : 'en');
  let theme = store.get('theme') || 'dark';
  const t = (k) => I18N[lang][k] ?? I18N.en[k] ?? k;
  const tr = (o) => (o && typeof o === 'object' ? o[lang] || o.en || '' : o || '');
  const tagName = (tag) => (I18N[lang]['tag.' + tag] ? t('tag.' + tag) : tag.charAt(0).toUpperCase() + tag.slice(1));

  // "photo" pages (photo/<album>/<name>.html) show the album with that photo already open
  const photoPage = document.body.dataset.photo || '';
  const page = document.body.dataset.page;
  const albumUrl = (slug) => `album/${slug}.html`;
  const photoUrl = (p) => `photo/${p.id}.html`;
  let data, byId, placeBySlug;
  const lists = {}; // photo lists used by the lightbox, by key

  // ---------------------------------------------------------------- icons
  const I = {
    sun: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="4.2"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/></svg>',
    moon: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z"/></svg>',
    menu: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 7h18M3 12h18M3 17h18"/></svg>',
    share: '<svg viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="currentColor" stroke-width="1.3"><circle cx="18" cy="5" r="2.6"/><circle cx="6" cy="12" r="2.6"/><circle cx="18" cy="19" r="2.6"/><path d="M8.3 10.7l7.4-4.4M8.3 13.3l7.4 4.4"/></svg>',
    close: '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.3"><path d="M5 5l14 14M19 5L5 19"/></svg>',
    left: '<svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" stroke-width="1.1"><path d="M15 4l-8 8 8 8"/></svg>',
    right: '<svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" stroke-width="1.1"><path d="M9 4l8 8-8 8"/></svg>',
    ig: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".8" fill="currentColor"/></svg>',
    mail: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.5 6l8.5 7 8.5-7"/></svg>',
  };

  // ---------------------------------------------------------------- shared pieces
  const NAV = [['index.html', 'home'], ['places.html', 'places'], ['explore.html', 'explore'], ['map.html', 'map'], ['about.html', 'about'], ['contact.html', 'contact']];
  const initials = (n) => String(n || '').split(/\s+/).filter(Boolean).map((w) => w[0]).slice(0, 2).join('').toUpperCase();
  const wideOnes = (list) => list.filter((p) => p.w / p.h > 1.2);
  const featuredList = () => { const f = data.photos.filter((p) => p.featured); return f.length ? f : data.photos; };
  // banner photo of a page: chosen in site.json ("banners"), otherwise one of the featured photos
  const bannerFor = (pg, n) => (data.site.banners && byId[data.site.banners[pg]]) || pick(n);
  const pick = (n) => { const w = wideOnes(featuredList()); return w.length ? w[n % w.length] : data.photos[0]; };

  function sidebar() {
    const active = page === 'place' ? 'places' : page;
    const c = data.site.contact || {};
    return `<aside class="side" id="side">
      <nav class="nav">${NAV.map(([h, k]) => `<a href="${h}" class="${active === k ? 'on' : ''}">${t('nav.' + k)}</a>`).join('')}</nav>
      <div class="tools">
        <div class="lang" role="group" aria-label="Language"><button data-lang="en" class="${lang === 'en' ? 'on' : ''}">EN</button><span>·</span><button data-lang="it" class="${lang === 'it' ? 'on' : ''}">IT</button></div>
        <button id="themeBtn" class="theme-btn" aria-label="${t('ui.theme')}">${theme === 'dark' ? I.sun : I.moon}<span>${theme === 'dark' ? t('ui.light') : t('ui.dark')}</span></button>
      </div>
      <div class="side-foot">
        <a class="mono" href="index.html" title="${esc(data.site.name)}">${esc(initials(data.site.name))}</a>
        <div class="social">
          ${c.instagram ? `<a href="https://instagram.com/${esc(c.instagram)}" target="_blank" rel="noopener">Instagram</a>` : ''}
          ${contactEmail() ? `<a href="mailto:${esc(contactEmail())}">Email</a>` : ''}
        </div>
      </div>
    </aside>`;
  }

  function footer() {
    return `<footer class="site-footer"><span>© ${new Date().getFullYear()} ${esc(data.site.name)}</span><span>${t('footer.rights')}</span></footer>`;
  }

  const count = (n) => `${n} ${n === 1 ? t('photo') : t('photos')}`;

  // wide photo banner at the top of every page (several photos = slideshow)
  function banner(photos, title, sub, text, cls = '') {
    const list = photos.filter(Boolean);
    return `<section class="banner ${cls}" id="banner">
      ${list.map((p, i) => `<div class="bs ${i === 0 ? 'on' : ''}" style="--c:${p.color}"><img src="${p.src}" alt="" draggable="false" ${i === 0 ? 'fetchpriority="high"' : ''}></div>`).join('')}
      <div class="banner-text">${title ? `<h1>${esc(title)}</h1>` : ''}${sub ? `<h2>${esc(sub)}</h2>` : ''}${text ? `<p>${esc(text)}</p>` : ''}</div>
      ${list.length > 1 ? `<button class="b-arr l" data-b="-1" aria-label="${t('ui.prev')}">‹</button><button class="b-arr r" data-b="1" aria-label="${t('ui.next')}">›</button>
      <div class="b-dots">${list.map((_, i) => `<i class="${i === 0 ? 'on' : ''}"></i>`).join('')}</div>` : ''}
    </section>`;
  }

  function grid(photos, key) {
    lists[key] = photos;
    return `<div class="grid">${photos.map((p, i) => `
      <a href="${photoUrl(p)}" class="g-item" data-list="${key}" data-i="${i}" style="--r:${(p.w / p.h).toFixed(4)};--c:${p.color}">
        ${pimg(p, `alt="${esc(tr(p.caption))}" loading="lazy" decoding="async"`)}
        <span class="g-cap">${esc(tr(p.caption))}${p.location ? `<small>${esc(p.location)}</small>` : ''}</span>
      </a>`).join('')}</div>`;
  }

  // the best photos on Home (fillSelection() arranges them in rows)
  const selection = (photos, key) => grid(photos, key).replace('class="grid"', 'class="sel"');

  // mosaic: photos of different sizes that fill every gap (used by Explore)
  function mosaic(photos, key, bigId) {
    lists[key] = photos;
    let sinceBig = 9;
    return `<div class="mosaic-wrap"><div class="mosaic">${photos.map((p, i) => {
      const r = p.w / p.h;
      let cls = r < 0.9 ? 'm-tall' : r > 1.95 ? 'm-pano' : 'm-wide';
      sinceBig++;
      if ((p.featured || p.id === bigId) && sinceBig >= 5 && cls !== 'm-pano') { cls += ' m-big'; sinceBig = 0; }
      return `<a href="${photoUrl(p)}" class="m-item ${cls}" data-list="${key}" data-i="${i}" style="--c:${p.color}">
        ${pimg(p, `alt="${esc(tr(p.caption))}" loading="lazy" decoding="async"`)}
        <span class="g-cap">${esc(tr(p.caption))}${p.location ? `<small>${esc(p.location)}</small>` : ''}</span></a>`;
    }).join('')}</div></div>`;
  }

  function placeTile(p) {
    const c = byId[p.cover];
    return `<a class="tile" href="${albumUrl(p.slug)}" style="--c:${c.color}">
      ${pimg(c, 'alt="" loading="lazy"')}
      <span class="lab">${p.year ? `<small>${esc(p.year)}</small>` : ''}<b>${esc(tr(p.title))}</b><em>${count(p.photos.length)} — ${t('home.view')}</em></span>
    </a>`;
  }
  // a preview image: the 900px copy, plus the 2000px one the browser takes when the tile is big
  // or the screen is sharp (fitSizes() tells it how wide the tile really is)
  function pimg(p, attrs) {
    const tw = p.w >= p.h ? Math.min(900, p.w) : Math.round(p.w * Math.min(900, p.h) / p.h);
    return `<img src="${p.thumb}" srcset="${p.thumb} ${tw}w, ${p.src} ${p.w}w" sizes="(max-width: 600px) 50vw, 25vw" data-ar="${(p.w / p.h).toFixed(4)}" ${attrs} draggable="false">`;
  }
  const tiles = () => `<div class="tiles">${data.places.map(placeTile).join('')}</div>`;
  const sec = (label) => `<div class="sec">${esc(label)}</div>`;
  const extLink = (url, label) => (url ? `<a class="ext" href="${esc(url)}" target="_blank" rel="noopener">${esc(label)}</a>` : esc(label));
  const lead = (text) => (text ? `<p class="lead">${esc(text)}</p>` : '');

  // ---------------------------------------------------------------- pages
  // each page returns { banner, body }
  const PAGES = {
    home() {
      const hero = byId[data.site.hero] || data.photos[0];
      if (!hero) {
        return { body: `<section class="empty-state">
          <h1>${esc(data.site.name)}</h1><p class="lead">${esc(tr(data.site.statement))}</p>
          <p class="muted">${t('home.empty')}</p></section>` };
      }
      const pool = featuredList();
      const chosen = (data.site.homeSlides || []).map((id) => byId[id]).filter(Boolean);
      const slides = chosen.length ? chosen : [hero, ...wideOnes(pool).filter((p) => p !== hero)].slice(0, 5);
      const best = (data.site.homeSelection || []).map((id) => byId[id]).filter(Boolean);
      const sel = best.length ? best : pool.slice(0, 12);
      const paras = tr(data.site.about?.text) || [];
      return {
        banner: banner(slides, data.site.name, t('home.photography'), tr(data.site.statement), 'big'),
        body: `${sec(t('home.selected'))}${selection(sel, 'best')}
          ${sec(t('home.places'))}${tiles()}
          ${paras.length ? `<div class="text">${paras.slice(0, 3).map((x) => `<p>${esc(x)}</p>`).join('')}
            <p><a class="more" href="about.html">${t('home.readMore')}</a></p></div>` : ''}
          <div class="center"><a class="btn" href="explore.html">${t('home.exploreAll')}</a></div>`,
      };
    },

    places() {
      document.title = `${t('nav.places')} — ${data.site.name}`;
      return { banner: banner([bannerFor('places', 0)], t('nav.places'), null, t('places.lead'), 'small'), body: tiles() };
    },

    place() {
      const asked = new URLSearchParams(location.search).get('p');
      const slug = document.body.dataset.place || data.places.find((p) => (p.oldSlugs || []).includes(asked))?.slug || asked;
      const i = data.places.findIndex((p) => p.slug === slug);
      if (i < 0) return { body: `<p class="lead">${t('place.notFound')}</p><a class="btn" href="places.html">${t('place.all')}</a>` };
      const p = data.places[i];
      if (asked) { location.replace(new URL(albumUrl(p.slug), document.baseURI)); return { body: '' }; } // old link (place.html?p=...)
      const prev = data.places[(i - 1 + data.places.length) % data.places.length];
      const next = data.places[(i + 1) % data.places.length];
      document.title = `${photoPage ? tr(byId[photoPage].caption) : tr(p.title)} — ${data.site.name}`;
      return {
        banner: banner([byId[p.cover]], tr(p.title), [p.year, count(p.photos.length)].filter(Boolean).join(' · '), null, 'place'),
        body: `${tr(p.intro) ? `<p class="intro">${esc(tr(p.intro))}</p>` : ''}
          ${mosaic(p.photos.map((id) => byId[id]), 'place', p.cover)}
          <nav class="pager">
            <a href="${albumUrl(prev.slug)}">‹ ${esc(tr(prev.title))}</a>
            <a href="places.html" class="muted">${t('place.all')}</a>
            <a href="${albumUrl(next.slug)}">${esc(tr(next.title))} ›</a>
          </nav>`,
      };
    },

    explore() {
      document.title = `${t('nav.explore')} — ${data.site.name}`;
      const tags = {};
      data.photos.forEach((p) => p.tags.forEach((tg) => (tags[tg] = (tags[tg] || 0) + 1)));
      const cur = new URLSearchParams(location.search).get('tag') || '';
      const chips = [['', t('explore.all'), data.photos.length],
        ...Object.entries(tags).sort((a, b) => b[1] - a[1]).map(([k, n]) => [k, tagName(k), n])];
      // filters by subject are optional: "exploreFilters": true in site.json turns them on
      const showChips = data.site.exploreFilters === true;
      const shown = showChips && cur ? data.photos.filter((p) => p.tags.includes(cur)) : data.photos;
      return {
        banner: banner([bannerFor('explore', 1)], t('nav.explore'), null, t('explore.lead'), 'small'),
        body: `${showChips ? `<div class="chips">${chips.map(([k, label, n]) => `<button class="chip ${k === cur ? 'on' : ''}" data-tag="${esc(k)}">${esc(label)}<small>${n}</small></button>`).join('')}</div>` : ''}
          ${mosaic(shown, 'explore')}`,
      };
    },

    map() {
      document.title = `${t('nav.map')} — ${data.site.name}`;
      return { banner: banner([bannerFor('map', 2)], t('nav.map'), null, t('map.lead'), 'small'), body: '<div id="map" class="map"></div>' };
    },

    about() {
      document.title = `${t('nav.about')} — ${data.site.name}`;
      const imgs = data.site.about?.photos || (data.site.about?.photo ? [data.site.about.photo] : []);
      const paras = tr(data.site.about?.text) || [];
      const g = data.gear;
      return {
        banner: banner([bannerFor('about', 3)], t('nav.about'), null, null, 'small'),
        // first photo on the left, the text in the middle, the second photo on the right
        body: `<div class="about ${imgs.length > 1 ? 'three' : ''}">
          ${imgs[0] ? `<div class="about-img first" style="--c:${imgs[0].color}"><img src="${imgs[0].src}" alt="" draggable="false"></div>` : ''}
          <div class="about-text">
            ${paras.map((x) => `<p>${esc(x)}</p>`).join('')}
            ${(data.site.featuredBy || []).length ? `${sec(t('about.featured'))}
            <dl class="gear">${data.site.featuredBy.map((f) => `<dt>${esc([f.where, f.year].filter(Boolean).join(' '))}</dt><dd>${extLink(f.url, f.name)}</dd>`).join('')}</dl>` : ''}
            ${sec(t('about.gear'))}
            <dl class="gear">
              ${g.cameras.length ? `<dt>${t('about.cameras')}</dt><dd>${g.cameras.map(esc).join('<br>')}</dd>` : ''}
              ${g.lenses.length ? `<dt>${t('about.lenses')}</dt><dd>${g.lenses.map(esc).join('<br>')}</dd>` : ''}
            </dl>
            <a class="btn" href="contact.html">${t('about.cta')}</a>
          </div>
          ${imgs[1] ? `<div class="about-img second" style="--c:${imgs[1].color}"><img src="${imgs[1].src}" alt="" draggable="false"></div>` : ''}
          </div>`,
      };
    },

    contact() {
      document.title = `${t('nav.contact')} — ${data.site.name}`;
      const c = data.site.contact || {};
      return {
        banner: banner([bannerFor('contact', 4)], t('nav.contact'), null, t('contact.lead'), 'small'),
        body: `<div class="contact">
          <form id="contactForm" class="form" novalidate>
            <label>${t('contact.name')}<input name="name" required autocomplete="name"></label>
            <label>${t('contact.email')}<input name="email" type="email" required autocomplete="email"></label>
            <label>${t('contact.subject')}<select name="subject">
              <option>${t('subj.collab')}</option><option>${t('subj.prints')}</option><option>${t('subj.other')}</option></select></label>
            <label>${t('contact.message')}<textarea name="message" rows="6" required></textarea></label>
            <input type="text" name="_gotcha" class="hp" tabindex="-1" autocomplete="off">
            <button class="btn" type="submit">${t('contact.send')}</button>
            <p class="form-msg" id="formMsg" role="status"></p>
          </form>
          <aside class="contact-aside">
            <p class="note">${t('contact.prints')}</p>
            ${sec(t('contact.elsewhere'))}
            ${c.instagram ? `<a class="contact-link" href="https://instagram.com/${esc(c.instagram)}" target="_blank" rel="noopener">${I.ig}@${esc(c.instagram)}</a>` : ''}
            ${contactEmail() ? `<a class="contact-link" href="mailto:${esc(contactEmail())}">${I.mail}${esc(contactEmail())}</a>` : ''}
          </aside></div>`,
      };
    },
  };

  // ---------------------------------------------------------------- lightbox
  const lb = { list: [], i: 0, el: null };
  // One-finger horizontal swipe -> fn(+1 next / -1 previous).
  // Ignored when a second finger touched (pinch), when the page is zoomed in
  // (one finger then pans the zoomed photo), or when the move is mostly vertical.
  function onSwipe(el, fn) {
    let x0 = null, y0 = 0, pinch = false;
    const zoomed = () => window.visualViewport && visualViewport.scale > 1.02;
    el.addEventListener('touchstart', (e) => {
      if (e.touches.length > 1) { pinch = true; x0 = null; return; }
      if (!pinch) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }
    }, { passive: true });
    const end = (e) => {
      if (e.touches.length) return; // wait until every finger is lifted
      if (x0 != null && !pinch && !zoomed() && e.type === 'touchend') {
        const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
        if (Math.abs(dx) > 60 && Math.abs(dx) > 1.5 * Math.abs(dy)) fn(dx < 0 ? 1 : -1);
      }
      x0 = null; pinch = false;
    };
    el.addEventListener('touchend', end, { passive: true });
    el.addEventListener('touchcancel', end, { passive: true });
  }
  function buildLightbox() {
    const el = document.createElement('div');
    el.className = 'lb';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.innerHTML = `<button class="lb-btn lb-share">${I.share}<span class="lb-toast" role="status"></span></button><button class="lb-btn lb-close">${I.close}</button>
      <button class="lb-btn lb-prev">${I.left}</button><button class="lb-btn lb-next">${I.right}</button>
      <figure class="lb-fig"><div class="lb-imgwrap"><img class="lb-img" alt="" draggable="false"></div>
      <figcaption class="lb-cap"></figcaption></figure>`;
    document.body.appendChild(el);
    lb.el = el;
    $('.lb-close', el).onclick = closeLB;
    $('.lb-share', el).onclick = shareLB;
    $('.lb-prev', el).onclick = () => stepLB(-1);
    $('.lb-next', el).onclick = () => stepLB(1);
    el.addEventListener('click', (e) => { if (e.target === el || e.target.classList.contains('lb-imgwrap')) closeLB(); });
    onSwipe(el, stepLB);
    window.addEventListener('popstate', () => {
      if (el.classList.contains('open')) hideLB();
      else if (history.state?.lb && byId[hashId()]) openById(hashId()); // Forward button
    });
    document.addEventListener('keydown', (e) => {
      if (!el.classList.contains('open')) return;
      if (e.key === 'Escape') closeLB();
      if (e.key === 'ArrowLeft') stepLB(-1);
      if (e.key === 'ArrowRight') stepLB(1);
    });
  }
  function labelsLB() {
    $('.lb-close', lb.el).setAttribute('aria-label', t('ui.close'));
    $('.lb-share', lb.el).setAttribute('aria-label', t('lb.link'));
    $('.lb-share', lb.el).title = t('lb.link');
    $('.lb-prev', lb.el).setAttribute('aria-label', t('ui.prev'));
    $('.lb-next', lb.el).setAttribute('aria-label', t('ui.next'));
  }
  // while a photo is open its name is in the address (…#namibia/deadvlei): copying the address works too
  const hashId = () => { try { return decodeURIComponent(location.hash.slice(1)); } catch { return ''; } };
  function setHash(how) {
    try { history[how]({ lb: 1 }, '', `${location.href.split('#')[0]}#${lb.list[lb.i].id}`); } catch { /* not allowed on some local files */ }
  }
  function openById(id) {
    const p = byId[id];
    const list = Object.values(lists).find((l) => l.includes(p)) || data.places.find((x) => x.slug === p.place)?.photos.map((x) => byId[x]) || [p];
    openLB(list, list.indexOf(p));
  }
  // the link of the open photo: the phone's share menu, or a copy on the computer
  async function shareLB() {
    const p = lb.list[lb.i];
    const base = data.site.url ? data.site.url.replace(/\/*$/, '/') : new URL('.', document.baseURI).href;
    const url = base + photoUrl(p);
    if (navigator.share && matchMedia('(pointer: coarse)').matches) {
      try { await navigator.share({ title: `${tr(p.caption)} — ${data.site.name}`, url }); return; } catch (e) { if (e.name === 'AbortError') return; }
    }
    const toast = $('.lb-toast', lb.el);
    try { await navigator.clipboard.writeText(url); toast.textContent = t('lb.copied'); } catch { prompt(t('lb.link'), url); return; }
    toast.classList.add('on');
    clearTimeout(lb.toast);
    lb.toast = setTimeout(() => toast.classList.remove('on'), 2200);
  }
  function openLB(list, i) {
    lb.list = list; lb.i = i;
    labelsLB();
    lb.el.classList.toggle('single', list.length < 2);
    showLB();
    // one extra step in the browser history: the phone's Back button closes the photo, not the page
    if (!lb.el.classList.contains('open') && !history.state?.lb) setHash('pushState');
    else setHash('replaceState');
    lb.el.classList.add('open');
    document.documentElement.classList.add('noscroll');
  }
  function hideLB() { lb.el.classList.remove('open'); document.documentElement.classList.remove('noscroll'); }
  function closeLB() {
    if (!lb.el.classList.contains('open')) return;
    hideLB();
    if (history.state?.lb) history.back(); // remove the extra step added by openLB
  }
  function stepLB(d) { if (lb.list.length < 2) return; lb.i = (lb.i + d + lb.list.length) % lb.list.length; showLB(); setHash('replaceState'); }
  function showLB() {
    const p = lb.list[lb.i];
    const img = $('.lb-img', lb.el);
    img.classList.add('loading');
    img.onload = () => img.classList.remove('loading');
    img.src = p.src;
    img.alt = tr(p.caption);
    const pl = placeBySlug[p.place];
    const date = p.exif.date ? new Date(p.exif.date).toLocaleDateString(lang, { month: 'long', year: 'numeric' }) : '';
    const meta = [p.location, pl && tr(pl.title) !== p.location ? tr(pl.title) : '', date].filter(Boolean);
    const ex = p.exif;
    const exif = [ex.camera, ex.lens, ex.focal, ex.aperture, ex.shutter, ex.iso].filter(Boolean);
    const shared = (data.site.featuredBy || []).filter((f) => f.photo === p.id)
      .map((f) => `<div class="lb-shared">${extLink(f.url, t('lb.shared').replace('{n}', f.name).replace('{w}', f.where))}</div>`).join('');
    $('.lb-cap', lb.el).innerHTML = `
      <div><div class="lb-title">${esc(tr(p.caption))}</div><div class="lb-meta">${meta.map(esc).join(' · ')}</div>${shared}</div>
      <div class="lb-right">${exif.length ? `<div class="lb-exif">${exif.map(esc).join('<i>·</i>')}</div>` : ''}
      <div class="lb-count">${lb.i + 1} / ${lb.list.length}</div></div>`;
    [lb.i - 1, lb.i + 1].forEach((j) => { const q = lb.list[(j + lb.list.length) % lb.list.length]; if (q) new Image().src = q.src; });
  }

  // ---------------------------------------------------------------- map
  function loadLeaflet() {
    if (window.L) return Promise.resolve();
    const css = document.createElement('link');
    css.rel = 'stylesheet';
    css.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
    document.head.prepend(css); // before style.css, so the site's own colours win over Leaflet's (light) ones
    return new Promise((res, rej) => {
      const s = document.createElement('script');
      s.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
      s.onload = res; s.onerror = rej;
      document.head.appendChild(s);
    });
  }
  let mapObj = null;
  async function initMap() {
    await loadLeaflet();
    if (mapObj) mapObj.remove();
    const L = window.L;
    const map = (mapObj = L.map('map', { worldCopyJump: true, zoomControl: true }));
    const base = theme === 'dark' ? 'World_Dark_Gray_Base' : 'World_Light_Gray_Base';
    L.tileLayer(`https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/${base}/MapServer/tile/{z}/{y}/{x}`, {
      attribution: 'Tiles &copy; Esri &mdash; Esri, HERE, Garmin, &copy; OpenStreetMap contributors',
      maxZoom: 16,
    }).addTo(map);
    const pts = [];
    const located = data.photos.filter((p) => p.coords);
    lists.map = located;
    located.forEach((p, i) => {
      pts.push(p.coords);
      L.marker(p.coords, { icon: L.divIcon({ className: 'pin-photo', html: '<span></span>', iconSize: [14, 14] }) })
        .addTo(map)
        .bindPopup(`<a href="${photoUrl(p)}" class="map-pop" data-list="map" data-i="${i}"><img src="${p.thumb}" alt=""><strong>${esc(tr(p.caption))}</strong><small>${esc(p.location)}</small></a>`);
    });
    const placeMarkers = [];
    data.places.filter((p) => p.coords).forEach((p) => {
      pts.push(p.coords);
      const c = byId[p.cover];
      placeMarkers.push(L.marker(p.coords, { icon: L.divIcon({ className: 'pin-place', html: `<span>${esc(tr(p.title))}</span>`, iconSize: null }), zIndexOffset: 1000 })
        .addTo(map)
        .bindPopup(`<a href="${albumUrl(p.slug)}" class="map-pop"><img src="${c.thumb}" alt=""><strong>${esc(tr(p.title))}</strong><small>${count(p.photos.length)} · ${t('map.open')} →</small></a>`));
    });
    // Labels of places close to each other (e.g. Monza and Il Lombardia) would overlap:
    // move a label up or down until it is free. A small dot keeps marking the exact spot.
    const declutter = () => {
      const placed = [];
      [...placeMarkers].sort((a, b) => b.getLatLng().lat - a.getLatLng().lat).forEach((m) => {
        const root = m.getElement();
        const el = root && root.querySelector('span');
        if (!el) return;
        const pt = map.latLngToContainerPoint(m.getLatLng());
        const w = el.offsetWidth, h = el.offsetHeight;
        const box = (dy) => ({ l: pt.x - w / 2 - 4, r: pt.x + w / 2 + 4, t: pt.y - h / 2 + dy - 3, b: pt.y + h / 2 + dy + 3 });
        const hits = (b) => placed.some((o) => b.l < o.r && b.r > o.l && b.t < o.b && b.b > o.t);
        let dy = 0;
        for (let k = 1; hits(box(dy)) && k < 12; k++) dy = (k % 2 ? 1 : -1) * Math.ceil(k / 2) * (h + 6);
        root.style.setProperty('--dy', `${dy}px`);
        root.classList.toggle('moved', dy !== 0);
        placed.push(box(dy));
      });
    };
    map.on('zoomend', declutter);
    if (pts.length) map.fitBounds(pts, { padding: [50, 50], maxZoom: 6 });
    else map.setView([20, 0], 2);
    declutter();
  }

  // email is stored encoded in the data file, so simple spam robots can't read it
  const contactEmail = () => {
    const c = data.site.contact || {};
    try { return c.emailEnc ? decodeURIComponent(escape(atob(c.emailEnc))) : c.email || ''; } catch { return ''; }
  };

  // ---------------------------------------------------------------- contact form
  async function submitForm(e) {
    e.preventDefault();
    const f = e.target;
    const msg = $('#formMsg');
    const c = data.site.contact || {};
    if (!f.reportValidity()) return;
    const fd = Object.fromEntries(new FormData(f));
    if (fd._gotcha) return; // spam bot
    delete fd._gotcha;
    const email = contactEmail();
    // "formsubmit" = free service that forwards the message to your email, no account needed
    // formsubmitId = the random string FormSubmit emails you, so the address never appears in the request
    const fsTarget = c.formsubmitId || email;
    const endpoint = c.formEndpoint === 'formsubmit' ? (fsTarget && `https://formsubmit.co/ajax/${fsTarget}`) : c.formEndpoint;
    if (endpoint) {
      const btn = $('button[type=submit]', f);
      btn.disabled = true;
      const payload = { ...fd, _subject: `Portfolio · ${fd.subject} · ${fd.name}`, _replyto: fd.email };
      if (c.formEndpoint === 'formsubmit') Object.assign(payload, { _template: 'table', _captcha: 'false' });
      try {
        const r = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(payload) });
        const res = await r.json().catch(() => ({}));
        if (!r.ok || res.success === false || res.success === 'false') throw new Error(res.message || r.status);
        f.reset();
        msg.textContent = t('contact.sent');
        msg.className = 'form-msg ok';
      } catch (err) {
        console.warn('Contact form:', err.message);
        msg.textContent = t('contact.error');
        msg.className = 'form-msg err';
      }
      btn.disabled = false;
    } else if (email) {
      location.href = `mailto:${email}?subject=${encodeURIComponent(`[${fd.subject}] ${fd.name}`)}&body=${encodeURIComponent(`${fd.message}\n\n${fd.name} <${fd.email}>`)}`;
    } else {
      msg.textContent = t('contact.notConfigured');
      msg.className = 'form-msg err';
    }
  }

  // ---------------------------------------------------------------- render
  function render() {
    document.documentElement.lang = lang;
    document.documentElement.dataset.theme = theme;
    if (page === 'home') document.title = `${data.site.name} — ${lang === 'it' ? 'Fotografia' : 'Photography'}`;
    const out = (PAGES[page] || PAGES.home)();
    const r = typeof out === 'string' ? { body: out } : out;
    $('#app').innerHTML = (r.banner || '') + `<div class="body">${sidebar()}<div class="col"><main class="page-${page}">${r.body}</main>${footer()}</div></div>`;
    bind();
  }

  function bind() {
    $('#themeBtn').onclick = () => { theme = theme === 'dark' ? 'light' : 'dark'; store.set('theme', theme); render(); };
    $$('.lang button').forEach((b) => (b.onclick = () => { lang = b.dataset.lang; store.set('lang', lang); render(); }));
    $$('.chip').forEach((b) => (b.onclick = () => {
      const u = new URL(location.href);
      if (b.dataset.tag) u.searchParams.set('tag', b.dataset.tag); else u.searchParams.delete('tag');
      history.replaceState(null, '', u);
      render();
    }));
    const form = $('#contactForm');
    if (form) form.addEventListener('submit', submitForm);
    $$('.sel img, .grid img, .tile img, .mosaic img').forEach((img) => {
      if (img.complete) img.classList.add('in');
      else img.addEventListener('load', () => img.classList.add('in'), { once: true });
    });
    if (page === 'map') initMap();
    fillSelection();
    layoutGrids();
    fillMosaic();
    fillTiles();
    fitSizes();
    watchGrids();
    initBanner();
  }

  // banner slideshow
  let bTimer, bIdx = 0;
  function initBanner() {
    clearTimeout(bTimer);
    const s = $$('#banner .bs');
    if (s.length < 2) return;
    const d = $$('#banner .b-dots i');
    const show = (k) => {
      bIdx = (k + s.length) % s.length;
      s.forEach((x, j) => x.classList.toggle('on', j === bIdx));
      d.forEach((x, j) => x.classList.toggle('on', j === bIdx));
      clearTimeout(bTimer);
      bTimer = setTimeout(() => show(bIdx + 1), 7000);
    };
    $$('#banner [data-b]').forEach((b) => (b.onclick = () => show(bIdx + +b.dataset.b)));
    show(0);
  }

  // Home selection: whole photos in rows that fill the full width, nothing cropped, no empty spaces.
  // The photos keep their order; the rows are split so that their heights are as even as possible.
  function fillSelection() {
    $$('.sel').forEach((box) => {
      const W = box.getBoundingClientRect().width;
      if (!W) return;
      const items = $$('.g-item', box);
      const ratios = items.map((el) => parseFloat(el.style.getPropertyValue('--r')) || 1.5);
      const gap = parseFloat(getComputedStyle(box).rowGap) || 0;
      const ideal = W >= 800 ? 4 : W >= 520 ? 3 : 1.9; // how many times wider than tall a row should be
      const best = [{ cost: 0 }];
      for (let end = 1; end <= items.length; end++) {
        let sum = 0;
        best[end] = { cost: Infinity };
        for (let from = end - 1; from >= 0; from--) {
          sum += ratios[from];
          const cost = best[from].cost + Math.log(sum / ideal) ** 2;
          if (cost < best[end].cost) best[end] = { cost, from, sum };
        }
      }
      const rows = [];
      for (let end = items.length; end > 0; end = best[end].from) {
        const { from, sum } = best[end];
        const row = document.createElement('div');
        row.className = 'sel-row';
        row.style.height = `${(W - gap * (end - from - 1)) / sum}px`;
        row.append(...items.slice(from, end));
        rows.unshift(row);
      }
      box.replaceChildren(...rows);
    });
  }

  // Justified rows: every row fills the width, keeping each photo's proportions.
  function layoutGrids() {
    $$('.grid').forEach((g) => {
      const W = g.clientWidth;
      if (!W) return;
      const cs = getComputedStyle(g);
      const target = parseFloat(cs.getPropertyValue('--row-h')) || 300;
      const gap = parseFloat(cs.columnGap) || 0;
      const items = $$('.g-item', g);
      const ratios = items.map((el) => parseFloat(el.style.getPropertyValue('--r')) || 1.5);
      const heightFor = (sum, n) => (W - gap * (n - 1)) / sum;
      let row = [], sum = 0;
      const flush = (h) => {
        let used = 0;
        row.forEach((i, k) => {
          // last item takes the remaining pixels so the row edge is perfectly straight
          const w = k === row.length - 1 && h !== target ? W - used - gap * k : Math.floor(ratios[i] * h);
          items[i].style.width = `${w}px`;
          items[i].style.height = `${h}px`;
          used += w;
        });
        row = []; sum = 0;
      };
      items.forEach((_, i) => {
        const r = ratios[i];
        if (row.length) {
          const hWith = heightFor(sum + r, row.length + 1);
          if (hWith < target) {
            const hWithout = heightFor(sum, row.length);
            // close the row where the height is nearest to the target
            if (Math.abs(hWithout - target) <= Math.abs(hWith - target)) { flush(hWithout); }
            else { row.push(i); sum += r; flush(hWith); return; }
          }
        }
        row.push(i); sum += r;
        if (heightFor(sum, row.length) <= target) flush(heightFor(sum, row.length));
      });
      // last row: stretch it to the full width too, unless that would make it far too tall
      if (row.length) { const h = heightFor(sum, row.length); flush(h <= target * 1.9 ? h : target); }
    });
  }
  // Mosaic packing, done here (not by the browser) so that no cell stays empty:
  // 1) every photo takes the first free spot that fits its size, in order;
  // 2) any empty cell left is filled by growing a neighbouring photo into it.
  function fillMosaic() {
    $$('.mosaic').forEach((m) => {
      const items = $$('.m-item', m);
      const cols = getComputedStyle(m).gridTemplateColumns.split(' ').length;
      if (!items.length || !cols) return;
      const size = (el) => {
        const c = el.classList, big = c.contains('m-big');
        if (cols <= 2) return c.contains('m-tall') ? [1, 2] : [2, 2];
        if (c.contains('m-tall')) return big ? [2, 4] : [1, 2];
        if (c.contains('m-pano')) return [Math.min(3, cols), 2];
        return big ? [Math.min(4, cols), 4] : [2, 2];
      };
      const grid = []; // grid[row][col] = index of the photo, or undefined
      const free = (r, c) => c >= 0 && c < cols && !(grid[r] && grid[r][c] !== undefined);
      const put = (i, r, c, w, h) => { for (let y = r; y < r + h; y++) { grid[y] = grid[y] || []; for (let x = c; x < c + w; x++) grid[y][x] = i; } };
      const pos = items.map((el, i) => {
        const [w, h] = size(el);
        for (let r = 0; ; r++) for (let c = 0; c + w <= cols; c++) {
          let ok = true;
          for (let y = r; y < r + h && ok; y++) for (let x = c; x < c + w && ok; x++) if (!free(y, x)) ok = false;
          if (ok) { put(i, r, c, w, h); return { r, c, w, h }; }
        }
      });
      const rows = Math.max(...pos.map((p) => p.r + p.h));
      const emptyRect = (r0, r1, c0, c1) => { for (let y = r0; y < r1; y++) for (let x = c0; x < c1; x++) if (!free(y, x)) return false; return r0 >= 0 && r1 <= rows && c0 >= 0 && c1 <= cols; };
      for (let guard = 0; guard < 500; guard++) {
        let hole = null;
        for (let y = 0; y < rows && !hole; y++) for (let x = 0; x < cols; x++) if (free(y, x)) { hole = [y, x]; break; }
        if (!hole) break;
        const [hy, hx] = hole;
        // try: photo above grows down, photo on the left grows right, photo on the right grows left, photo below grows up
        const cands = [];
        if (hy > 0) cands.push([grid[hy - 1][hx], 'down']);
        if (hx > 0 && grid[hy]) cands.push([grid[hy][hx - 1], 'right']);
        if (grid[hy] && grid[hy][hx + 1] !== undefined) cands.push([grid[hy][hx + 1], 'left']);
        if (grid[hy + 1] && grid[hy + 1][hx] !== undefined) cands.push([grid[hy + 1][hx], 'up']);
        let done = false;
        for (const [i, dir] of cands) {
          if (i === undefined) continue;
          const p = pos[i];
          if (dir === 'down' && emptyRect(p.r + p.h, p.r + p.h + 1, p.c, p.c + p.w)) { p.h++; done = true; }
          else if (dir === 'right' && emptyRect(p.r, p.r + p.h, p.c + p.w, p.c + p.w + 1)) { p.w++; done = true; }
          else if (dir === 'left' && emptyRect(p.r, p.r + p.h, p.c - 1, p.c)) { p.c--; p.w++; done = true; }
          else if (dir === 'up' && emptyRect(p.r - 1, p.r, p.c, p.c + p.w)) { p.r--; p.h++; done = true; }
          if (done) { put(i, p.r, p.c, p.w, p.h); break; }
        }
        if (!done) { // last resort: the photo above takes the hole by growing down, whatever its width
          const i = hy > 0 ? grid[hy - 1][hx] : undefined;
          if (i === undefined) break;
          const p = pos[i]; let w0 = hx, w1 = hx + 1;
          while (w0 > p.c && free(hy, w0 - 1)) w0--;
          while (w1 < p.c + p.w && free(hy, w1)) w1++;
          put(i, hy, w0, w1 - w0, 1); // fills only the free part; the photo keeps its own box
          break;
        }
      }
      items.forEach((el, i) => { const p = pos[i]; el.style.gridColumn = `${p.c + 1} / span ${p.w}`; el.style.gridRow = `${p.r + 1} / span ${p.h}`; });
    });
  }

  // Place tiles: if the last row is not full, its tiles get wider (same height) to fill it
  function fillTiles() {
    $$('.tiles').forEach((g) => {
      const tiles = $$('.tile', g);
      tiles.forEach((el) => { el.style.gridColumn = ''; el.style.aspectRatio = ''; });
      const cols = getComputedStyle(g).gridTemplateColumns.split(' ').length;
      const rest = tiles.length % cols;
      if (!rest || cols < 2) return;
      const last = tiles.slice(-rest);
      const base = Math.floor(cols / rest), extra = cols % rest;
      const gap = parseFloat(getComputedStyle(g).columnGap) || 0, colW = (g.getBoundingClientRect().width - gap * (cols - 1)) / cols;
      last.forEach((el, k) => {
        const span = base + (k < extra ? 1 : 0);
        el.style.gridColumn = `span ${span}`;
        el.style.aspectRatio = `${span * colW + (span - 1) * gap} / ${colW * 2 / 3}`; // same height as the other tiles
      });
    });
  }

  // tell the browser how wide each preview is really shown (a cropped photo needs more width
  // than its box), so it picks the sharp 2000px copy when the 900px one would look soft
  function fitSizes() {
    $$('img[data-ar]').forEach((im) => {
      const box = im.parentElement.getBoundingClientRect();
      if (!box.width) return;
      const need = Math.max(box.width, box.height * +im.dataset.ar);
      im.sizes = `${Math.ceil(need)}px`;
    });
  }

  let resizeTimer;
  const relayout = () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(() => { fillSelection(); layoutGrids(); fillMosaic(); fillTiles(); fitSizes(); }, 80); };
  window.addEventListener('resize', relayout);
  // the gallery width can change after the first layout (fonts, scrollbar, window size): redo the rows
  const seenW = new WeakMap(); // react to width changes only (height changes come from our own layout)
  const gridWatch = window.ResizeObserver ? new ResizeObserver((entries) => {
    if (entries.some((e) => Math.round(e.contentRect.width) !== seenW.get(e.target) && seenW.set(e.target, Math.round(e.contentRect.width)))) relayout();
  }) : null;
  const watchGrids = () => { if (gridWatch) { gridWatch.disconnect(); $$('.sel, .grid, .mosaic, .tiles').forEach((g) => gridWatch.observe(g)); } };


  // open lightbox from any grid / map popup (event delegation)
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-list]');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return; // Ctrl+click opens the photo's page in a new tab
    e.preventDefault();
    openLB(lists[a.dataset.list], +a.dataset.i);
  });
  // light protection against casual downloading
  const protectedSel = 'img, .g-item, .lb, .banner, .tile';
  document.addEventListener('contextmenu', (e) => { if (e.target.closest(protectedSel)) e.preventDefault(); });
  document.addEventListener('dragstart', (e) => { if (e.target.closest(protectedSel)) e.preventDefault(); });

  if (!window.CONTENT) {
    $('#app').innerHTML = '<p style="padding:2rem">Content not found. Run <code>npm run build</code> first.</p>';
    return;
  }
  data = window.CONTENT;
  byId = Object.fromEntries(data.photos.map((p) => [p.id, p]));
  placeBySlug = Object.fromEntries(data.places.map((p) => [p.slug, p]));
  buildLightbox();
  render();
  const wanted = byId[hashId()] ? hashId() : photoPage;
  if (byId[wanted]) {
    if (hashId() && !history.state?.lb) history.replaceState(null, '', location.href.split('#')[0]); // so Back closes the photo
    openById(wanted);
  }
})();
