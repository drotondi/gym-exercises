import { compile, sample, bounds, draw } from './rig.js';
import { POSES } from './poses.js';
import { EXERCISES, MODS } from './exercises.js';
import { SECTIONS, ZONES, STR } from './i18n.js';

const $ = (s) => document.querySelector(s);
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
const store = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* modo privado */ } } };
const still = matchMedia('(prefers-reduced-motion: reduce)');
const byId = new Map(EXERCISES.map((e) => [e.id, e]));
const compiled = {};
const anim = (name) => compiled[name] || (compiled[name] = Object.assign(compile(POSES[name]), { ticks: POSES[name].ticks }));

let lang = store.get('lang') === 'en' ? 'en' : 'es';
let zone = null, order = EXERCISES, current = null;
const T = () => STR[lang];
const zoneName = (id) => ZONES.find((z) => z.id === id)[lang];

let theme;
const readTheme = () => {
  const c = getComputedStyle(document.documentElement), v = (n) => c.getPropertyValue(n).trim();
  theme = { skin: v('--f-skin'), tee: v('--f-tee'), shorts: v('--f-shorts'), shoe: v('--f-shoe'), hair: v('--f-hair'), line: v('--f-line'), far: v('--f-far'), bell: v('--f-bell'), bellEdge: v('--f-edge'), steel: v('--f-steel'), base: v('--f-base'), trail: v('--f-trail'), accent: v('--accent'), shadow: v('--f-shadow') };
};
readTheme();
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { readTheme(); views.forEach((v) => (v.dirty = true)); });

const heatOf = (e) => Object.fromEntries([...e.s.map((z) => [z, 0.28]), ...e.z.map((z) => [z, 1])]);

// ---------- Lienzos: un solo bucle dibuja únicamente lo visible ----------
const views = new Set();
const seen = new IntersectionObserver((list) => list.forEach((i) => { const v = i.target.view; if (v) { v.on = i.isIntersecting; v.dirty = true; } }), { rootMargin: '80px' });
const sized = new ResizeObserver((list) => list.forEach((i) => { const v = i.target.view; if (v) { v.w = i.contentRect.width; v.h = i.contentRect.height; v.dirty = true; } }));
function mount(canvas, view) {
  canvas.view = Object.assign(view, { canvas, ctx: canvas.getContext('2d'), on: false, dirty: true, w: 0, h: 0 });
  views.add(view); seen.observe(canvas); sized.observe(canvas); return view;
}
function unmount(v) { views.delete(v); seen.unobserve(v.canvas); sized.unobserve(v.canvas); }

function fit(v, b, pad, low = pad) {
  const w = b[2] - b[0], h = b[3] - b[1], s = Math.min((v.w - pad * 2) / w, (v.h - pad - low) / h, (v.h - pad - low) / 1.5);
  // centrado en horizontal; en vertical, apoyado cerca de la base
  const oy = v.h - low - Math.max(0, v.h - pad - low - h * s) * 0.35 - b[3] * s;
  return { scale: s, ox: v.w / 2 - (s * (b[0] + b[2])) / 2, oy };
}
function render(v) {
  const dpr = Math.min(devicePixelRatio || 1, 2), W = Math.round(v.w * dpr), H = Math.round(v.h * dpr);
  if (!W || !H) return;
  if (v.canvas.width !== W || v.canvas.height !== H) { v.canvas.width = W; v.canvas.height = H; }
  const { ctx } = v; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, v.w, v.h);
  if (v.box?.yaw !== v.yaw) v.box = { yaw: v.yaw, b: bounds(v.c, v.yaw) };
  v.fitted = { yaw: v.yaw, ...fit(v, v.box.b, v.pad, v.low), ticks: v.c.ticks };
  v.pose = sample(v.c, v.ms);
  draw(ctx, v.pose, v.fitted, theme, v.heat, v.trail ? trailOf(v.c, v.ms) : null);
}
function trailOf(c, ms) {
  const n = c.path.length, i = Math.floor(((ms % c.total) / c.total) * n), steps = Math.max(3, Math.round((420 / c.total) * n));
  const now = sample(c, ms).bells;
  return now.map((b, k) => [b.body, ...Array.from({ length: steps }, (_, q) => c.path[(i - q + n) % n].bells[k]?.body).filter(Boolean)]);
}
let last = 0, tick = 0;
requestAnimationFrame(function loop(now) {
  const dt = Math.min(60, now - last); last = now; tick++;
  for (const v of views) {
    if (!v.on || (detail.open && v !== stage)) continue;
    const moved = v.step?.(dt);
    if (v.playing) v.ms += dt * v.speed;
    if (v.small && !v.dirty && (tick + v.small) % 2) continue; // tarjetas a media frecuencia, alternadas
    if (v.playing || moved || v.dirty) { v.dirty = false; render(v); }
  }
  requestAnimationFrame(loop);
});

