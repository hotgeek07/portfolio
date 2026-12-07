/* =========================================================
   Isaiah Adeyinka — portfolio scripts
   ========================================================= */

/* ---------- Photoshop-style cursors ---------- */
(() => {
  const W = 'stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none"';
  const B = 'stroke="#000" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" fill="none"';
  const svg = body => `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">${body}</svg>`;
  const cur = (s, x, y, fb) => `url("data:image/svg+xml,${encodeURIComponent(s)}") ${x} ${y}, ${fb}`;

  const moveArrow = 'M3 2 L3 21 L8 16.5 L11.5 24 L14.5 22.6 L11 15.4 L17.5 15.4 Z';
  const moveCross = 'M24 18v12M18 24h12M22 20l2-2.5 2 2.5M22 28l2 2.5 2-2.5M20 22l-2.5 2 2.5 2M28 22l2.5 2-2.5 2';
  const MOVE = svg(`<path d="${moveArrow}" fill="#000" stroke="#fff" stroke-width="1.4" stroke-linejoin="round"/>
                    <path d="${moveCross}" ${W}/><path d="${moveCross}" ${B}/>`);
  const cross = 'M16 3v9M16 20v9M3 16h9M20 16h9';
  const PRECISE = svg(`<path d="${cross}" ${W}/><path d="${cross}" ${B}/><circle cx="16" cy="16" r="1.3" fill="#000" stroke="#fff" stroke-width="1"/>`);
  const lens = 'M13 4.5a8.5 8.5 0 1 1 0 17a8.5 8.5 0 1 1 0-17M19.2 19.2L28 28';
  const ZOOM_IN  = svg(`<path d="${lens}" ${W}/><path d="${lens}" ${B}/><path d="M9 13h8M13 9v8" ${B}/>`);
  const ZOOM_OUT = svg(`<path d="${lens}" ${W}/><path d="${lens}" ${B}/><path d="M9 13h8" ${B}/>`);

  const root = document.documentElement.style;
  root.setProperty('--cur-move',     cur(MOVE, 3, 2, 'default'));
  root.setProperty('--cur-precise',  cur(PRECISE, 16, 16, 'pointer'));
  root.setProperty('--cur-zoom',     cur(ZOOM_IN, 13, 13, 'zoom-in'));
  root.setProperty('--cur-zoom-out', cur(ZOOM_OUT, 13, 13, 'zoom-out'));
})();

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Broken images: hide them so the placeholder shows ---------- */
document.addEventListener('error', e => {
  if (e.target.tagName === 'IMG' && e.target.closest('.track')) e.target.remove();
}, true);

// Header logo falls back to text if the file is missing
(() => {
  const logo = document.getElementById('brandLogo');
  const fallback = () => { logo.remove(); document.querySelector('.brand .txt').style.display = 'inline'; };
  if (logo.complete && logo.naturalWidth === 0) fallback(); else logo.addEventListener('error', fallback);
})();

/* ---------- Header turns dark over dark sections ---------- */
const hdr = document.getElementById('hdr');
const darkZones = [...document.querySelectorAll('.dark, footer')];
const onScroll = () => {
  const y = hdr.offsetHeight / 2;
  hdr.classList.toggle('on-dark', darkZones.some(z => {
    const r = z.getBoundingClientRect(); return r.top <= y && r.bottom >= y;
  }));
};
window.addEventListener('scroll', onScroll, { passive: true });
window.addEventListener('resize', onScroll); onScroll();

/* ---------- Slide-in menu ---------- */
const menuBtn = document.getElementById('menuBtn');
const menu = document.getElementById('menu');
const setMenu = open => {
  document.body.classList.toggle('menu-open', open);
  menuBtn.setAttribute('aria-expanded', open);
  menu.setAttribute('aria-hidden', !open);
  if (open) menu.querySelector('.menu-close').focus();
};
menuBtn.addEventListener('click', () => setMenu(true));
menu.querySelectorAll('[data-close], .menu-nav a').forEach(el => el.addEventListener('click', () => setMenu(false)));

/* ---------- Count-up numbers (first time they come into view) ---------- */
(() => {
  const counters = document.querySelectorAll('[data-count]');
  if (reduceMotion) return;
  const run = el => {
    const end = +el.dataset.count, suffix = el.dataset.suffix || '', dur = 1600, start = performance.now();
    const tick = now => {
      const p = Math.min((now - start) / dur, 1);
      el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  counters.forEach(el => el.textContent = '0' + (el.dataset.suffix || ''));
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { run(e.target); io.unobserve(e.target); }
  }), { threshold: .6 });
  counters.forEach(el => io.observe(el));
})();

