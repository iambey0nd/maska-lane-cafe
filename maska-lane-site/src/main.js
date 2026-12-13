import '@fontsource/anton/latin-400.css';
import '@fontsource/anton/latin-ext-400.css';
import '@fontsource/dm-sans/latin-400.css';
import '@fontsource/dm-sans/latin-500.css';
import '@fontsource/dm-sans/latin-700.css';
import '@fontsource/dm-sans/latin-ext-400.css';
import '@fontsource/dm-sans/latin-ext-500.css';
import '@fontsource/dm-sans/latin-ext-700.css';
import '@fontsource/fraunces/latin-600-italic.css';
import './style.css';
import { site, chapters, features, gallery, menu, reviews, marquee } from './config.js';
import { createScene } from './scene.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const smooth = (t) => t * t * (3 - 2 * t);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const img = (n) => `${import.meta.env.BASE_URL}img/${n}.jpg`;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ------------------------------------------------------------------ */
/* Content from config                                                 */
/* ------------------------------------------------------------------ */
const STAR = '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2l3 6.9 7.5.7-5.7 5 1.7 7.4L12 18l-6.5 4 1.7-7.4-5.7-5 7.5-.7z"/></svg>';
const stars = (n) => `<span class="stars-row" role="img" aria-label="${n} out of 5 stars">${Array.from({ length: 5 }, (_, i) => `<span style="opacity:${i < n ? 1 : 0.25}">${STAR}</span>`).join('')}</span>`;

const ART = {
  bun: '<svg viewBox="0 0 240 150" aria-hidden="true"><ellipse cx="120" cy="124" rx="100" ry="18" fill="#1E0F0A" fill-opacity=".18"/><path d="M40 112 C40 52 80 30 120 30 C160 30 200 52 200 112 Z" fill="#8A4B1D"/><path d="M52 104 C56 60 86 42 120 42 C154 42 184 60 188 104 Z" fill="#C9843A"/><rect x="92" y="78" width="72" height="22" rx="6" fill="#F7DE7A"/><path d="M64 96 C70 70 90 56 112 52" fill="none" stroke="#FFF1DC" stroke-width="5" stroke-linecap="round" opacity=".5"/></svg>',
  chai: '<svg viewBox="0 0 240 150" aria-hidden="true"><ellipse cx="120" cy="132" rx="70" ry="12" fill="#1E0F0A" fill-opacity=".18"/><path d="M82 52 L158 52 L148 126 Q147 132 140 132 L100 132 Q93 132 92 126 Z" fill="#C9843A"/><path d="M82 52 L158 52 L155 76 L85 76 Z" fill="#FFF3D6"/><path d="M82 52 L158 52 L148 126 Q147 132 140 132 L100 132 Q93 132 92 126 Z" fill="none" stroke="#1E0F0A" stroke-width="4" stroke-linejoin="round"/><path class="steam" d="M104 38 C94 24 114 18 104 4 M124 38 C114 24 134 18 124 4 M144 38 C134 24 154 18 144 4" fill="none" stroke="#1E0F0A" stroke-width="4" stroke-linecap="round" opacity=".55"/></svg>',
  kheema: '<svg viewBox="0 0 240 150" aria-hidden="true"><ellipse cx="120" cy="124" rx="100" ry="18" fill="#000" fill-opacity=".25"/><ellipse cx="120" cy="104" rx="96" ry="30" fill="#FFF1DC"/><ellipse cx="96" cy="96" rx="52" ry="20" fill="#B53520"/><ellipse cx="92" cy="92" rx="40" ry="14" fill="#D1583A"/><circle cx="78" cy="90" r="4" fill="#8A2A18"/><circle cx="96" cy="86" r="4" fill="#8A2A18"/><circle cx="108" cy="94" r="4" fill="#8A2A18"/><ellipse cx="170" cy="92" rx="26" ry="15" fill="#E3B66A"/><ellipse cx="170" cy="86" rx="20" ry="9" fill="#F0CB86"/></svg>',
};

