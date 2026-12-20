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
      'nav.places': 'Places', 'nav.explore': 'Explore', 'nav.map': 'Map', 'nav.about': 'About', 'nav.contact': 'Contact',
      'home.places': 'Places', 'home.selected': 'Selected work', 'home.exploreAll': 'Explore all photos', 'home.scroll': 'Scroll',
      'home.empty': 'No photos yet. Put your photos in the Photos folder (one subfolder per place), run "npm run build" and refresh this page.',
      photos: 'photos', photo: 'photo',
      'places.lead': 'Each place is a small story: a trip, a city, a day worth remembering.',
      'place.prev': 'Previous', 'place.next': 'Next', 'place.all': 'All places', 'place.notFound': 'Place not found.',
      'explore.lead': 'Every photo, all in one place.', 'explore.all': 'All',
      'tag.landscape': 'Landscape', 'tag.street': 'Street', 'tag.architecture': 'Architecture', 'tag.wildlife': 'Wildlife',
      'tag.motorsport': 'Motorsport', 'tag.bw': 'Black & white', 'tag.people': 'People', 'tag.cycling': 'Cycling', 'tag.night': 'Night', 'tag.everyday': 'Everyday',
      'map.lead': 'Where the photos were taken.', 'map.open': 'Open gallery',
      'about.gear': 'Gear', 'about.cameras': 'Cameras', 'about.lenses': 'Lenses', 'about.cta': 'Get in touch',
      'contact.lead': 'Collaborations, editorial projects, prints, or just a hello: write to me.',
      'contact.name': 'Name', 'contact.email': 'Email', 'contact.subject': 'Subject', 'contact.message': 'Message',
      'subj.collab': 'Collaboration', 'subj.prints': 'Prints', 'subj.other': 'Other', 'contact.send': 'Send message',
      'contact.sent': "Thank you! I'll get back to you soon.", 'contact.error': 'Something went wrong. Please try again, or write to me on Instagram.',
      'contact.prints': 'Prints available on request: fine-art paper, sizes and prices on request.',
      'contact.notConfigured': "The form isn't active yet. Please reach me on Instagram.", 'contact.elsewhere': 'Elsewhere',
      'footer.rights': 'All rights reserved. Photos may not be used without permission.',
      'ui.theme': 'Switch light / dark', 'ui.menu': 'Menu', 'ui.close': 'Close', 'ui.prev': 'Previous photo', 'ui.next': 'Next photo',
    },
    it: {
      'nav.places': 'Luoghi', 'nav.explore': 'Esplora', 'nav.map': 'Mappa', 'nav.about': 'Chi sono', 'nav.contact': 'Contatti',
      'home.places': 'Luoghi', 'home.selected': 'Selezione', 'home.exploreAll': 'Esplora tutte le foto', 'home.scroll': 'Scorri',
      'home.empty': 'Ancora nessuna foto. Metti le tue foto nella cartella Photos (una sottocartella per luogo), esegui "npm run build" e ricarica questa pagina.',
      photos: 'foto', photo: 'foto',
      'places.lead': 'Ogni luogo è una piccola storia: un viaggio, una città, una giornata da ricordare.',
      'place.prev': 'Precedente', 'place.next': 'Successivo', 'place.all': 'Tutti i luoghi', 'place.notFound': 'Luogo non trovato.',
      'explore.lead': 'Tutte le foto, in un unico posto.', 'explore.all': 'Tutte',
      'tag.landscape': 'Paesaggio', 'tag.street': 'Street', 'tag.architecture': 'Architettura', 'tag.wildlife': 'Fauna',
      'tag.motorsport': 'Motorsport', 'tag.bw': 'Bianco e nero', 'tag.people': 'Persone', 'tag.cycling': 'Ciclismo', 'tag.night': 'Notte', 'tag.everyday': 'Quotidiano',
      'map.lead': 'Dove sono state scattate le foto.', 'map.open': 'Apri la galleria',
      'about.gear': 'Attrezzatura', 'about.cameras': 'Fotocamere', 'about.lenses': 'Obiettivi', 'about.cta': 'Scrivimi',
      'contact.lead': 'Collaborazioni, progetti editoriali, stampe o anche solo un saluto: scrivimi.',
      'contact.name': 'Nome', 'contact.email': 'Email', 'contact.subject': 'Argomento', 'contact.message': 'Messaggio',
      'subj.collab': 'Collaborazione', 'subj.prints': 'Stampe', 'subj.other': 'Altro', 'contact.send': 'Invia messaggio',
      'contact.sent': 'Grazie! Ti risponderò presto.', 'contact.error': 'Qualcosa è andato storto. Riprova, oppure scrivimi su Instagram.',
      'contact.prints': 'Stampe disponibili su richiesta: carta fine-art, formati e prezzi su richiesta.',
      'contact.notConfigured': 'Il modulo non è ancora attivo. Scrivimi su Instagram.', 'contact.elsewhere': 'Altrove',
      'footer.rights': 'Tutti i diritti riservati. Le foto non possono essere usate senza permesso.',
      'ui.theme': 'Tema chiaro / scuro', 'ui.menu': 'Menu', 'ui.close': 'Chiudi', 'ui.prev': 'Foto precedente', 'ui.next': 'Foto successiva',
    },
  };

  let lang = store.get('lang') || ((navigator.language || '').toLowerCase().startsWith('it') ? 'it' : 'en');
  let theme = store.get('theme') || 'dark';
  const t = (k) => I18N[lang][k] ?? I18N.en[k] ?? k;
  const tr = (o) => (o && typeof o === 'object' ? o[lang] || o.en || '' : o || '');
  const tagName = (tag) => (I18N[lang]['tag.' + tag] ? t('tag.' + tag) : tag.charAt(0).toUpperCase() + tag.slice(1));

  const page = document.body.dataset.page;
  let data, byId, placeBySlug;
  const lists = {}; // photo lists used by the lightbox, by key

  // ---------------------------------------------------------------- icons
  const I = {
    sun: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="4.2"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/></svg>',
    moon: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z"/></svg>',
    menu: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 7h18M3 12h18M3 17h18"/></svg>',
    close: '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.3"><path d="M5 5l14 14M19 5L5 19"/></svg>',
    left: '<svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" stroke-width="1.1"><path d="M15 4l-8 8 8 8"/></svg>',
    right: '<svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" stroke-width="1.1"><path d="M9 4l8 8-8 8"/></svg>',
    ig: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".8" fill="currentColor"/></svg>',
    mail: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.5 6l8.5 7 8.5-7"/></svg>',
  };

  // ---------------------------------------------------------------- shared pieces
  const NAV = [['places.html', 'places'], ['explore.html', 'explore'], ['map.html', 'map'], ['about.html', 'about'], ['contact.html', 'contact']];
  const overHero = page === 'home' || page === 'place';

  function header() {
    const active = page === 'place' ? 'places' : page;
    return `<header class="site-header ${overHero ? 'over' : 'solid'}" id="hdr">
      <a class="brand" href="index.html">${esc(data.site.name)}</a>
      <nav class="nav" id="nav">${NAV.map(([h, k]) => `<a href="${h}" class="${active === k ? 'active' : ''}">${t('nav.' + k)}</a>`).join('')}</nav>
      <div class="controls">
        <button class="icon-btn" id="themeBtn" title="${t('ui.theme')}" aria-label="${t('ui.theme')}">${theme === 'dark' ? I.sun : I.moon}</button>
        <div class="lang" role="group" aria-label="Language">
          <button data-lang="en" class="${lang === 'en' ? 'on' : ''}">EN</button><span>/</span><button data-lang="it" class="${lang === 'it' ? 'on' : ''}">IT</button>
        </div>
        <button class="icon-btn burger" id="burger" aria-label="${t('ui.menu')}">${I.menu}</button>
      </div>
    </header>`;
  }

  function footer() {
    const c = data.site.contact || {};
    return `<footer class="site-footer">
      <div>© ${new Date().getFullYear()} ${esc(data.site.name)}. ${t('footer.rights')}</div>
      <div class="footer-links">
        ${c.instagram ? `<a href="https://instagram.com/${esc(c.instagram)}" target="_blank" rel="noopener">${I.ig}<span>@${esc(c.instagram)}</span></a>` : ''}
        ${contactEmail() ? `<a href="mailto:${esc(contactEmail())}">${I.mail}<span>${esc(contactEmail())}</span></a>` : ''}
      </div>
    </footer>`;
  }

  const count = (n) => `${n} ${n === 1 ? t('photo') : t('photos')}`;

  function grid(photos, key) {
    lists[key] = photos;
    return `<div class="grid">${photos.map((p, i) => `
      <a href="#" class="g-item" data-list="${key}" data-i="${i}" style="--r:${(p.w / p.h).toFixed(4)};--c:${p.color}">
        <img src="${p.thumb}" alt="${esc(tr(p.caption))}" loading="lazy" decoding="async" draggable="false">
        <span class="g-cap">${esc(tr(p.caption))}${p.location ? `<small>${esc(p.location)}</small>` : ''}</span>
      </a>`).join('')}</div>`;
  }

  function placeCard(p) {
    const c = byId[p.cover];
    return `<a class="card" href="place.html?p=${p.slug}">
      <div class="card-img" style="--c:${c.color}"><img src="${c.thumb}" alt="${esc(tr(p.title))}" loading="lazy" draggable="false"></div>
      <div class="card-body"><h3>${esc(tr(p.title))}</h3><span>${[p.year, count(p.photos.length)].filter(Boolean).join(' · ')}</span></div>
    </a>`;
  }

  const pageHead = (title, lead) => `<div class="page-head"><h1>${esc(title)}</h1>${lead ? `<p>${esc(lead)}</p>` : ''}</div>`;

  // ---------------------------------------------------------------- pages
  const PAGES = {
    home() {
      const hero = byId[data.site.hero] || data.photos[0];
      const featured = data.photos.filter((p) => p.featured);
      if (!hero) {
        return `<section class="wrap empty-state">
          <p class="eyebrow">${esc(tr(data.site.tagline))}</p><h1>${esc(data.site.name)}</h1>
          <p class="statement">${esc(tr(data.site.statement))}</p>
          <p class="muted">${t('home.empty')}</p></section>`;
      }
      return `<section class="hero">
          <img class="hero-img" src="${hero.src}" alt="${esc(tr(hero.caption))}" draggable="false" fetchpriority="high">
          <div class="hero-shade"></div>
          <div class="hero-text">
            <p class="eyebrow">${esc(tr(data.site.tagline))}</p>
            <h1>${esc(data.site.name)}</h1>
            <p class="statement">${esc(tr(data.site.statement))}</p>
          </div>
          <a class="hero-cue" href="#places">${t('home.scroll')}<span></span></a>
        </section>
        <section class="wrap section" id="places">
          <div class="section-head"><h2>${t('home.places')}</h2><a href="places.html" class="link">${t('place.all')} →</a></div>
          <div class="cards">${data.places.map(placeCard).join('')}</div>
        </section>
        <section class="wrap section">
          <div class="section-head"><h2>${t('home.selected')}</h2></div>
          ${grid(featured.length ? featured : data.photos, 'featured')}
          <div class="center"><a class="btn" href="explore.html">${t('home.exploreAll')}</a></div>
        </section>`;
    },

    places() {
      document.title = `${t('nav.places')} — ${data.site.name}`;
      return `<section class="wrap">${pageHead(t('nav.places'), t('places.lead'))}
        <div class="cards cards-lg">${data.places.map(placeCard).join('')}</div></section>`;
    },

    place() {
      const slug = new URLSearchParams(location.search).get('p');
      const i = data.places.findIndex((p) => p.slug === slug);
      if (i < 0) return `<section class="wrap">${pageHead(t('place.notFound'))}<a class="btn" href="places.html">${t('place.all')}</a></section>`;
      const p = data.places[i];
      const prev = data.places[(i - 1 + data.places.length) % data.places.length];
      const next = data.places[(i + 1) % data.places.length];
      const c = byId[p.cover];
      document.title = `${tr(p.title)} — ${data.site.name}`;
      return `<section class="banner">
          <img src="${c.src}" alt="${esc(tr(p.title))}" draggable="false">
          <div class="hero-shade"></div>
          <div class="banner-text"><p class="eyebrow">${[p.year, count(p.photos.length)].filter(Boolean).join(' · ')}</p><h1>${esc(tr(p.title))}</h1></div>
        </section>
        <section class="wrap">
          ${tr(p.intro) ? `<p class="intro">${esc(tr(p.intro))}</p>` : ''}
          ${grid(p.photos.map((id) => byId[id]), 'place')}
          <nav class="pager">
            <a href="place.html?p=${prev.slug}">← ${esc(tr(prev.title))}</a>
            <a href="places.html" class="muted">${t('place.all')}</a>
            <a href="place.html?p=${next.slug}">${esc(tr(next.title))} →</a>
          </nav>
        </section>`;
    },

    explore() {
      document.title = `${t('nav.explore')} — ${data.site.name}`;
      const tags = {};
      data.photos.forEach((p) => p.tags.forEach((tg) => (tags[tg] = (tags[tg] || 0) + 1)));
      const cur = new URLSearchParams(location.search).get('tag') || '';
      const chips = [['', t('explore.all'), data.photos.length],
        ...Object.entries(tags).sort((a, b) => b[1] - a[1]).map(([k, n]) => [k, tagName(k), n])];
      const shown = cur ? data.photos.filter((p) => p.tags.includes(cur)) : data.photos;
      // filters by subject are optional: "exploreFilters": true in site.json turns them on
      const showChips = data.site.exploreFilters === true;
      return `<section class="wrap">${pageHead(t('nav.explore'), t('explore.lead'))}
        ${showChips ? '' : '<!--'}<div class="chips">${chips.map(([k, label, n]) => `<button class="chip ${k === cur ? 'on' : ''}" data-tag="${esc(k)}">${esc(label)}<small>${n}</small></button>`).join('')}</div>${showChips ? '' : '-->'}
        <div id="exploreGrid">${grid(showChips ? shown : data.photos, 'explore')}</div></section>`;
    },

    map() {
      document.title = `${t('nav.map')} — ${data.site.name}`;
      return `<section class="wrap">${pageHead(t('nav.map'), t('map.lead'))}<div id="map" class="map"></div></section>`;
    },

    about() {
      document.title = `${t('nav.about')} — ${data.site.name}`;
      const imgs = data.site.about?.photos || (data.site.about?.photo ? [data.site.about.photo] : []);
      const paras = tr(data.site.about?.text) || [];
      const g = data.gear;
      return `<section class="wrap about">
        ${imgs.length ? `<div class="about-imgs">${imgs.map((img) => `<div class="about-img" style="--c:${img.color}"><img src="${img.src}" alt="" draggable="false"></div>`).join('')}</div>` : ''}
        <div class="about-text">
          <h1>${t('nav.about')}</h1>
          ${paras.map((x) => `<p>${esc(x)}</p>`).join('')}
          <h2>${t('about.gear')}</h2>
          <dl class="gear">
            ${g.cameras.length ? `<dt>${t('about.cameras')}</dt><dd>${g.cameras.map(esc).join('<br>')}</dd>` : ''}
            ${g.lenses.length ? `<dt>${t('about.lenses')}</dt><dd>${g.lenses.map(esc).join('<br>')}</dd>` : ''}
          </dl>
          <a class="btn" href="contact.html">${t('about.cta')}</a>
        </div></section>`;
    },

    contact() {
      document.title = `${t('nav.contact')} — ${data.site.name}`;
      const c = data.site.contact || {};
      return `<section class="wrap contact">
        <div>${pageHead(t('nav.contact'), t('contact.lead'))}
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
        </div>
        <aside class="contact-aside">
          <p class="note">${t('contact.prints')}</p>
          <h2>${t('contact.elsewhere')}</h2>
          ${c.instagram ? `<a class="contact-link" href="https://instagram.com/${esc(c.instagram)}" target="_blank" rel="noopener">${I.ig}@${esc(c.instagram)}</a>` : ''}
          ${contactEmail() ? `<a class="contact-link" href="mailto:${esc(contactEmail())}">${I.mail}${esc(contactEmail())}</a>` : ''}
        </aside></section>`;
    },
  };

  // ---------------------------------------------------------------- lightbox
  const lb = { list: [], i: 0, el: null };
  function buildLightbox() {
    const el = document.createElement('div');
    el.className = 'lb';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.innerHTML = `<button class="lb-btn lb-close">${I.close}</button>
      <button class="lb-btn lb-prev">${I.left}</button><button class="lb-btn lb-next">${I.right}</button>
      <figure class="lb-fig"><div class="lb-imgwrap"><img class="lb-img" alt="" draggable="false"></div>
      <figcaption class="lb-cap"></figcaption></figure>`;
    document.body.appendChild(el);
    lb.el = el;
    $('.lb-close', el).onclick = closeLB;
    $('.lb-prev', el).onclick = () => stepLB(-1);
    $('.lb-next', el).onclick = () => stepLB(1);
    el.addEventListener('click', (e) => { if (e.target === el || e.target.classList.contains('lb-imgwrap')) closeLB(); });
    let x0 = null;
    el.addEventListener('touchstart', (e) => (x0 = e.touches[0].clientX), { passive: true });
    el.addEventListener('touchend', (e) => {
      if (x0 == null) return;
      const dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 50) stepLB(dx < 0 ? 1 : -1);
      x0 = null;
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
    $('.lb-prev', lb.el).setAttribute('aria-label', t('ui.prev'));
    $('.lb-next', lb.el).setAttribute('aria-label', t('ui.next'));
  }
  function openLB(list, i) {
    lb.list = list; lb.i = i;
    labelsLB();
    lb.el.classList.toggle('single', list.length < 2);
    showLB();
    lb.el.classList.add('open');
    document.documentElement.classList.add('noscroll');
  }
  function closeLB() { lb.el.classList.remove('open'); document.documentElement.classList.remove('noscroll'); }
  function stepLB(d) { if (lb.list.length < 2) return; lb.i = (lb.i + d + lb.list.length) % lb.list.length; showLB(); }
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
    $('.lb-cap', lb.el).innerHTML = `
      <div><div class="lb-title">${esc(tr(p.caption))}</div><div class="lb-meta">${meta.map(esc).join(' · ')}</div></div>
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
    document.head.appendChild(css);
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
        .bindPopup(`<a href="#" class="map-pop" data-list="map" data-i="${i}"><img src="${p.thumb}" alt=""><strong>${esc(tr(p.caption))}</strong><small>${esc(p.location)}</small></a>`);
    });
    const placeMarkers = [];
    data.places.filter((p) => p.coords).forEach((p) => {
      pts.push(p.coords);
      const c = byId[p.cover];
      placeMarkers.push(L.marker(p.coords, { icon: L.divIcon({ className: 'pin-place', html: `<span>${esc(tr(p.title))}</span>`, iconSize: null }) })
        .addTo(map)
        .bindPopup(`<a href="place.html?p=${p.slug}" class="map-pop"><img src="${c.thumb}" alt=""><strong>${esc(tr(p.title))}</strong><small>${count(p.photos.length)} · ${t('map.open')} →</small></a>`));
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
    const endpoint = c.formEndpoint === 'formsubmit' ? (email && `https://formsubmit.co/ajax/${email}`) : c.formEndpoint;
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
    const body = (PAGES[page] || PAGES.home)();
    $('#app').innerHTML = header() + `<main class="page-${page}">${body}</main>` + footer();
    bind();
  }

  function bind() {
    $('#themeBtn').onclick = () => { theme = theme === 'dark' ? 'light' : 'dark'; store.set('theme', theme); render(); };
    $$('.lang button').forEach((b) => (b.onclick = () => { lang = b.dataset.lang; store.set('lang', lang); render(); }));
    $('#burger').onclick = () => $('#hdr').classList.toggle('menu-open');
    $$('.chip').forEach((b) => (b.onclick = () => {
      const u = new URL(location.href);
      if (b.dataset.tag) u.searchParams.set('tag', b.dataset.tag); else u.searchParams.delete('tag');
      history.replaceState(null, '', u);
      render();
    }));
    const form = $('#contactForm');
    if (form) form.addEventListener('submit', submitForm);
    $$('.grid img, .card img').forEach((img) => {
      if (img.complete) img.classList.add('in');
      else img.addEventListener('load', () => img.classList.add('in'), { once: true });
    });
    if (page === 'map') initMap();
    layoutGrids();
    onScroll();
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
      if (row.length) flush(Math.min(target, heightFor(sum, row.length)) === target ? target : heightFor(sum, row.length));
    });
  }
  let resizeTimer;
  window.addEventListener('resize', () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(layoutGrids, 120); });

  function onScroll() {
    const h = $('#hdr');
    if (h && overHero) h.classList.toggle('solid', window.scrollY > window.innerHeight * 0.55);
  }

  // open lightbox from any grid / map popup (event delegation)
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-list]');
    if (!a) return;
    e.preventDefault();
    openLB(lists[a.dataset.list], +a.dataset.i);
  });
  // light protection against casual downloading
  const protectedSel = 'img, .g-item, .lb, .hero, .banner';
  document.addEventListener('contextmenu', (e) => { if (e.target.closest(protectedSel)) e.preventDefault(); });
  document.addEventListener('dragstart', (e) => { if (e.target.closest(protectedSel)) e.preventDefault(); });
  window.addEventListener('scroll', onScroll, { passive: true });

  if (!window.CONTENT) {
    $('#app').innerHTML = '<p style="padding:2rem">Content not found. Run <code>npm run build</code> first.</p>';
    return;
  }
  data = window.CONTENT;
  byId = Object.fromEntries(data.photos.map((p) => [p.id, p]));
  placeBySlug = Object.fromEntries(data.places.map((p) => [p.slug, p]));
  buildLightbox();
  render();
})();
