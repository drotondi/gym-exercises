// Motor de animación: esqueleto 3D + cinemática inversa, dibujado en canvas 2D.
// Ejes: x = izquierda de la persona, y = arriba, z = adelante. Unidades: metros.

const D = Math.PI / 180;
const BODY = { hip: 0.095, thigh: 0.43, shin: 0.42, spineLow: 0.2, spineHigh: 0.28, shoulder: 0.185, upper: 0.29, fore: 0.31, head: 0.225 };

const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const len = (a) => Math.hypot(a[0], a[1], a[2]);
const norm = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const lerp = (a, b, t) => a + (b - a) * t;
const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const smooth = (t) => t * t * (3 - 2 * t);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// Interpola dirección por arco y longitud en línea: las manos describen curvas naturales.
function slerp(a, b, t) {
  const la = len(a), lb = len(b), ua = norm(a), ub = norm(b);
  const w = Math.acos(clamp(dot(ua, ub), -1, 1));
  if (w < 0.02 || w > 3.1) return mix(a, b, t);
  const s = Math.sin(w), ka = Math.sin((1 - t) * w) / s, kb = Math.sin(t * w) / s;
  return mul(add(mul(ua, ka), mul(ub, kb)), lerp(la, lb, t));
}

// Orientación: giro del cuerpo · inclinación lateral · inclinación frontal · torsión.
function basis(face, side, lean, turn) {
  const rx = (v, a) => [v[0], v[1] * Math.cos(a) - v[2] * Math.sin(a), v[1] * Math.sin(a) + v[2] * Math.cos(a)];
  const ry = (v, a) => [v[0] * Math.cos(a) + v[2] * Math.sin(a), v[1], -v[0] * Math.sin(a) + v[2] * Math.cos(a)];
  const rz = (v, a) => [v[0] * Math.cos(a) - v[1] * Math.sin(a), v[0] * Math.sin(a) + v[1] * Math.cos(a), v[2]];
  const f = (v) => ry(rz(rx(ry(v, turn * D), lean * D), side * D), face * D);
  return [f([1, 0, 0]), f([0, 1, 0]), f([0, 0, 1])];
}
const apply = (m, v) => add(add(mul(m[0], v[0]), mul(m[1], v[1])), mul(m[2], v[2]));

function ik(a, target, l1, l2, pole) {
  const v = sub(target, a), raw = len(v), max = l1 + l2 - 0.002;
  const d = clamp(raw, 0.06, max), u = norm(v), end = add(a, mul(u, d));
  const x = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
  let p = sub(pole, mul(u, dot(pole, u)));
  if (len(p) < 1e-3) p = sub([0, 0, 1], mul(u, u[2]));
  return { mid: add(add(a, mul(u, x)), mul(norm(p), h)), end, over: raw - max };
}

const DEF = {
  p: [0, 0.915, 0], face: 0, lean: 0, side: 0, turn: 0, tilt: null, look: null, gz: 0,
  fl: [0.17, 0.08, 0], fr: [-0.17, 0.08, 0], dl: [0.25, 0, 1], dr: [-0.25, 0, 1],
  kl: [0.3, 0.1, 1], kr: [-0.3, 0.1, 1],
  hl: { s: [0.1, -0.58, 0.04] }, hr: { s: [-0.1, -0.58, 0.04] },
  el: [0.35, -0.5, -0.8], er: [-0.35, -0.5, -0.8],
  hold: 'r', kd: [0, -1, 0], ka: [1, 0, 0.3], t: 1000, d: null, flow: false,
};
const NUM = ['face', 'lean', 'side', 'turn', 'tilt', 'look', 'gz'];
const VEC = ['p', 'fl', 'fr', 'dl', 'dr', 'kl', 'kr', 'el', 'er'];

function trunk(q) {
  const pel = basis(q.face, q.side * 0.5, q.tilt, 0), ch = basis(q.face, q.side, q.lean, q.turn);
  const waist = add(q.p, mul(pel[1], BODY.spineLow)), sh = add(waist, mul(ch[1], BODY.spineHigh));
  return {
    pel, ch, waist, sh, pelvis: q.p,
    sl: add(sh, mul(ch[0], BODY.shoulder)), sr: add(sh, mul(ch[0], -BODY.shoulder)),
    hipL: add(q.p, mul(pel[0], BODY.hip)), hipR: add(q.p, mul(pel[0], -BODY.hip)),
  };
}