function renderContent() {
  $('#tagline').textContent = site.tagline;
  $('#open-chip').textContent = `Open now · until ${site.openUntil} · ${site.area}`;
  $('#credit').textContent = site.credit;
  $('#marquee').innerHTML = [...marquee, ...marquee].map((t) => `<span>${esc(t)}</span>`).join('');

  $('#cards').innerHTML = features.map((f, i) => `
    <article class="card ${f.tone}" data-reveal data-tilt style="--i:${i}">
      ${ART[f.art]}
      <span class="badge">${esc(f.badge)}</span>
      <h3>${esc(f.name)}</h3>
      <p>${esc(f.text)}</p>
      <p class="price">₹${f.price}</p>
    </article>`).join('');

  let k = 0;
  $('#mosaic').innerHTML = gallery.map((row, r) => `<div class="mrow">${row.map((t) => `
    <figure class="tile" style="--f:${t.flex};--h:${r === 0 ? 440 : 400}px;--i:${k++ % 3}" data-tile>
      <img src="${img(t.img)}" alt="${esc(t.label.toLowerCase())}" loading="lazy" decoding="async" style="object-position:${t.pos}">
      <figcaption>${esc(t.label)}</figcaption>
    </figure>`).join('')}</div>`).join('');

  $('#score').textContent = reviews.rating;
  $('#score-stars').innerHTML = stars(5);
  $('#score-note').textContent = reviews.sample ? `from ${reviews.count} reviews (sample rating for this concept)` : `from ${reviews.count} reviews on Google`;
  $('#rev-grid').innerHTML = reviews.list.map((r, i) => `
    <figure class="rev" data-reveal style="--i:${i}; margin:0">
      ${reviews.sample ? '<span class="tag">SAMPLE REVIEW</span>' : ''}
      <p>${esc(r.text)}</p>
      <figcaption class="who">${stars(r.stars)}${reviews.sample ? '<span>Replace with a real review</span>' : ''}</figcaption>
    </figure>`).join('');

  $('#v-address').innerHTML = site.address.map(esc).join('<br>');
  $('#v-hours').innerHTML = site.hours.map(([d, h]) => `${esc(d)} · ${esc(h)}`).join('<br>');
  $('#v-cost').textContent = site.costForTwo;
  const wa = site.whatsappNumber ? `https://wa.me/${site.whatsappNumber}?text=${encodeURIComponent(site.whatsappText)}` : `https://wa.me/?text=${encodeURIComponent(site.whatsappText)}`;
  $('#wa').href = wa;
  const q = encodeURIComponent(site.mapQuery);
  $('#dir').href = `https://www.google.com/maps/dir/?api=1&destination=${q}`;
  $('#gmaps').href = `https://www.google.com/maps/search/?api=1&query=${q}`;
  if (import.meta.env.VITE_MAP_EMBED !== '0') $('#map-frame').src = `https://www.google.com/maps?q=${q}&z=14&output=embed`; else $('#map-frame').remove();

  $('#chapters').innerHTML = chapters.map((c) => `<div class="chapter"><div class="clock">${esc(c.clock)}</div><h3>${esc(c.title)}</h3><p>${esc(c.text)}</p></div>`).join('');
  $('#rail').innerHTML = chapters.map((c) => `<li>${esc(c.clock)}</li>`).join('');
}

/* ------------------------------------------------------------------ */
/* Menu                                                                */
/* ------------------------------------------------------------------ */
function initMenu() {
  const tabs = $('#tabs'), items = $('#items'), media = $('#menu-media');
  media.innerHTML = menu.cats.map((c) => `<img src="${img(c.img)}" alt="" loading="lazy" decoding="async" data-cat="${c.id}">`).join('') + '<b id="menu-cap"></b>';
  tabs.innerHTML = menu.cats.map((c, i) => `<button class="tab" role="tab" id="tab-${c.id}" data-cat="${c.id}" aria-selected="${i === 0}">${esc(c.label)}</button>`).join('');
  let active = null, busy = false;
  const paint = (id) => {
    active = id;
    items.innerHTML = menu.items[id].map(([name, desc, veg, tag, price], i) => `
      <div class="item" style="--i:${i}">
        <span class="vd ${veg ? 'veg' : 'nonveg'}" role="img" aria-label="${veg ? 'Vegetarian' : 'Non-vegetarian'}"><i></i></span>
        <div><h3>${esc(name)}${tag ? `<em>${esc(tag)}</em>` : ''}</h3><p>${esc(desc)}</p></div>
        <span class="pr">₹${price}</span>
      </div>`).join('');
    items.setAttribute('aria-labelledby', `tab-${id}`);
    $$('.tab', tabs).forEach((b) => b.setAttribute('aria-selected', String(b.dataset.cat === id)));
    $$('img', media).forEach((m) => m.classList.toggle('on', m.dataset.cat === id));
    $('#menu-cap').textContent = menu.cats.find((c) => c.id === id).label.toUpperCase();
  };
  const pick = (id) => {
    if (id === active || busy) return;
    busy = true; items.classList.add('out');
    setTimeout(() => { paint(id); items.classList.remove('out'); busy = false; }, reduced ? 0 : 230);
  };
  tabs.addEventListener('click', (e) => { const b = e.target.closest('.tab'); if (b) pick(b.dataset.cat); });
  tabs.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const ids = menu.cats.map((c) => c.id); const i = ids.indexOf(active);
    const n = ids[(i + (e.key === 'ArrowRight' ? 1 : ids.length - 1)) % ids.length];
    pick(n); setTimeout(() => $(`#tab-${n}`).focus(), 260);
  });
  paint(menu.cats[0].id);
}