/* ---------- Scroll reveal ---------- */
(() => {
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: .12 });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));
})();

/* ---------- Work rows: built from content/work.json ---------- */
const COLORS = ['c1','c2','c3','c4','c5','c6','c7'];
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const num = i => String(i + 1).padStart(2, '0');
const img = (src, alt, cls = '') => src ? `<img src="${esc(src)}" alt="${esc(alt)}"${cls ? ` class="${cls}"` : ''} loading="lazy">` : '';
const caption = (a, b) => [a, b].filter(Boolean).map(esc).join(' · ');

const TEMPLATES = {
  logos: (it, i) => `
    <figure class="logo-tile zoom">
      ${img(it.image, `Logo for ${it.name || 'client'}`, it.solid ? 'solid' : '')}
      <span class="ph">Logo ${num(i)}</span>
      <figcaption>${caption(it.name, it.industry)}</figcaption>
    </figure>`,
  campaigns: (it, i) => `
    <figure class="post-card zoom">
      <div class="post ${COLORS[i % 7]}">${img(it.image, `${it.campaign || 'Campaign'}, post ${i + 1}`)}<span class="ph">Post ${num(i)}</span></div>
      <figcaption>${caption(it.campaign, it.platform)}</figcaption>
    </figure>`,
  flyers: (it, i) => `
    <figure class="flyer zoom">
      <div class="frame ${COLORS[(i + 1) % 7]}">${img(it.image, `Flyer for ${it.title || 'event'}`)}<span class="ph">Flyer ${num(i)}</span></div>
      <figcaption>${caption(it.title, it.purpose)}</figcaption>
    </figure>`
};

// Shown if work.json can't be loaded (e.g. the page was opened by double-clicking)
const FALLBACK = {
  logos:     Array.from({ length: 8 }, () => ({ name: 'Brand name', industry: 'Industry' })),
  campaigns: Array.from({ length: 6 }, () => ({ campaign: 'Campaign name', platform: 'Instagram' })),
  flyers:    Array.from({ length: 6 }, () => ({ title: 'Event or brand', purpose: 'Purpose' }))
};

const setSpeeds = () => document.querySelectorAll('.marquee').forEach(m => {
  const t = m.querySelector('.track');
  const speed = +m.dataset.speed || 40;                       // pixels per second
  t.style.setProperty('--dur', (t.scrollWidth / 2 / speed) + 's');
});

const startMarquee = t => {
  if (reduceMotion || !t.children.length) return;
  const originals = [...t.children];
  const addCopy = () => originals.forEach(c => {
    const k = c.cloneNode(true); k.setAttribute('aria-hidden', 'true'); t.appendChild(k);
  });
  let guard = 0;
  while (t.scrollWidth < window.innerWidth && guard++ < 10) addCopy();  // fill the screen
  const setCount = t.children.length;
  for (let i = 0; i < setCount; i++) {                                 // then double for a seamless loop
    const k = t.children[i].cloneNode(true); k.setAttribute('aria-hidden', 'true'); t.appendChild(k);
  }
  t.addEventListener('load', setSpeeds, true);                         // re-time as images load
};

const LISTS = ['logos', 'campaigns', 'flyers'];
Promise.all(LISTS.map(key =>
  fetch(`content/${key}.json`, { cache: 'no-store' })
    .then(r => r.ok ? r.json() : Promise.reject())
    .then(d => Array.isArray(d.items) ? d.items : [])
    .catch(() => null)                                   // null = couldn't load → show placeholders
)).then(results => {
  LISTS.forEach((key, i) => {
    const t = document.querySelector(`.track[data-list="${key}"]`);
    const items = results[i] ?? FALLBACK[key];
    if (!items.length) { t.closest('section').hidden = true; return; }   // empty list hides the section
    t.innerHTML = items.map(TEMPLATES[key]).join('');
    startMarquee(t);
  });
  setSpeeds();
});

/* ---------- Lightbox: click to check a design (pauses all rows) ---------- */
const lb = document.getElementById('lb');
const lbImg = lb.querySelector('img');
const closeLb = () => { lb.classList.remove('show'); document.body.classList.remove('paused'); };
document.addEventListener('click', e => {
  const item = e.target.closest('.zoom');
  const pic = item && item.querySelector('img');
  if (pic) {
    lbImg.src = pic.src; lbImg.alt = pic.alt;
    lbImg.classList.toggle('on-white', item.classList.contains('logo-tile'));
    lb.classList.add('show'); document.body.classList.add('paused');
  } else if (e.target.closest('#lb')) closeLb();
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { closeLb(); setMenu(false); }
});