// ---------- Mapa del cuerpo ----------
const idle = compile({ yaw: 20, frames: [
  { hl: { s: [0.13, -0.57, 0.02] }, hr: { s: [-0.13, -0.57, 0.02] }, hold: 'none', t: 1900 },
  { p: [0, 0.911, 0], lean: 1, hl: { s: [0.14, -0.565, 0.03] }, hr: { s: [-0.14, -0.565, 0.03] }, hold: 'none', t: 1900 }] });
const map = mount($('#body'), { c: idle, yaw: 20, ms: 0, speed: 1, pad: 10, playing: !still.matches, heat: {} });
map.step = (dt) => { // gira hacia la zona elegida y la enciende de a poco
  const k = still.matches ? 1 : 1 - Math.exp(-dt / 130), goal = zone ? ZONES.find((z) => z.id === zone).yaw : 20;
  let moved = false;
  if (Math.abs(goal - map.yaw) > 0.05) { map.yaw += (goal - map.yaw) * k; moved = true; } else map.yaw = goal;
  for (const { id } of ZONES) {
    const h = map.heat[id] || 0, g = id === zone ? 1 : 0;
    if (Math.abs(g - h) > 0.004) { map.heat[id] = h + (g - h) * k; moved = true; } else map.heat[id] = g;
  }
  return moved;
};
function zoneAt(x, y) { // qué parte del muñeco se tocó
  const j = map.pose, f = map.fitted; if (!j) return null;
  const c = Math.cos((f.yaw * Math.PI) / 180), s = Math.sin((f.yaw * Math.PI) / 180), rear = c < 0;
  const at = (p) => [f.ox + f.scale * (p[0] * c + p[2] * s), f.oy - f.scale * p[1] * 0.99];
  const mid = (a, b, t = 0.5) => a.map((v, i) => v + (b[i] - v) * t);
  const spots = [['shoulders', j.sl], ['shoulders', j.sr], ['arms', mid(j.sl, j.elbL, 0.8)], ['arms', mid(j.sr, j.elbR, 0.8)], ['arms', mid(j.elbL, j.hanL)], ['arms', mid(j.elbR, j.hanR)],
    [rear ? 'back' : 'chest', mid(j.sh, j.waist, 0.3)], [rear ? 'back' : 'core', j.waist], [rear ? 'glutes' : 'core', mid(j.pelvis, j.waist, rear ? 0.1 : 0.45)],
    ['legs', mid(j.hipL, j.kneeL)], ['legs', mid(j.hipR, j.kneeR)], ['legs', j.kneeL], ['legs', j.kneeR], ['legs', mid(j.kneeL, j.ankL)], ['legs', mid(j.kneeR, j.ankR)]];
  let best = null, d = f.scale * 0.2;
  for (const [z, p] of spots) { const q = at(p), e = Math.hypot(q[0] - x, q[1] - y); if (e < d) { d = e; best = z; } }
  return best;
}
$('#body').addEventListener('click', (e) => { const z = zoneAt(e.offsetX, e.offsetY); if (z) choose(z, true); });

// ---------- Portada ----------
let tiles = [];
function paintMenu() {
  tiles.forEach(unmount); tiles = [];
  $('#menu').replaceChildren(...SECTIONS.map((s) => {
    const canvas = el('canvas'), arrow = el('span', { className: 'go', innerHTML: '<svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>' });
    canvas.setAttribute('aria-hidden', 'true'); arrow.setAttribute('aria-hidden', 'true');
    const c = anim(s.pose);
    tiles.push(mount(canvas, { c, yaw: c.yaw, ms: still.matches ? 900 : 0, speed: 1, pad: 28, playing: !still.matches, heat: s.heat, trail: true }));
    return el('li', {}, el('a', { href: `#/${s.id}` }, canvas, el('div', {}, el('h3', { textContent: s[lang][0] }), el('p', { textContent: s[lang][1] }), arrow)));
  }));
}