/* ------------------------------------------------------------------ */
/* Checked-cloth transitions                                           */
/* ------------------------------------------------------------------ */
function buildCells(el, cols, rows, step) {
  el.style.gridTemplateColumns = `repeat(${cols}, 1fr)`; el.style.gridTemplateRows = `repeat(${rows}, 1fr)`;
  el.innerHTML = '';
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const i = document.createElement('i'); i.style.setProperty('--d', `${(r + c) * step}ms`); el.appendChild(i); }
}
function initWipe() {
  const wipe = $('#wipe'); const cols = innerWidth < 720 ? 6 : 10, rows = innerWidth < 720 ? 9 : 6;
  buildCells(wipe, cols, rows, 14);
  const total = (cols + rows) * 14 + 280;
  let busy = false;
  const go = (hash) => {
    if (busy) return; busy = true;
    const target = hash === '#top' || !hash ? 0 : (() => { const el = $(hash); return el ? el.getBoundingClientRect().top + scrollY : 0; })();
    if (reduced) { scrollTo(0, target); busy = false; return; }
    wipe.classList.add('in');
    setTimeout(() => {
      scrollTo({ top: target, behavior: 'instant' });
      requestAnimationFrame(() => { wipe.classList.remove('in'); setTimeout(() => { busy = false; }, total); });
    }, total);
  };
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[data-wipe]'); if (!a) return;
    const hash = a.getAttribute('href'); if (!hash || hash[0] !== '#') return;
    e.preventDefault(); try { history.replaceState(null, '', hash === '#top' ? location.pathname + location.search : hash); } catch (err) { /* sandboxed frame */ } go(hash);
  });
}

/* ------------------------------------------------------------------ */
/* Reveals, tilt                                                       */
/* ------------------------------------------------------------------ */
function initReveals() {
  $$('.h2').forEach((h) => $$('.mask > span', h).forEach((s, i) => s.style.setProperty('--i', i)));
  const io = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }, { threshold: 0.18, rootMargin: '0px 0px -6% 0px' });
  $$('[data-reveal], .h2').forEach((el) => io.observe(el));
  const rows = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) { $$('[data-tile]', e.target).forEach((t) => t.classList.add('in')); rows.unobserve(e.target); } }, { threshold: 0.12 });
  $$('.mrow').forEach((r) => rows.observe(r));
}
function initTilt() {
  if (matchMedia('(hover: none)').matches || reduced) return;
  $$('[data-tilt]').forEach((c) => {
    c.addEventListener('pointermove', (e) => {
      const r = c.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      c.classList.add('tilting'); c.style.transform = `rotateY(${x * 9}deg) rotateX(${-y * 9}deg) translateY(-6px)`;
    });
    c.addEventListener('pointerleave', () => { c.classList.remove('tilting'); c.style.transform = ''; });
  });
}

/* ------------------------------------------------------------------ */
/* Boot                                                                */
/* ------------------------------------------------------------------ */
renderContent();
initMenu();
initReveals();
initTilt();
initWipe();

// loader cells
const curtain = $('#curtain'); {
  const cells = $('.cells', curtain); const cols = innerWidth < 720 ? 6 : 12, rows = innerWidth < 720 ? 10 : 7;
  buildCells(cells, cols, rows, 28);
}