function solve(q, handL, handR) {
  const j = trunk(q);
  const hb = basis(q.face, q.side * 0.6, q.look, q.turn * 0.6);
  j.hb = hb;
  j.neck = add(j.sh, mul(j.ch[1], 0.05));
  j.head = add(add(j.sh, mul(j.ch[1], 0.09)), mul(hb[1], BODY.head - 0.09));
  const ll = ik(j.hipL, q.fl, BODY.thigh, BODY.shin, q.kl), lr = ik(j.hipR, q.fr, BODY.thigh, BODY.shin, q.kr);
  const al = ik(j.sl, handL, BODY.upper, BODY.fore, q.el), ar = ik(j.sr, handR, BODY.upper, BODY.fore, q.er);
  Object.assign(j, {
    kneeL: ll.mid, ankL: ll.end, kneeR: lr.mid, ankR: lr.end, elbL: al.mid, hanL: al.end, elbR: ar.mid, hanR: ar.end,
    toeL: add(ll.end, mul(norm(q.dl), 0.15)), toeR: add(lr.end, mul(norm(q.dr), 0.15)),
    dl: norm(q.dl), dr: norm(q.dr), over: { legL: ll.over, legR: lr.over, armL: al.over, armR: ar.over }, gz: q.gz,
  });
  return j;
}

// Dirección asa → base de la pesa según el cuadro: 'arm' = prolonga el antebrazo, {c} = relativa al pecho, [x,y,z] = fija.
const forearm = (j, h) => norm(h === 'l' ? sub(j.hanL, j.elbL) : h === 'b' ? sub(mix(j.hanL, j.hanR, 0.5), mix(j.elbL, j.elbR, 0.5)) : sub(j.hanR, j.elbR));
const bellDir = (f, j) => norm(f.kd === 'arm' ? forearm(j, f.hold) : f.kd.c ? apply(j.ch, f.kd.c) : f.kd);
const gripAt = (j, h) => (h === 'l' ? j.hanL : h === 'r' ? j.hanR : mix(j.hanL, j.hanR, 0.5));
const SWITCH = 260; // ms que tarda el asa en acomodarse en la mano que la recibe

// Convierte los cuadros clave de poses.js en una línea de tiempo lista para muestrear.
export function compile(anim) {
  let frames = anim.frames.map((f) => ({ ...DEF, ...f }));
  if (anim.pingpong) frames = frames.concat(frames.slice(1, -1).reverse().map((f, i, l) => ({ ...f, t: (l[i + 1] || { t: 0 }).t || frames[0].t })));
  for (const f of frames) {
    if (f.tilt === null) f.tilt = f.lean;
    if (f.look === null) f.look = f.lean > 0 ? f.lean * 0.55 : f.lean;
    if (f.d === null) f.d = f.flow ? 0 : 220; // pausa breve para que se lea la posición
    const k = trunk(f);
    const resolve = (h, sh) => (h.w ? h.w : h.c ? add(k.sh, apply(k.ch, h.c)) : add(sh, h.s));
    f.wl = resolve(f.hl, k.sl); f.wr = resolve(f.hr, k.sr);
    f.ol = sub(f.wl, k.sl); f.or = sub(f.wr, k.sr);
    f.key = solve(f, f.wl, f.wr);
  }
  frames.forEach((f, i) => { // cambio de mano: la pesa no salta, la mano nueva la toma donde está
    const prev = frames[(i || frames.length) - 1].hold;
    f.shift = prev === f.hold || f.hold === 'none' ? null : sub(gripAt(f.key, prev), gripAt(f.key, f.hold));
    if (f.shift) f.from = bellDir({ ...f, hold: prev }, f.key);
  });
  const total = frames.reduce((s, f) => s + f.t + f.d, 0);
  const c = { frames, total, yaw: anim.yaw ?? 60, bells: anim.bells || null, loopGz: anim.loopGz || 0 };
  c.path = Array.from({ length: 120 }, (_, i) => sample(c, (i / 120) * total));
  return c;
}

