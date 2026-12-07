/* =========================================================
   Isaiah Adeyinka — portfolio scripts
   ========================================================= */

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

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

/* ---------- Broken work images: remove them so the placeholder shows ---------- */
document.addEventListener('error', e => {
  if (e.target.tagName === 'IMG' && e.target.closest('.track')) e.target.remove();
}, true);

/* ---------- Header logo: fall back to text if the file is missing ---------- */
(() => {
  const onMissing = (img, fn) => {
    if (!img) return;
    if (img.complete && img.naturalWidth === 0) fn(); else img.addEventListener('error', fn);
  };
  const color = document.getElementById('brandLogo');
  const white = document.getElementById('brandLogoWhite');   // optional
  onMissing(white, () => white.remove());
  onMissing(color, () => {
    color.remove(); if (white) white.remove();
    const txt = document.querySelector('.brand .txt');
    if (txt) txt.style.display = 'inline';
  });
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
window.addEventListener('resize', onScroll);
onScroll();

/* ---------- Slide-in menu ---------- */
const menuBtn = document.getElementById('menuBtn');
const menu = document.getElementById('menu');
const setMenu = open => {
  document.body.classList.toggle('menu-open', open);
  menuBtn.setAttribute('aria-expanded', open);
  menu.setAttribute('aria-hidden', !open);
  if (open) { const c = menu.querySelector('.menu-close'); if (c) c.focus(); }
};
menuBtn.addEventListener('click', () => setMenu(true));
menu.querySelectorAll('[data-close], .menu-nav a').forEach(el => el.addEventListener('click', () => setMenu(false)));

/* ---------- Footer year ---------- */
const yr = document.getElementById('yr');
if (yr) yr.textContent = new Date().getFullYear();

/* ---------- Count-up numbers (first time they come into view) ---------- */
(() => {
  if (reduceMotion) return;
  const counters = document.querySelectorAll('[data-count]');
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

/* =========================================================
   WORK ROWS — built from the dashboard files in /content
   ========================================================= */
const COLORS = ['c1','c2','c3','c4','c5','c6','c7'];
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const num = i => String(i + 1).padStart(2, '0');
const img = (src, alt, cls = '') => src ? `<img src="${esc(src)}" alt="${esc(alt)}"${cls ? ` class="${cls}"` : ''} loading="lazy" draggable="false">` : '';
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

// Shown if the content files can't be loaded (e.g. page opened by double-clicking)
const FALLBACK = {
  logos:     Array.from({ length: 8 }, () => ({ name: 'Brand name', industry: 'Industry' })),
  campaigns: Array.from({ length: 6 }, () => ({ campaign: 'Campaign name', platform: 'Instagram' })),
  flyers:    Array.from({ length: 6 }, () => ({ title: 'Event or brand', purpose: 'Purpose' }))
};

/* ---------- Marquees: auto-glide + swipe/drag with momentum ---------- */
const marquees = [];
const measure = () => marquees.forEach(s => { s.half = s.t.scrollWidth / 2; });

const startMarquee = t => {
  if (!t.children.length) return;
  const m = t.closest('.marquee');

  // Duplicate the items so the row loops forever without a gap
  const originals = [...t.children];
  const addCopy = () => originals.forEach(c => {
    const k = c.cloneNode(true); k.setAttribute('aria-hidden', 'true'); t.appendChild(k);
  });
  let guard = 0;
  while (t.scrollWidth < window.innerWidth && guard++ < 10) addCopy();
  const setCount = t.children.length;
  for (let i = 0; i < setCount; i++) {
    const k = t.children[i].cloneNode(true); k.setAttribute('aria-hidden', 'true'); t.appendChild(k);
  }

  const s = {
    m, t, x: 0, half: t.scrollWidth / 2,
    speed: reduceMotion ? 0 : (+m.dataset.speed || 40),   // auto-glide, pixels per second
    hover: false, drag: false, moved: false,
    startX: 0, startOffset: 0, lastX: 0, lastT: 0, vel: 0
  };
  marquees.push(s);

  // Pause the glide while a mouse hovers, so designs are easy to click
  m.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') s.hover = true; });
  m.addEventListener('pointerleave', () => { s.hover = false; });

  // Swipe (finger) or drag (mouse)
  m.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    s.drag = true; s.moved = false; s.vel = 0;
    s.startX = s.lastX = e.clientX; s.startOffset = s.x; s.lastT = performance.now();
  });
  m.addEventListener('pointermove', e => {
    if (!s.drag) return;
    const dx = e.clientX - s.startX;
    if (!s.moved && Math.abs(dx) > 6) {                    // a real swipe, not a tap
      s.moved = true; m.classList.add('dragging');
      try { m.setPointerCapture(e.pointerId); } catch (_) {}
    }
    if (!s.moved) return;
    const now = performance.now(), dt = (now - s.lastT) / 1000;
    if (dt > 0) s.vel = Math.max(-3000, Math.min(3000, (e.clientX - s.lastX) / dt));
    s.lastX = e.clientX; s.lastT = now;
    s.x = s.startOffset + dx;
  });
  const endDrag = () => {
    if (!s.drag) return;
    s.drag = false; m.classList.remove('dragging');
    if (performance.now() - s.lastT > 80) s.vel = 0;       // finger stopped before release → no fling
  };
  m.addEventListener('pointerup', endDrag);
  m.addEventListener('pointercancel', endDrag);
  m.addEventListener('lostpointercapture', endDrag);

  // After a swipe, the release shouldn't count as a click (so the lightbox doesn't open)
  m.addEventListener('click', e => {
    if (s.moved) { e.stopPropagation(); e.preventDefault(); s.moved = false; }
  }, true);
  m.addEventListener('dragstart', e => e.preventDefault());

  t.addEventListener('load', measure, true);               // re-measure as images load
};

// One animation loop drives every row
let lastFrame = performance.now();
const frame = now => {
  const dt = Math.min((now - lastFrame) / 1000, 0.05);
  lastFrame = now;
  const paused = document.body.classList.contains('paused');
  marquees.forEach(s => {
    if (!s.drag) {
      if (Math.abs(s.vel) > 8) {                           // momentum after a flick
        s.x += s.vel * dt;
        s.vel *= Math.pow(0.04, dt);                       // lower = stops sooner, higher = glides longer
      } else {
        s.vel = 0;
        if (!s.hover && !paused) s.x -= s.speed * dt;      // normal glide to the left
      }
    }
    if (s.half > 0) s.x = ((s.x % s.half) - s.half) % s.half; // seamless wrap-around
    s.t.style.transform = `translate3d(${s.x}px,0,0)`;
  });
  requestAnimationFrame(frame);
};
requestAnimationFrame(frame);

// Load your work and build the rows
const LISTS = ['logos', 'campaigns', 'flyers'];
Promise.all(LISTS.map(key =>
  fetch(`content/${key}.json`, { cache: 'no-store' })
    .then(r => r.ok ? r.json() : Promise.reject())
    .then(d => Array.isArray(d.items) ? d.items : [])
    .catch(() => null)                                     // null = couldn't load → placeholders
)).then(results => {
  LISTS.forEach((key, i) => {
    const t = document.querySelector(`.track[data-list="${key}"]`);
    if (!t) return;
    const items = results[i] ?? FALLBACK[key];
    if (!items.length) { t.closest('section').hidden = true; return; }  // empty list hides the section
    t.innerHTML = items.map(TEMPLATES[key]).join('');
    startMarquee(t);
  });
  measure();
});

window.addEventListener('load', measure);
window.addEventListener('resize', measure);

/* ---------- Lightbox: click or tap a design to see it full-size ---------- */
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

/* ---------- CV button (from the dashboard) ---------- */
fetch('content/cv.json', { cache: 'no-store' })
  .then(r => r.ok ? r.json() : Promise.reject())
  .then(cv => {
    if (!cv.file) return;                               // no CV uploaded yet → buttons stay hidden
    document.querySelectorAll('[data-cv]').forEach(a => {
      a.href = cv.file;
      const t = a.querySelector('.cv-text');
      if (t && cv.label) t.textContent = cv.label;
      a.hidden = false;
    });
  })
  .catch(() => {});

/* ---------- About photo: hide the frame if the image is missing ---------- */
(() => {
  const p = document.querySelector('.about-photo img');
  if (!p) return;
  const hide = () => p.closest('.about-photo').remove();
  if (p.complete && p.naturalWidth === 0) hide(); else p.addEventListener('error', hide);
})();