const lite = matchMedia('(max-width: 820px)').matches || (navigator.hardwareConcurrency || 8) <= 4;
const canvas = $('#scene'), sticky = $('.story-sticky'), story = $('#top');
const hero = $('#hero'), hsChai = $('#hs-chai'), hsBun = $('#hs-bun'), rail = $('#rail'), cue = $('#cue');
const chapEls = $$('.chapter'), railEls = $$('li', rail), nav = $('#nav'), bar = $('#progress');
const tiles = $$('[data-tile]');
let scene = null, lastGlow = 0;

const RANGES = [[0.16, 0.405], [0.405, 0.635], [0.635, 0.85], [0.85, 1.02]];

function onScroll() {
  const sy = scrollY, vh = innerHeight;
  bar.style.transform = `scaleX(${clamp(sy / (document.documentElement.scrollHeight - vh), 0, 1)})`;
  nav.classList.toggle('solid', sy > vh * 0.6);
  const span = story.offsetHeight - vh;
  const p = clamp((sy - story.offsetTop) / span, 0, 1);
  if (scene) scene.setProgress(p);
  const ho = 1 - smooth(clamp((p - 0.05) / 0.07, 0, 1));
  hero.style.opacity = ho; hero.style.visibility = ho < 0.02 ? 'hidden' : 'visible';
  sticky.style.setProperty('--lv', (0.62 * ho).toFixed(3));
  cue.style.opacity = p < 0.03 ? 0.75 : 0;
  const hsOn = (p < 0.07 && innerWidth > 720) || (p > 0.19 && p < 0.4);
  hsChai.classList.toggle('show', hsOn); hsBun.classList.toggle('show', hsOn);
  RANGES.forEach(([a, b], i) => { const on = p >= a && p < b; chapEls[i].classList.toggle('on', on); railEls[i].classList.toggle('on', on); });
  rail.classList.toggle('on', p > 0.14 && p < 0.995);
  // gallery parallax
  if (!reduced) for (const t of tiles) {
    const r = t.getBoundingClientRect(); if (r.bottom < -100 || r.top > vh + 100) continue;
    t.style.setProperty('--py', `${(((r.top + r.height / 2) - vh / 2) / vh * -28).toFixed(1)}px`);
  }
}
let ticking = false;
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { ticking = false; onScroll(); }); } }, { passive: true });

function sizeScene() {
  if (!scene) return;
  const r = sticky.getBoundingClientRect(); scene.resize(Math.round(r.width), Math.round(r.height)); onScroll();
}
addEventListener('resize', () => { sizeScene(); });

addEventListener('pointermove', (e) => {
  if (!scene || e.pointerType !== 'mouse' || reduced) return;
  scene.setPointer((e.clientX / innerWidth - 0.5) * 2, (e.clientY / innerHeight - 0.5) * 2);
}, { passive: true });

async function boot() {
  let ok = true;
  try {
    scene = await createScene(canvas, { lite, reduced });
    scene.onBackground = (bot, top) => {
      const now = performance.now(); if (now - lastGlow < 120) return; lastGlow = now;
      const c = bot.clone().lerp(new (bot.constructor)('#1E0F0A'), 0.62);
      sticky.style.setProperty('--glow', c.getStyle());
    };
    scene.hotspots[0].el = hsChai; scene.hotspots[1].el = hsBun;
    sizeScene();
    new IntersectionObserver(([e]) => scene.setVisible(e.isIntersecting), { rootMargin: '100px' }).observe(story);
    scene.start();
    scene.forceFrame();
  } catch (err) {
    console.warn('WebGL unavailable, using static hero', err); ok = false;
    document.documentElement.classList.add('no-webgl'); canvas.style.display = 'none';
    sticky.style.background = `linear-gradient(90deg, rgba(14,6,4,.85), rgba(14,6,4,.2)), url(${img('counter')}) center/cover`;
    story.style.height = '100vh'; $('#chapters').style.display = 'none'; rail.style.display = 'none'; hsChai.style.display = hsBun.style.display = 'none';
  }
  try { await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 2500))]); } catch (e) { /* ignore */ }
  await new Promise((r) => setTimeout(r, reduced ? 0 : 500));
  curtain.classList.add('open');
  document.body.classList.add('ready');
  if (ok) scene.intro();
  onScroll();
  setTimeout(() => curtain.classList.add('gone'), reduced ? 50 : 1900);
  if (location.hash && $(location.hash)) setTimeout(() => $(location.hash).scrollIntoView(), 100);
}
boot();
window.__maska = { get scene() { return scene; } };