export function sample(c, ms) {
  let t = ((ms % c.total) + c.total) % c.total, i = 0;
  while (t >= c.frames[i].t + c.frames[i].d && i < c.frames.length - 1) { t -= c.frames[i].t + c.frames[i].d; i++; }
  const a = c.frames[i], b = c.frames[(i + 1) % c.frames.length];
  // Hermite: arranca y frena suave en los extremos, y pasa de largo por los cuadros "flow"
  const x = clamp((t - a.d) / a.t, 0, 1), s0 = a.flow ? 1 : 0, s1 = b.flow ? 1 : 0;
  const u = x * (1 - x) * (1 - x) * s0 + smooth(x) - x * x * (1 - x) * s1;
  const q = {};
  for (const k of NUM) q[k] = lerp(a[k], b[k], u);
  for (const k of VEC) q[k] = mix(a[k], b[k], u);
  const bgz = i + 1 === c.frames.length ? b.gz + c.loopGz : b.gz;
  q.gz = lerp(a.gz, bgz, u);
  for (const f of ['fl', 'fr']) { // el pie que da un paso se despega del piso
    const step = Math.hypot(b[f][0] - a[f][0], b[f][2] - a[f][2] + bgz - a.gz);
    if (step > 0.12 && a[f][1] < 0.2 && b[f][1] < 0.2) q[f][1] += Math.sin(u * Math.PI) * 0.07;
  }
  const k = trunk(q);
  const hand = (key, w, o, sh) => (a[key].w && b[key].w ? mix(a[w], b[w], u) : add(sh, slerp(a[o], b[o], u)));
  const j = solve(q, hand('hl', 'wl', 'ol', k.sl), hand('hr', 'wr', 'or', k.sr));
  j.phase = i;
  const settled = a.shift ? smooth(clamp(t / Math.min(SWITCH, a.t + a.d), 0, 1)) : 1;
  let dir = norm(slerp(bellDir(a, j), bellDir({ ...b, hold: a.hold === b.hold ? b.hold : a.hold }, j), u));
  if (settled < 1) dir = norm(slerp(a.from, dir, settled));
  const axA = apply(j.ch, a.ka); let axB = apply(j.ch, b.ka); if (dot(axA, axB) < 0) axB = mul(axB, -1);
  let axis = slerp(norm(axA), norm(axB), u); axis = norm(sub(axis, mul(dir, dot(axis, dir))));
  const settle = a.shift ? mul(a.shift, 1 - settled) : [0, 0, 0];
  j.bells = (c.bells || [a.hold]).filter((h) => h !== 'none').map((h, n) => {
    const m = (v) => (n ? [-v[0], v[1], v[2]] : v), grip = add(gripAt(j, h), settle);
    return { hold: h, grip, dir: m(dir), axis: m(axis), body: add(grip, mul(m(dir), 0.165)) };
  });
  return j;
}

// ---------- Dibujo ----------

const PITCH = 9 * D;
function projector(yaw) {
  const c = Math.cos(yaw * D), s = Math.sin(yaw * D), cp = Math.cos(PITCH), sp = Math.sin(PITCH);
  return (v) => {
    const x = v[0] * c + v[2] * s, d = -v[0] * s + v[2] * c;
    return [x, -v[1] * cp + d * sp, d * cp + v[1] * sp];
  };
}

const EXT = [['head', 0.15], ['hanL', 0.06], ['hanR', 0.06], ['toeL', 0.05], ['toeR', 0.05], ['ankL', 0.07], ['ankR', 0.07], ['pelvis', 0.15], ['elbL', 0.06], ['elbR', 0.06], ['kneeL', 0.08], ['kneeR', 0.08]];
export function bounds(c, yaw) {
  const P = projector(yaw), b = [9, 9, -9, -9];
  const grow = (v, r) => { const q = P(v); b[0] = Math.min(b[0], q[0] - r); b[1] = Math.min(b[1], q[1] - r); b[2] = Math.max(b[2], q[0] + r); b[3] = Math.max(b[3], q[1] + r); };
  for (let i = 0; i < c.path.length; i += 4) {
    for (const [k, r] of EXT) grow(c.path[i][k], r);
    for (const k of c.path[i].bells) grow(k.body, 0.12);
  }
  return b;
}