// ---------- Lista ----------
const narrow = matchMedia('(max-width: 1000px)');
function choose(z, scroll) {
  zone = z; paintZones(); paintList();
  if (scroll && narrow.matches) setTimeout(() => $('#results').scrollIntoView({ behavior: still.matches ? 'auto' : 'smooth' }), 550);
}
function paintZones() {
  const old = document.activeElement?.dataset?.zone;
  $('#zones').replaceChildren(...[null, ...ZONES.map((z) => z.id)].map((id) => {
    const b = el('button', { type: 'button', textContent: id ? zoneName(id) : T().allShort, onclick: () => choose(id, true) });
    b.dataset.zone = id || 'all'; b.setAttribute('aria-pressed', id === zone); return b;
  }));
  if (old) $(`[data-zone="${old}"]`)?.focus({ preventScroll: true });
}
const goal = (e) => `${e.reps[0]} ${T().units[e.reps[1]]}`;
let cards = [];
function paintList() {
  cards.forEach(unmount); cards = [];
  const groups = zone
    ? [[T().main, EXERCISES.filter((e) => e.z.includes(zone))], [T().also, EXERCISES.filter((e) => e.s.includes(zone))]]
    : [[T().all, EXERCISES]];
  if (zone) groups[0][1].sort((a, b) => a.z.indexOf(zone) - b.z.indexOf(zone) || a.lvl - b.lvl);
  order = groups.flatMap((g) => g[1]);
  $('#results').replaceChildren(...groups.filter((g) => g[1].length).map(([title, list]) => el('section', { className: 'group' },
    el('h2', {}, title, el('small', { textContent: T().count(list.length) })),
    el('ul', { className: 'grid' }, ...list.map((e) => {
      const canvas = el('canvas'); canvas.setAttribute('aria-hidden', 'true');
      const c = anim(e.pose);
      cards.push(mount(canvas, { c, yaw: c.yaw, ms: still.matches ? c.frames[0].t : 0, speed: 1, pad: 18, playing: !still.matches, heat: heatOf(e), trail: true, small: cards.length + 1 }));
      return el('li', {}, el('button', { type: 'button', className: 'card', onclick: () => go(e.id) }, canvas, el('span', { textContent: e[lang].n }), el('small', { textContent: T().levels[e.lvl] })));
    })))));
}