function hull(pts) {
  pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), h = [];
  for (const dir of [pts, [...pts].reverse()]) {
    const s = h.length;
    for (const p of dir) { while (h.length >= s + 2 && cr(h[h.length - 2], h[h.length - 1], p) <= 0) h.pop(); h.push(p); }
    h.pop();
  }
  return h;
}
const ring = (n) => Array.from({ length: n }, (_, i) => [Math.cos((i * 2 * Math.PI) / n), Math.sin((i * 2 * Math.PI) / n)]);
const FINE = ring(32), COARSE = ring(14);
let RING = FINE; // en tarjetas chicas alcanza con menos detalle
function blob(circles) { // envolvente convexa de varios círculos
  const h = hull(circles.flatMap(([c, r]) => RING.map((k) => [c[0] + k[0] * r, c[1] + k[1] * r])));
  const p = new Path2D(); h.forEach((q, i) => (i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1]))); p.closePath(); return p;
}

// Orden de capas: donde dos partes se superponen en pantalla, va adelante la que está más cerca en ese punto.
function arrange(items) {
  const n = items.length, behind = items.map(() => new Set());
  for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) {
    let best = 0;
    for (const p of items[a].pts) for (const q of items[b].pts) {
      const r = p[3] + q[3], dx = p[0] - q[0], dy = p[1] - q[1];
      if (dx * dx + dy * dy < r * r && Math.abs(p[2] - q[2]) > Math.abs(best)) best = p[2] - q[2];
    }
    // la remera cae sobre el muslo, salvo que la pierna esté claramente adelante
    const hem = items[a].id === 'torso' && items[b].id.startsWith('leg') ? 1 : items[b].id === 'torso' && items[a].id.startsWith('leg') ? -1 : 0;
    if (hem && Math.abs(best) < 0.075) best = hem;
    if (best > 0.012) behind[a].add(b); else if (best < -0.012) behind[b].add(a);
  }
  const left = new Set(items.keys()), out = [];
  while (left.size) {
    let pick = -1, free = false;
    for (const i of left) {
      const ok = ![...behind[i]].some((k) => left.has(k));
      if (pick < 0 || (ok && !free) || (ok === free && items[i].z < items[pick].z)) { pick = i; free = ok; }
    }
    left.delete(pick); out.push(items[pick]);
  }
  return out;
}

const parse = (h) => { h = h.trim().replace('#', ''); return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)); };
const blend = (a, b, t) => { const x = parse(a), y = parse(b); return '#' + x.map((v, i) => Math.round(lerp(v, y[i], t)).toString(16).padStart(2, '0')).join(''); };

// heat: { chest: 0..1, shoulders, back, arms, core, glutes, legs }
export function draw(ctx, j, view, theme, heat = {}, trail = null) {
  const { yaw, scale, ox, oy } = view, P = projector(yaw), k = (z) => heat[z] || 0;
  RING = scale > 150 ? FINE : COARSE;
  ctx.save(); ctx.translate(ox, oy); ctx.scale(scale, scale);
  ctx.lineJoin = ctx.lineCap = 'round';
  const LW = Math.max(1 / scale, Math.min(0.011, 1.7 / scale));

  // Piso
  const base = [j.ankL, j.ankR, j.pelvis, j.head, j.hanL, j.hanR].map((v) => P([v[0], 0, v[2]]));
  const low = base.filter((_, i) => [j.ankL, j.ankR, j.pelvis, j.head, j.hanL, j.hanR][i][1] < 0.75);
  const x0 = Math.min(...low.map((v) => v[0])) - 0.16, x1 = Math.max(...low.map((v) => v[0])) + 0.16;
  const y0 = Math.min(...low.map((v) => v[1])), y1 = Math.max(...low.map((v) => v[1]));
  ctx.fillStyle = theme.shadow; ctx.beginPath();
  ctx.ellipse((x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0) / 2, (y1 - y0) / 2 + 0.05, 0, 0, 7); ctx.fill();
  if (view.ticks) {
    ctx.strokeStyle = theme.line; ctx.globalAlpha = 0.35; ctx.lineWidth = LW;
    for (let i = -3; i <= 3; i++) {
      const z = i * 0.4 - (j.gz % 0.4), a = P([-0.34, 0, z]), b = P([-0.46, 0, z]);
      ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  // Estela de la kettlebell
  if (trail) for (const pts of trail) for (let i = 1; i < pts.length; i++) {
    const a = P(pts[i - 1]), b = P(pts[i]), f = 1 - i / pts.length;
    ctx.globalAlpha = f * 0.5; ctx.strokeStyle = theme.trail; ctx.lineWidth = 0.02 + 0.1 * f; ctx.lineCap = 'butt';
    ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
  }
  ctx.globalAlpha = 1; ctx.lineCap = 'round';

  const held = (h) => j.bells.find((b) => len(sub(h, b.grip)) < 0.1);
  const fist = (h, wrist) => { // mano abierta o puño cerrado a lo largo del asa
    const b = held(h), w = P(wrist);
    if (!b) return blob([[P(h), 0.042], [w, 0.033]]);
    return blob([[P(add(h, mul(b.axis, 0.026))), 0.036], [P(add(h, mul(b.axis, -0.026))), 0.036], [w, 0.033]]);
  };
  const items = [], put = (z, fn, id, ...caps) => items.push({ z, fn, id, pts: caps.flatMap(([a, b, r]) => { const p = P(a), q = P(b); return [0, 0.33, 0.67, 1].map((t) => [...mix(p, q, t), r]); }) });
  const paint = (paths) => { // contorno de todo el grupo y después relleno: sin costuras en las articulaciones
    ctx.strokeStyle = theme.line; ctx.lineWidth = LW * 2;
    for (const [p] of paths) ctx.stroke(p);
    for (const [p, c] of paths) { ctx.fillStyle = c; ctx.fill(p); }
  };
  const hot = (c, z) => blend(c, theme.accent, k(z) * 0.92);
  const shade = (c, z) => blend(c, theme.far, clamp(-z * 1.1, 0, 0.32));

  // Enciende la zona trabajada sobre la ropa, solo del lado visible
  const at = (o, m, v) => add(o, apply(m, v)), facing = (n) => clamp((P(n)[2] - P([0, 0, 0])[2] + 0.55) / 0.8, 0, 1);
  const glow = (path, list) => {
    ctx.save(); ctx.clip(path);
    for (const [pos, n, r, amt] of list) {
      const al = amt * facing(n); if (al < 0.03) continue;
      const c = P(pos), g = ctx.createRadialGradient(c[0], c[1], 0, c[0], c[1], r);
      g.addColorStop(0, theme.accent); g.addColorStop(0.62, theme.accent); g.addColorStop(1, theme.accent + '00');
      ctx.globalAlpha = al; ctx.fillStyle = g; ctx.fillRect(c[0] - r, c[1] - r, 2 * r, 2 * r);
    }
    ctx.restore();
  };

  for (const S of ['L', 'R']) {
    const hip = j['hip' + S], kn = j['knee' + S], an = j['ank' + S], toe = j['toe' + S], d = S === 'L' ? j.dl : j.dr;
    const h = P(hip), n = P(kn), a = P(an), hem = mix(hip, kn, 0.62), z = (h[2] + 2 * n[2] + a[2]) / 4;
    const down = norm(sub(an, kn)), sole = sub([0, -1, 0], mul(d, -d[1]));
    const up = len(sole) > 0.3 ? norm(sole) : down;
    const heel = add(add(an, mul(d, -0.045)), mul(up, 0.035)), ball = add(add(an, mul(d, 0.13)), mul(up, 0.045));
    const shorts = blob([[h, 0.102], [P(hem), 0.09]]);
    put(z, () => { paint([
      [blob([[n, 0.064], [P(mix(kn, an, 0.32)), 0.062], [a, 0.04]]), shade(theme.skin, z)],
      [blob([[P(heel), 0.043], [P(ball), 0.034], [P(add(an, mul(d, 0.03))), 0.046]]), shade(theme.shoe, z)],
      [blob([[P(mix(hip, kn, 0.4)), 0.084], [n, 0.064]]), shade(hot(theme.skin, 'legs'), z)],
      [shorts, shade(hot(theme.shorts, 'legs'), z)],
    ]); glow(shorts, [[at(hip, j.pel, [0, -0.01, -0.08]), mul(j.pel[2], -1), 0.14, k('glutes')]]); }, 'leg' + S, [mix(hip, kn, 0.3), kn, 0.08], [kn, an, 0.055]);
    const s = P(j[S === 'L' ? 'sl' : 'sr']), e = P(j['elb' + S]), w = P(j['han' + S]), sh = j[S === 'L' ? 'sl' : 'sr'], el = j['elb' + S];
    const wr = mix(el, j['han' + S], 0.84), za = (s[2] + 1.6 * e[2] + 2 * w[2]) / 4.6 + 0.02;
    put(za, () => paint([
      [fist(j['han' + S], wr), shade(theme.skin, za)],
      [blob([[e, 0.044], [P(mix(el, wr, 0.3)), 0.046], [P(wr), 0.032]]), shade(blend(theme.skin, theme.accent, k('arms') * 0.45), za)],
      [blob([[P(mix(sh, el, 0.4)), 0.054], [e, 0.044]]), shade(hot(theme.skin, 'arms'), za)],
      [blob([[s, 0.07], [P(mix(sh, el, 0.52)), 0.062]]), shade(blend(hot(theme.tee, 'arms'), theme.accent, k('shoulders')), za)],
    ]), 'arm' + S, [sh, el, 0.055], [el, j['han' + S], 0.042]);
  }

  // Torso
  const zc = P(mix(j.sh, j.waist, 0.4))[2], zp = P(j.pelvis)[2];
  put(zp - 0.03, () => {
    const p = blob([[P(j.hipL), 0.106], [P(j.hipR), 0.106], [P(at(j.pelvis, j.pel, [0, 0.1, 0])), 0.118], [P(at(j.pelvis, j.pel, [0, 0.01, -0.035])), 0.115]]);
    paint([[p, theme.shorts]]);
    glow(p, [-1, 1].map((s) => [at(j.pelvis, j.pel, [s * 0.07, -0.02, -0.1]), mul(j.pel[2], -1), 0.13, k('glutes')]));
  }, 'pelvis', [j.hipL, j.hipR, 0.1]);
  put(zc, () => {
    const neck = blob([[P(j.neck), 0.055], [P(mix(j.neck, j.head, 0.6)), 0.05]]);
    paint([[neck, blend(theme.skin, theme.far, 0.12)]]);
    const c = (v) => P(at(j.sh, j.ch, v));
    const belly = blob([[P(j.waist), 0.118], [P(at(j.pelvis, j.pel, [0.055, 0.035, 0])), 0.078], [P(at(j.pelvis, j.pel, [-0.055, 0.035, 0])), 0.078], [P(at(j.pelvis, j.pel, [0, 0.05, 0.045])), 0.078], [P(at(j.pelvis, j.pel, [0, 0.05, -0.045])), 0.078], [c([0, -0.16, 0.01]), 0.125]]);
    const chest = blob([[c([0.135, -0.02, 0]), 0.072], [c([-0.135, -0.02, 0]), 0.072], [c([0.06, -0.12, 0.02]), 0.115], [c([-0.06, -0.12, 0.02]), 0.115], [P(j.waist), 0.12], [c([0, 0.005, 0]), 0.075]]);
    paint([[belly, theme.tee], [chest, theme.tee]]);
    const both = new Path2D(); both.addPath(belly); both.addPath(chest);
    glow(both, [
      ...[-1, 1].map((s) => [at(j.sh, j.ch, [s * 0.08, -0.09, 0.11]), j.ch[2], 0.115, k('chest')]),
      [at(j.sh, j.ch, [0, -0.09, -0.1]), mul(j.ch[2], -1), 0.2, k('back')], [at(j.waist, j.ch, [0, 0.05, -0.1]), mul(j.ch[2], -1), 0.14, k('back')],
      [at(j.waist, j.ch, [0, 0.04, 0.1]), j.ch[2], 0.12, k('core')], [at(j.waist, j.pel, [0, -0.07, 0.1]), j.pel[2], 0.12, k('core')],
    ]);
  }, 'torso', [j.pelvis, j.sh, 0.12], [mix(j.sl, j.sh, 0.3), mix(j.sr, j.sh, 0.3), 0.08]);

  // Cabeza
  const H = (v) => P(at(j.head, j.hb, v)), front = P(j.hb[2])[2] - P([0, 0, 0])[2];
  put(P(j.head)[2] + 0.03, () => {
    const face = blob([[H([0, 0.02, 0.012]), 0.092], [H([0, -0.065, 0.042]), 0.056]]);
    const hair = blob([[H([0, 0.052, -0.014]), 0.09], [H([0, 0.01, -0.038]), 0.082]]);
    const ears = [-1, 1].filter((s) => P(mul(j.hb[0], s))[2] - P([0, 0, 0])[2] > -0.35).map((s) => [blob([[H([s * 0.09, -0.012, -0.004]), 0.02]]), theme.skin]);
    const nose = [blob([[H([0, -0.01, 0.098]), 0.016], [H([0, -0.03, 0.106]), 0.017]]), theme.skin];
    if (front > -0.25) {
      paint([[hair, theme.hair], nose, [face, theme.skin]]);
      ctx.save(); ctx.clip(face); ctx.fillStyle = theme.hair;
      const fringe = blob([[H([0, 0.105, 0.02]), 0.06], [H([0.05, 0.085, -0.02]), 0.055], [H([-0.05, 0.085, -0.02]), 0.055]]);
      ctx.fill(fringe); ctx.clip(fringe); ctx.strokeStyle = theme.hair; ctx.lineWidth = LW * 3; ctx.stroke(face); ctx.restore();
      paint(ears);
    } else paint([[face, theme.skin], ...ears, [hair, theme.hair]]);
  }, 'head', [j.head, add(j.head, mul(j.hb[1], -0.05)), 0.09]);

  for (const b of j.bells) {
    const pt = (a, d, n = 0) => P(add(add(add(b.grip, mul(b.axis, a)), mul(b.dir, d)), mul(side, n)));
    const side = cross(b.axis, b.dir), D3 = (v) => P(v)[2] - P([0, 0, 0])[2];
    put(P(b.body)[2], () => {
      const horns = new Path2D();
      [[0.074, 0.125], [0.07, 0.04], [0.052, 0.006], [0.03, -0.003], [-0.03, -0.003], [-0.052, 0.006], [-0.07, 0.04], [-0.074, 0.125]]
        .forEach(([x, d], i) => { const v = pt(x, d); i ? horns.lineTo(v[0], v[1]) : horns.moveTo(v[0], v[1]); });
      const c = P(b.body), handle = () => {
        ctx.strokeStyle = theme.line; ctx.lineWidth = 0.034 + LW * 2; ctx.stroke(horns);
        ctx.strokeStyle = theme.steel; ctx.lineWidth = 0.034; ctx.stroke(horns);
      };
      const disc = (d, n, r, u, v) => { const p = new Path2D(); RING.forEach((k, i) => { const q = P(add(add(b.body, add(mul(b.dir, d), mul(side, n))), add(mul(u, k[0] * r), mul(v, k[1] * r)))); i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1]); }); p.closePath(); return p; };
      const ball = () => {
        const foot = RING.map((k) => [P(add(add(b.body, mul(b.dir, 0.098)), add(mul(b.axis, k[0] * 0.066), mul(side, k[1] * 0.066)))), 0.001]);
        const pts = hull([...RING.map((k) => [c[0] + k[0] * 0.1, c[1] + k[1] * 0.1]), ...foot.map(([q]) => [q[0], q[1]])]), body = new Path2D();
        pts.forEach((q, i) => (i ? body.lineTo(q[0], q[1]) : body.moveTo(q[0], q[1]))); body.closePath();
        ctx.strokeStyle = theme.bellEdge; ctx.lineWidth = LW * 2; ctx.stroke(body); ctx.fillStyle = theme.bell; ctx.fill(body);
        if (D3(b.dir) > 0.12) { ctx.fillStyle = theme.base; ctx.fill(disc(0.098, 0, 0.064, b.axis, side)); } // base plana
        const f = D3(side); // placa en las dos caras: muestra hacia dónde mira la pesa
        if (Math.abs(f) > 0.12) { ctx.fillStyle = theme.steel; ctx.fill(disc(0, Math.sign(f) * 0.088, 0.045, b.axis, b.dir)); }
      };
      if (D3(b.dir) > 0) { handle(); ball(); } else { ball(); handle(); }
      for (const S of ['L', 'R']) { // dedos cerrados sobre el asa
        const h = j['han' + S]; if (len(sub(h, b.grip)) > 0.1) continue;
        paint([[blob([[P(add(h, mul(b.axis, 0.024))), 0.034], [P(add(h, mul(b.axis, -0.024))), 0.034]]), theme.skin]]);
      }
    }, 'bell', [b.body, b.body, 0.1], [b.grip, b.body, 0.05]);
  }
  arrange(items).forEach((i) => i.fn());
  ctx.restore();
}