// ---------- Rutas: #/ portada · #/kettlebell sección · #/kettlebell/7 ficha ----------
const detail = $('#detail');
const stage = mount($('#stage'), { c: idle, yaw: 0, ms: 0, speed: 1, pad: 40, low: 116, playing: !still.matches, heat: {}, trail: true });
let inApp = false; // si la ficha se abrió desde la lista, cerrar equivale a "atrás"
const go = (id) => { if (detail.open) history.replaceState(null, '', `#/kettlebell/${id}`), route(); else { inApp = true; location.hash = `#/kettlebell/${id}`; } };
function leave() {
  if (!current) return;
  if (inApp) { inApp = false; history.back(); } else { history.replaceState(null, '', '#/kettlebell'); route(); }
}
function route() {
  if (/^#\/\d+$/.test(location.hash)) history.replaceState(null, '', location.hash.replace('#/', '#/kettlebell/')); // enlaces de la primera versión
  const [, section, id] = location.hash.split('/'), home = section !== 'kettlebell';
  if (home === $('#landing').hidden) { $('#landing').hidden = !home; $('#section').hidden = home; scrollTo(0, 0); }
  $('#home').hidden = home; $('#brand').textContent = home ? T().brand : T().title;
  const e = home ? null : byId.get(Number(id));
  if (!e) { current = null; inApp = false; if (detail.open) detail.close(); document.title = home ? T().brand : T().title; return; }
  if (current !== e) {
    const c = anim(e.pose);
    Object.assign(stage, { c, yaw: c.yaw, ms: 0, heat: heatOf(e), box: null, dirty: true });
    current = e; $('#info').scrollTop = detail.scrollTop = 0;
  }
  paintDetail(); if (!detail.open) detail.showModal();
}
function paintDetail() {
  const e = current, t = e[lang], S = T();
  document.title = `${t.n} · ${S.title}`;
  $('#stage').setAttribute('aria-label', S.anim(t.n));
  const vars = (title, list) => el('div', {}, el('h3', { textContent: title }), el('ul', {}, ...list.map((x) => el('li', {}, typeof x === 'number'
    ? el('button', { type: 'button', textContent: byId.get(x)[lang].n, onclick: () => go(x) }) : MODS[x][lang === 'es' ? 0 : 1]))));
  const names = (l) => l.map(zoneName).join(', ');
  $('#info').replaceChildren(
    el('h2', { id: 'd-name', textContent: t.n }), el('p', { textContent: t.d }),
    el('dl', { className: 'facts' }, el('dt', { textContent: S.goal }), el('dd', { textContent: goal(e) }), el('dt', { textContent: S.level }), el('dd', { textContent: S.levels[e.lvl] }),
      el('dt', { textContent: S.works }), el('dd', { textContent: names(e.z) }), el('dt', { textContent: S.secondary }), el('dd', { className: 'sec', textContent: names(e.s) })),
    el('h3', { textContent: S.how }), el('ul', { className: 'cues' }, ...t.c.map((c) => el('li', { textContent: c }))),
    el('div', { className: 'vars' }, vars(S.easier, e.dn), vars(S.harder, e.up)), ...(e.extra ? [el('p', { textContent: S.extraNote })] : []));
  paintControls();
}
function paintControls() {
  $('#play').textContent = stage.playing ? T().pause : T().play;
  $('#slow').setAttribute('aria-pressed', stage.speed < 1);
  $('#scrub').setAttribute('aria-label', T().scrub);
  for (const k of ['prev', 'next', 'close']) $(`#${k}`).setAttribute('aria-label', T()[k]);
}
const move = (d) => { const i = order.indexOf(current); go(order[i < 0 ? 0 : (i + d + order.length) % order.length].id); };
$('#play').onclick = () => { stage.playing = !stage.playing; paintControls(); };
$('#slow').onclick = () => { stage.speed = stage.speed < 1 ? 1 : 0.4; paintControls(); };
const scrub = $('#scrub');
scrub.oninput = () => { stage.playing = false; stage.ms = (scrub.value / 1000) * (stage.c.total - 1); stage.dirty = true; paintControls(); };
stage.step = () => { if (stage.playing) scrub.value = ((stage.ms % stage.c.total) / stage.c.total) * 1000; };
$('#prev').onclick = () => move(-1);
$('#next').onclick = () => move(1);
$('#close').onclick = leave;
detail.addEventListener('cancel', (e) => { e.preventDefault(); leave(); });
detail.addEventListener('close', () => { if (current) leave(); });
detail.addEventListener('click', (e) => { if (e.target === detail) leave(); });
detail.addEventListener('keydown', (e) => { if (e.target.id === 'scrub') return; if (e.key === 'ArrowLeft') move(-1); if (e.key === 'ArrowRight') move(1); });
let grab = null;
$('#stage').addEventListener('pointerdown', (e) => { grab = e.clientX; e.target.setPointerCapture(e.pointerId); });
$('#stage').addEventListener('pointermove', (e) => { if (grab === null) return; stage.yaw -= (e.clientX - grab) * 0.6; grab = e.clientX; stage.dirty = true; });
for (const n of ['pointerup', 'pointercancel']) $('#stage').addEventListener(n, () => (grab = null));
addEventListener('hashchange', route); addEventListener('popstate', route);

// ---------- Idioma ----------
function setLang(l) {
  lang = l; store.set('lang', l); document.documentElement.lang = l;
  document.querySelectorAll('[data-t]').forEach((n) => (n.textContent = T()[n.dataset.t]));
  document.querySelectorAll('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.lang === l));
  $('#body').setAttribute('aria-label', T().figure);
  paintMenu(); paintZones(); paintList(); route();
}
document.querySelectorAll('[data-lang]').forEach((b) => (b.onclick = () => setLang(b.dataset.lang)));
setLang(lang);
window.appReady = true; // lo revisa index.html
