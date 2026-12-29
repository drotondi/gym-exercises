// Cuadros clave de cada ejercicio. Ver "Cómo agregar un ejercicio" en README.md.
//   p: pelvis · lean: inclinación del torso (90 = boca abajo, -90 = boca arriba) · fl/fr: tobillos izq/der
//   hl/hr: manos — {w} en el mundo, {c} relativo al pecho, {s} relativo al hombro
//   kd: dirección del asa a la base de la pesa ('arm' = prolonga el antebrazo) · ka: eje del asa
//   hold: mano que la sostiene (r, l, b = ambas)
//   t: ms hasta el cuadro siguiente · d: pausa en el cuadro · flow: pasar de largo sin frenar
// Regla: la pesa no cambia de orientación respecto de la mano salvo que la técnica lo pida.

const FLOOR = 0.285; // altura del asa con la pesa apoyada
const DOWN = [0, -1, 0], UP = [0, 1, 0];
const flow = { flow: true };

// Refleja un cuadro: lo que hace la derecha pasa a hacerlo la izquierda
const flip = (v) => (Array.isArray(v) ? [-v[0], v[1], v[2]] : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, flip(x)])) : v);
const PAIR = { fl: 'fr', fr: 'fl', dl: 'dr', dr: 'dl', kl: 'kr', kr: 'kl', el: 'er', er: 'el', hl: 'hr', hr: 'hl' };
const mirror = (f) => Object.fromEntries(Object.entries(f).map(([k, v]) => [PAIR[k] || k,
  k === 'hold' ? { r: 'l', l: 'r' }[v] || v : ['side', 'turn', 'face'].includes(k) ? -v : flip(v)]));

// ---------- Brazos (la derecha es el brazo de trabajo) ----------
// En rack, a mitad del press y arriba, la pesa queda siempre del lado externo del antebrazo.
const rack = { hr: { c: [-0.13, -0.08, 0.17] }, er: [-0.3, -1, 0.1], kd: { c: [-0.7, -0.6, 0.39] }, ka: [0.5, 0, 0.8], hold: 'r' };
const mid = { hr: { s: [-0.06, 0.25, 0.12] }, er: [-0.8, -0.8, 0.3], kd: [-0.79, -0.6, 0.05], ka: [0.1, 0, 1], hold: 'r', ...flow };
const over = { hr: { s: [0, 0.6, 0] }, er: [-1, 0, 0.2], kd: [-0.66, -0.6, -0.45], ka: [-0.5, 0, 0.8], hold: 'r' };
const pull = { hr: { c: [-0.1, -0.34, 0.24] }, er: [-1, 0.1, -0.6], kd: [-0.2, -1, 0.25], ka: [1, 0, 0.3], hold: 'r', ...flow }; // clean: sube pegada al cuerpo
const floor = (x = -0.03, z = 0.1) => ({ hr: { w: [x, FLOOR, z] }, kd: DOWN, hold: 'r' });
const rackUp = { hr: { c: [-0.2, 0, 0.21] }, er: [-0.25, -1, 0.1], kd: UP, hold: 'r' };
const goblet = { hl: { c: [0.055, -0.17, 0.25] }, hr: { c: [-0.055, -0.17, 0.25] }, el: [0.6, -1, 0], er: [-0.6, -1, 0], hold: 'b', ka: [1, 0, 0] };
const gobUp = { ...goblet, kd: { c: UP } }, gobDn = { ...goblet, hl: { c: [0.055, -0.1, 0.26] }, hr: { c: [-0.055, -0.1, 0.26] }, kd: DOWN };
const highBoth = { hl: { s: [-0.13, 0.57, 0.03] }, hr: { s: [0.13, 0.57, 0.03] }, el: [1, 0, 0.3], er: [-1, 0, 0.3], hold: 'b', ka: [1, 0, 0] };
const free = { hl: { s: [0.4, -0.38, 0.1] }, el: [0.2, -0.4, -1] };
const back = { hl: { s: [0.24, -0.05, -0.5] }, el: [0.4, 0.6, 0] };
const onKnee = { hl: { s: [0.02, -0.42, 0.3] }, el: [0.6, -0.4, -0.6] };
const rest = { hl: { s: [0.12, -0.575, 0.04] } };

// ---------- Cuerpo ----------
const wide = { fl: [0.27, 0.08, 0], fr: [-0.27, 0.08, 0], p: [0, 0.9, 0], dl: [0.45, 0, 1], dr: [-0.45, 0, 1], kl: [0.6, 0.1, 1], kr: [-0.6, 0.1, 1] };
const hinge = { ...wide, p: [0, 0.73, -0.27], lean: 62, look: 28 };
const pick = { ...wide, p: [0, 0.59, -0.26], lean: 56, look: 28 };
const rise = { ...wide, p: [0, 0.86, -0.07], lean: 14, look: 8 };
const squat = { ...wide, p: [0, 0.43, -0.2], lean: 28, tilt: 14, look: 4 };
const dip = { ...wide, p: [0, 0.79, -0.05], lean: 8 };
// Zancada: rodilla izquierda abajo, pie derecho adelante. z = posición de la pelvis
const lunge = (z = 0) => ({ p: [0, 0.5, z], fr: [-0.11, 0.08, z + 0.42], fl: [0.12, 0.13, z - 0.5], dl: [0.05, -0.85, 0.5], dr: [-0.1, 0, 1], kl: [0.05, -0.4, 1], kr: [-0.1, 0.4, 1] });
const lungeL = (z = 0) => mirror(lunge(z));
const narrow = (z = 0) => ({ p: [0, 0.92, z], fl: [0.11, 0.08, z], fr: [-0.11, 0.08, z], dl: [0.1, 0, 1], dr: [-0.1, 0, 1] });
const tallKneel = { p: [0, 0.5, 0], fl: [0.13, 0.07, -0.42], fr: [-0.13, 0.07, -0.42], dl: [0, -0.12, -1], dr: [0, -0.12, -1], kl: [0.1, 0, 1], kr: [-0.1, 0, 1] };
const lying = { p: [0, 0.115, 0], lean: -90, look: -80, fl: [0.11, 0.08, 0.84], fr: [-0.11, 0.08, 0.84], kl: UP, kr: UP, dl: [0.12, 1, 0.2], dr: [-0.12, 1, 0.2] };
const sitting = { ...lying, lean: -3, look: 0 };
const lyingBent = { p: [0, 0.115, 0], lean: -90, look: -80, fl: [0.15, 0.08, 0.44], fr: [-0.15, 0.08, 0.44], kl: [0.15, 1, 0], kr: [-0.15, 1, 0] };
const plank = { p: [0, 0.625, 0], lean: 55, look: 50, fl: [0.16, 0.14, -0.69], fr: [-0.16, 0.14, -0.69], dl: [0, -1, 0.25], dr: [0, -1, 0.25], kl: [0, -1, 0.3], kr: [0, -1, 0.3] };

// ---------- Balanceo: primero extiende la cadera, después sube la pesa ----------
const snapBody = { ...wide, p: [0, 0.89, -0.03], lean: 10, look: 5 };
const sw2 = (x) => ({ hl: { s: [-0.15, ...x] }, hr: { s: [0.15, ...x] }, kd: 'arm', hold: 'b', ka: [1, 0, 0] });
const sw1 = (x) => ({ hr: { s: [0.12, ...x] }, kd: 'arm', hold: 'r', ka: [1, 0, 0] });
const low2 = { ...hinge, hl: { w: [0.035, 0.61, -0.27] }, hr: { w: [-0.035, 0.61, -0.27] }, kd: 'arm', hold: 'b', ka: [1, 0, 0], t: 380, d: 30 };
const low1 = { ...hinge, hr: { w: [0, 0.61, -0.27] }, kd: 'arm', hold: 'r', ka: [1, 0, 0], ...back, t: 380, d: 30 };
const snap2 = { ...snapBody, ...sw2([-0.47, 0.33]), ...flow, t: 400 }, snap1 = { ...snapBody, ...sw1([-0.47, 0.34]), hl: { s: [0.22, -0.5, -0.12] }, ...flow, t: 400 };
const top2 = { ...wide, ...sw2([-0.02, 0.57]), t: 420, d: 60 }, top1 = { ...wide, ...sw1([-0.02, 0.58]), hl: { s: [0.24, -0.48, 0.02] }, t: 420, d: 60 };

// ---------- Secuencias que se repiten ----------
const press = (a, b, t = 620, m = a) => [{ ...a, ...rack, t, d: 350 }, { ...m, ...mid, t }, { ...b, ...over, t, d: 450 }, { ...m, ...mid, t }];
const cleanUp = (extra = {}) => [{ ...pick, ...floor(), ...back, t: 420, d: 250 }, { ...rise, ...pull, ...rest, t: 480 }, { ...wide, ...rack, ...free, ...extra }];
const cleanDown = { ...rise, ...pull, ...rest, t: 480 };

// Get up turco: del piso a estar de pie sin mover la mano ni el pie de apoyo
const hand = { w: [0.46, 0.06, -0.28] };
const bent = { fr: [-0.2, 0.08, 0.42], dr: [-0.15, 0, 1], kr: [-0.25, 1, 0], fl: [0.24, 0.08, 0.8] };
const getUp = [
  { ...lying, ...over, ...bent, hl: { w: [0.62, 0.05, -0.22] }, t: 1200, d: 400 },
  { ...lying, ...over, ...bent, lean: -22, side: -8, look: 0, hl: hand, t: 1000, d: 250 },
  { ...over, ...bent, p: [0, 0.37, 0.02], lean: -50, side: -20, tilt: -65, look: -20, dl: [0.2, 0.7, 0.7], kl: UP, hl: hand, t: 1100, d: 250 },
  { ...lunge(), ...over, side: -62, lean: -4, look: 0, p: [0, 0.49, -0.06], fl: [0.12, 0.15, -0.5], hl: hand, t: 1000, d: 250 },
  { ...lunge(), ...over, ...free, t: 1100, d: 250 },
  { ...narrow(0.42), ...over, ...rest, t: 1100, d: 500 },
].map((f) => ({ ...f, kd: [-0.62, -0.6, 0.5], ka: [0.6, 0, 0.8] })); // la pesa del lado que se ve

const N = 24, turnOf = (i) => (i / N) * 2 * Math.PI;
const slingshot = Array.from({ length: N }, (_, i) => { // cada mano hace medio círculo y espera a la otra adelante y atrás
  const a = turnOf(i), x = 0.31 * Math.sin(a), z = 0.255 * Math.cos(a), y = 0.89, right = i < N / 2;
  const R = right ? [-x, y, z] : [-Math.max(0.05, -x * 0.95), y, z], L = right ? [Math.max(0.05, x * 0.95), y, z] : [-x, y, z];
  return { hr: { w: R }, hl: { w: L }, er: [-1, 0, -0.5], el: [1, 0, -0.5], p: [x * 0.12, 0.915, -z * 0.1], hold: right ? 'r' : 'l', kd: [-x * 0.8, -1, z * 0.8], t: 105, ...flow };
});
const halo = Array.from({ length: N }, (_, i) => {
  const a = turnOf(i), x = -0.25 * Math.sin(a), z = 0.25 * Math.cos(a), y = 1.46 - 0.09 * Math.cos(a), b = (1 - Math.cos(a)) / 2;
  return { hr: { w: [x - 0.05, y, z] }, hl: { w: [x + 0.05, y, z] }, er: [-1, -0.8 + b * 1.7, 0.3], el: [1, -0.8 + b * 1.7, 0.3], hold: 'b', kd: UP, ka: [1, 0, 0], t: 130, ...flow };
});
const walk = Array.from({ length: 16 }, (_, i) => {
  const foot = (k) => { // 60 % del ciclo apoyado (el piso se mueve) y 40 % en el aire
    k = (k / 16) % 1;
    if (k <= 0.6) return [0.08 + Math.max(0, k - 0.45) * 0.35, 0.28 - (k / 0.6) * 0.55, k > 0.45 ? -(k - 0.45) * 3 : 0];
    const s = (k - 0.6) / 0.4; return [0.08 + 0.0525 * (1 - s) + 0.09 * Math.sin(s * Math.PI), -0.27 + 0.55 * s * s * (3 - 2 * s), -0.45 + 0.7 * s];
  };
  const [ly, lz, lt] = foot(i), [ry, rz, rt] = foot(i + 8), s = Math.cos((i / 16) * 2 * Math.PI);
  return { p: [0, 0.885 - 0.012 * Math.cos((i / 16) * 4 * Math.PI), 0], fl: [0.09, ly, lz], fr: [-0.09, ry, rz], dl: [0, lt, 1], dr: [0, rt, 1], kl: [0, 0, 1], kr: [0, 0, 1],
    hr: { s: [-0.12, -0.585, 0.02] }, hl: { s: [0.14, -0.55, -0.18 * s] }, turn: -4 * s, look: 0, ka: [0.15, 0, 1], gz: (i * 0.55) / 9.6, t: 78, ...flow };
});

const rowBody = { ...narrow(), p: [0, 0.78, -0.25], lean: 64, look: 42, hl: { s: [0.02, -0.3, -0.3] }, el: [1, 0.3, -0.3] };
const suitcase = { ...rowBody, p: [0, 0.655, -0.26], lean: 64 };
const oneLeg = { fl: [0.09, 0.08, 0], dl: [0.05, 0, 1] };
const tall1 = { ...oneLeg, p: [0.05, 0.915, 0], fr: [-0.11, 0.4, -0.3], dr: [0, -0.9, -0.3], kr: [0, 0, 1] };
const passL = [ // zancada táctica: la pesa pasa bajo el muslo derecho, de la mano derecha a la izquierda
  { ...narrow(0.42), hr: { s: [-0.1, -0.585, 0.04] }, ka: [0.3, 0, 1], ...rest, hold: 'r', t: 1050, d: 150 },
  { ...lunge(), lean: 30, look: 14, hr: { w: [-0.31, 0.37, 0.18] }, hl: { w: [0.12, 0.42, 0.2] }, ka: [1, 0, 0.3], hold: 'r', t: 480, d: 60 },
  { ...lunge(), lean: 32, look: 14, hr: { w: [-0.04, 0.35, 0.2] }, hl: { w: [0.05, 0.35, 0.2] }, ka: [1, 0, 0], hold: 'l', ...flow, t: 480 },
  { ...lunge(), lean: 24, look: 12, hr: { s: [-0.1, -0.52, 0.12] }, hl: { w: [0.36, 0.42, 0.14] }, ka: [1, 0, -0.3], hold: 'l', t: 1050, d: 60 },
];
const wsBody = { ...wide, p: [0, 0.5, -0.16], lean: 28, look: 5, fl: [0.4, 0.08, 0], fr: [-0.4, 0.08, 0] };
const sideBody = { p: [-0.4, 0.46, -0.17], lean: 34, look: 6, fl: [0.11, 0.08, 0], fr: [-0.5, 0.08, 0], dl: [0.3, 0, 1], dr: [-0.35, 0, 1], kr: [-0.35, 0.1, 1], kl: [0, 0.5, 1] };
const bridge = { ...lyingBent, p: [0, 0.34, -0.04], lean: -118, look: -85 };
const floorArm = { hl: { w: [0.66, 0.06, -0.36] }, el: [0, 1, -0.3] };
const chestPress = (b) => [{ ...b, ...floorArm, hr: { s: [-0.18, 0.25, 0.12] }, er: [-1, -0.9, 0.7], kd: [-0.77, -0.6, -0.2], ka: [0.2, 1, 0], t: 1100, d: 250 },
  { ...b, ...floorArm, hr: { s: [0, 0.6, 0.02] }, er: [-1, 0, 0.4], kd: [-0.77, -0.6, -0.2], ka: [0.2, 1, 0], t: 1300, d: 350 }];
const legsUp = { ...lying, dl: [0, 0.5, 0.9], dr: [0, 0.5, 0.9], kl: [0, 0, -1], kr: [0, 0, -1], ...highBoth, hl: { s: [-0.12, 0.58, 0] }, hr: { s: [0.12, 0.58, 0] }, kd: [0, 0.3, -1] };
const armSit = { ...over, kd: [-0.66, -0.6, -0.45] };
const punch = [ // snatch: la pesa rodea la mano por afuera y se apoya en el antebrazo
  { ...snapBody, ...sw1([-0.42, 0.34]), hl: { s: [0.22, -0.5, -0.05] }, ...flow, t: 230 },
  { ...wide, hr: { s: [-0.02, 0.05, 0.32] }, er: [-1, 0.2, -0.3], kd: [-0.15, -0.1, 1], ka: [1, 0, 0.1], hl: { s: [0.24, -0.48, 0] }, ...flow, t: 230 },
  { ...wide, hr: { s: [-0.03, 0.42, 0.17] }, er: [-1, -0.1, 0.2], kd: [-0.85, 0.05, 0.5], ka: [0.5, 0, 0.8], hl: { s: [0.26, -0.48, 0.03] }, ...flow, t: 260 },
];

export const POSES = {
  slingshot: { yaw: 25, frames: slingshot },
  halo: { yaw: 25, frames: halo },
  goodMorning: { yaw: 68, frames: [
    { hl: { c: [0.055, 0.05, -0.17] }, hr: { c: [-0.055, 0.05, -0.17] }, el: [0.8, 0.4, 1], er: [-0.8, 0.4, 1], hold: 'b', kd: { c: [0, -0.93, -0.36] }, ka: [1, 0, 0], t: 1500 },
    { p: [0, 0.86, -0.24], lean: 72, look: 45, hl: { c: [0.055, 0.05, -0.17] }, hr: { c: [-0.055, 0.05, -0.17] }, el: [0.8, -0.8, 0.6], er: [-0.8, -0.8, 0.6], hold: 'b', kd: { c: [0, -0.93, -0.36] }, ka: [1, 0, 0], t: 1300 }] },
  bottomsUpClean: { yaw: 12, frames: [
    { ...pick, ...floor(), ...back, t: 480, d: 250 }, { ...rise, ...pull, kd: [-0.1, -0.7, 0.7], ...rest, t: 420 },
    { ...wide, hr: { c: [-0.17, -0.12, 0.3] }, er: [-0.3, -1, 0], kd: [-0.1, 0.35, 1], ...free, ...flow, t: 380 }, { ...wide, ...rackUp, ...free, t: 480, d: 1300 },
    { ...wide, hr: { c: [-0.17, -0.12, 0.3] }, er: [-0.3, -1, 0], kd: [-0.1, 0.35, 1], ...free, ...flow, t: 420 }, { ...rise, ...pull, kd: [-0.1, -0.7, 0.7], ...rest, t: 520 }] },
  overheadWarmUp: { yaw: 62, frames: [
    { ...narrow(0.42), ...over, ...rest, t: 1200 }, { ...lunge(), ...over, ...onKnee, t: 1000 }, { ...tallKneel, ...over, ...rest, t: 1000 }, { ...lungeL(), ...over, ...onKnee, t: 1200 }] },

  singleArmDeadlift: { yaw: 50, frames: [{ ...pick, ...floor(-0.02), ...back, t: 1200 }, { ...wide, hr: { s: [0.12, -0.55, 0.2] }, ...rest, t: 1300 }] },
  swing: { yaw: 62, frames: [low2, snap2, top2, snap2] },
  oneHandSwing: { yaw: 62, frames: [low1, snap1, top1, snap1] },
  handToHandSwing: { yaw: 62, frames: [
    low1, snap1, { ...top2, hr: { s: [0.14, -0.02, 0.57] }, hl: { s: [-0.14, -0.02, 0.57] }, hold: 'l', d: 160 }, mirror(snap1),
    mirror(low1), mirror(snap1), { ...top2, hr: { s: [0.14, -0.02, 0.57] }, hl: { s: [-0.14, -0.02, 0.57] }, hold: 'r', d: 160 }, snap1] },
  sideStepSwing: { yaw: 22, frames: [1, -1].flatMap((d) => {
    const feet = { fl: [d > 0 ? 0.27 : -0.07, 0.08, 0], fr: [d > 0 ? 0.07 : -0.27, 0.08, 0] };
    return [{ ...low2, t: 480 }, { ...top2, ...feet, p: [d * 0.17, 0.915, 0], dl: [0.2, 0, 1], dr: [-0.2, 0, 1], t: 520 }];
  }).map((f, i) => (i % 2 ? { ...f, t: 760 } : { ...f, t: 760 })) },
  lateralSwing: { yaw: 12, frames: [
    { ...wide, p: [0.05, 0.76, -0.12], lean: 36, turn: 40, look: 15, hr: { w: [0.36, 0.66, 0.34] }, hl: { s: [0.2, 0.42, -0.3] }, el: [1, 0.4, -0.3], kd: 'arm', hold: 'r', t: 420, d: 40 },
    { ...wide, p: [0, 0.86, -0.05], lean: 14, turn: 8, hr: { s: [0, -0.48, 0.35] }, hl: { s: [0.4, -0.2, -0.1] }, kd: 'arm', hold: 'r', ...flow, t: 440 },
    { ...wide, p: [-0.03, 0.9, 0], turn: -18, hr: { s: [-0.5, 0.27, 0.2] }, hl: { s: [0.16, -0.55, 0.05] }, kd: 'arm', hold: 'r', t: 460, d: 80 },
    { ...wide, p: [0, 0.86, -0.05], lean: 14, turn: 8, hr: { s: [0, -0.48, 0.35] }, hl: { s: [0.4, -0.2, -0.1] }, kd: 'arm', hold: 'r', ...flow, t: 420 }] },
  singleLegDeadlift: { yaw: 70, frames: [
    { ...narrow(), hr: { s: [-0.1, -0.575, 0.1] }, ka: [0.4, 0, 1], ...rest, t: 1600 },
    { ...oneLeg, p: [0.05, 0.82, -0.08], lean: 78, look: 60, fr: [-0.1, 0.9, -0.88], dr: [0, -1, -0.15], kr: [0, -1, 0.2], hr: { s: [0, -0.6, 0] }, hl: { s: [0.06, -0.55, 0.1] }, ka: [1, 0, 0.3], t: 1600 }] },
  clean: { yaw: 28, frames: [...cleanUp({ t: 520, d: 900 }), cleanDown] },
  singleLegClean: { yaw: 62, frames: [
    { ...oneLeg, p: [0.05, 0.63, -0.2], lean: 66, look: 35, fr: [-0.1, 0.52, -0.86], dr: [0, -0.7, -0.6], kr: [0, -1, 0.5], ...floor(-0.12, 0.17), hl: { s: [0.4, -0.3, 0.1] }, t: 560, d: 250 },
    { ...oneLeg, p: [0.05, 0.86, -0.06], lean: 18, look: 10, fr: [-0.11, 0.44, -0.45], dr: [0, -0.8, -0.4], kr: [0, -0.3, 1], ...pull, hl: { s: [0.4, -0.34, 0.1] }, t: 520 },
    { ...tall1, ...rack, ...free, t: 560, d: 900 },
    { ...oneLeg, p: [0.05, 0.86, -0.06], lean: 18, look: 10, fr: [-0.11, 0.44, -0.45], dr: [0, -0.8, -0.4], kr: [0, -0.3, 1], ...pull, hl: { s: [0.4, -0.34, 0.1] }, t: 600 }] },
  snatch: { yaw: 52, frames: [{ ...low1, t: 330 }, ...punch, { ...wide, ...over, ...rest, t: 330, d: 700 }, { ...punch[2], t: 260 }, { ...punch[1], t: 260 }, { ...punch[0], t: 380 }] },

  gobletSquat: { yaw: 52, frames: [{ ...wide, ...gobUp, t: 1400 }, { ...squat, ...gobUp, t: 1200 }] },
  rackedSquat: { yaw: 32, frames: [{ ...wide, ...rack, ...free, t: 1400 }, { ...squat, ...rack, ...free, t: 1200 }] },
  overheadSquat: { yaw: 32, frames: [{ ...wide, ...over, ...free, t: 1500 }, { ...squat, lean: 20, ...over, ...free, t: 1300 }] },
  pistolSquat: { yaw: 62, frames: [
    { ...oneLeg, fr: [-0.11, 0.2, 0.3], dr: [0, 0.4, 1], p: [0.05, 0.91, 0], ...gobUp, t: 1700 },
    { ...oneLeg, p: [0.06, 0.38, -0.21], lean: 36, tilt: 10, look: 8, fr: [-0.11, 0.3, 0.6], dr: [0, 0.9, 0.5], kr: [0, 1, 0.2], ...gobUp, hl: { c: [0.055, -0.08, 0.38] }, hr: { c: [-0.055, -0.08, 0.38] }, t: 1500 }] },
  rackedReverseLunge: { yaw: 60, frames: [{ ...narrow(0.42), ...rack, ...rest, t: 1300 }, { ...lunge(), ...rack, ...rest, t: 1200 }] },
  lungeRotation: { yaw: 32, frames: [
    { ...narrow(0.42), ...gobDn, t: 1200 }, { ...lunge(), ...gobDn, t: 700, d: 150 }, { ...lunge(), ...gobDn, turn: -48, t: 750, d: 300 }, { ...lunge(), ...gobDn, t: 1100, d: 100 }] },
  tacticalLunge: { yaw: 48, frames: [...passL, ...passL.map(mirror)] },
  doubleLunge: { yaw: 60, frames: [
    { ...narrow(), ...rack, ...rest, t: 1000, d: 120 }, { ...lunge(0.42), fl: [0.12, 0.13, -0.08], ...rack, ...rest, t: 1000 },
    { ...narrow(), ...rack, ...rest, t: 1000, d: 120 }, { ...lungeL(-0.42), ...rack, ...rest, t: 1000 }] },
  overheadReverseLunge: { yaw: 58, frames: [{ ...narrow(0.42), ...over, ...rest, t: 1400 }, { ...lunge(), ...over, ...onKnee, t: 1300 }] },
  overheadWalkingLunge: { yaw: 58, ticks: true, loopGz: 1.84, frames: [
    { ...lunge(), ...over, ...onKnee, gz: 0, t: 1000 }, { ...narrow(), ...over, ...rest, gz: 0.42, t: 1000, d: 80 },
    { ...lungeL(), ...over, ...onKnee, gz: 0.92, t: 1000 }, { ...narrow(), ...over, ...rest, gz: 1.34, t: 1000, d: 80 }] },
  bobAndWeave: { yaw: 14, frames: [-1, 1].flatMap((d) => [
    { ...narrow(), p: [d * 0.3, 0.915, 0], fl: [d * 0.3 + 0.1, 0.08, 0], fr: [d * 0.3 - 0.1, 0.08, 0], ...gobDn, t: 900, d: 150 },
    { ...wsBody, ...gobDn, t: 900, d: 80 }]) },
  sideLunge: { yaw: 14, frames: [{ ...narrow(), ...gobDn, t: 1200 }, { ...sideBody, ...gobDn, t: 1200 }] },
  sideLungeClean: { yaw: 14, frames: [
    { ...narrow(), ...rack, ...free, t: 600, d: 500 }, { ...sideBody, p: [-0.2, 0.74, -0.1], lean: 26, look: 10, fr: [-0.4, 0.08, 0], ...pull, ...free, t: 600 },
    { ...sideBody, p: [-0.4, 0.47, -0.2], lean: 50, look: 15, kr: [-0.6, 0.1, 1], ...floor(-0.3, 0.18), ...free, t: 560, d: 250 },
    { ...sideBody, p: [-0.2, 0.74, -0.1], lean: 26, look: 10, fr: [-0.4, 0.08, 0], ...pull, ...free, t: 560 }] },

  row: { yaw: 58, frames: [
    { ...rowBody, hr: { s: [-0.1, -0.58, 0] }, ka: [0.4, 0, 1], t: 950 }, { ...rowBody, hr: { s: [-0.12, -0.2, -0.17] }, er: [-0.1, 1, -0.7], ka: [0.4, 0, 1], t: 1200, d: 350 }] },
  suitcaseRow: { yaw: 42, frames: [
    { ...suitcase, hr: { w: [-0.34, FLOOR + 0.03, 0.02] }, ka: [0, 1, 0.3], t: 950 }, { ...suitcase, hr: { s: [-0.16, -0.17, -0.22] }, er: [-0.2, 1, -0.7], ka: [0, 1, 0.3], t: 1200, d: 350 }] },
  renegadeRow: { yaw: 60, bells: ['r', 'l'], frames: [
    { ...plank, hl: { w: [0.19, FLOOR, 0.4] }, hr: { w: [-0.19, FLOOR, 0.4] }, ka: [0, 1, 0.5], t: 1000 }, { ...plank, hl: { w: [0.19, FLOOR, 0.4] }, hr: { s: [-0.06, -0.15, -0.22] }, er: [-0.1, 1, -0.6], ka: [0, 1, 0.5], t: 1100 },
    { ...plank, hl: { w: [0.19, FLOOR, 0.4] }, hr: { w: [-0.19, FLOOR, 0.4] }, ka: [0, 1, 0.5], t: 1000 }, { ...plank, hr: { w: [-0.19, FLOOR, 0.4] }, hl: { s: [0.06, -0.15, -0.22] }, el: [0.1, 1, -0.6], ka: [0, 1, 0.5], t: 1100 }] },
  highPull: { yaw: 54, frames: [low1, { ...snap1, t: 330 }, { ...wide, ...sw1([-0.08, 0.5]), hl: { s: [0.24, -0.48, 0.02] }, ...flow, t: 300 },
    { ...wide, hr: { s: [-0.02, 0.03, 0.27] }, er: [-1, 0.3, -0.6], kd: [0, 0, 1], ka: [1, 0, 0], hl: { s: [0.26, -0.48, 0.02] }, t: 330, d: 90 }, { ...wide, ...sw1([-0.08, 0.5]), hl: { s: [0.24, -0.48, 0.02] }, ...flow, t: 330 }, snap1] },

  overheadPress: { yaw: 28, frames: press({ ...wide, ...free }, { ...wide, ...free }) },
  pushPress: { yaw: 28, frames: [{ ...wide, ...rack, ...free, t: 420, d: 400 }, { ...dip, ...rack, ...free, t: 260, d: 40 }, { ...wide, ...mid, ...free, t: 340 }, { ...wide, ...over, ...free, t: 620, d: 500 }, { ...wide, ...mid, ...free, t: 620 }] },
  halfKneelingPress: { yaw: 38, frames: press({ ...lunge(), ...free }, { ...lunge(), ...free }) },
  tallKneelingPress: { yaw: 36, frames: press({ ...tallKneel, ...free }, { ...tallKneel, ...free }) },
  cleanPress: { yaw: 28, frames: [...cleanUp({ t: 600, d: 350 }), { ...wide, ...mid, ...free, t: 600 }, { ...wide, ...over, ...free, t: 600, d: 450 }, { ...wide, ...mid, ...free, t: 600 }, { ...wide, ...rack, ...free, t: 520, d: 250 }, cleanDown] },
  cleanPushPress: { yaw: 28, frames: [...cleanUp({ t: 400, d: 300 }), { ...dip, ...rack, ...free, t: 260, d: 40 }, { ...wide, ...mid, ...free, t: 340 }, { ...wide, ...over, ...free, t: 600, d: 450 }, { ...wide, ...mid, ...free, t: 600 }, { ...wide, ...rack, ...free, t: 520, d: 250 }, cleanDown] },
  cleanSquatPress: { yaw: 30, frames: [...cleanUp({ t: 900, d: 250 }), { ...squat, ...rack, ...free, t: 800, d: 150 }, { ...wide, ...rack, ...free, ...flow, t: 420 }, { ...wide, ...mid, ...free, t: 420 }, { ...wide, ...over, ...free, t: 600, d: 450 }, { ...wide, ...mid, ...free, t: 600 }, { ...wide, ...rack, ...free, t: 520, d: 250 }, cleanDown] },
  gobletThruster: { yaw: 32, frames: [
    { ...squat, ...gobUp, t: 700 }, { ...wide, ...gobUp, ...flow, t: 330 }, { ...wide, ...highBoth, hl: { s: [-0.13, 0.25, 0.24] }, hr: { s: [0.13, 0.25, 0.24] }, el: [1, -0.6, 0.2], er: [-1, -0.6, 0.2], kd: UP, ...flow, t: 380 },
    { ...wide, ...highBoth, kd: UP, t: 520, d: 350 }, { ...wide, ...highBoth, hl: { s: [-0.13, 0.25, 0.24] }, hr: { s: [0.13, 0.25, 0.24] }, el: [1, -0.6, 0.2], er: [-1, -0.6, 0.2], kd: UP, ...flow, t: 480 }, { ...wide, ...gobUp, t: 950, d: 150 }] },
  thruster: { yaw: 30, frames: [{ ...squat, ...rack, ...free, t: 750 }, { ...wide, ...rack, ...free, ...flow, t: 380 }, { ...wide, ...mid, ...free, t: 420 }, { ...wide, ...over, ...free, t: 560, d: 400 }, { ...wide, ...mid, ...free, t: 560 }, { ...wide, ...rack, ...free, t: 950, d: 200 }] },
  lungePress: { yaw: 52, frames: [{ ...lunge(), ...rack, ...rest, t: 1100 }, { ...narrow(0.42), ...rack, ...rest, t: 520, d: 150 }, { ...narrow(0.42), ...mid, ...rest, t: 520 }, { ...narrow(0.42), ...over, ...rest, t: 560, d: 400 }, { ...narrow(0.42), ...mid, ...rest, t: 560 }, { ...narrow(0.42), ...rack, ...rest, t: 1100, d: 200 }] },
  staticLungePress: { yaw: 44, frames: press({ ...lunge(), ...free }, { ...lunge(), p: [0, 0.795, 0], ...free }, 650, { ...lunge(), p: [0, 0.65, 0], ...free }) },
  bottomsUpPress: { yaw: 10, frames: [
    { ...wide, ...rackUp, ...free, t: 720, d: 350 }, { ...wide, ...mid, hr: { s: [-0.05, 0.28, 0.13] }, kd: UP, ka: [1, 0, 0.3], ...free, look: -8, t: 720 }, { ...wide, ...over, kd: UP, ka: [1, 0, 0.3], ...free, look: -14, t: 720, d: 450 }, { ...wide, ...mid, hr: { s: [-0.05, 0.28, 0.13] }, kd: UP, ka: [1, 0, 0.3], ...free, look: -8, t: 720 }] },

  farmersWalk: { yaw: 58, ticks: true, loopGz: (16 * 0.55) / 9.6, frames: walk },
  sitPress: { yaw: 66, frames: [
    { ...lying, ...gobUp, hl: { c: [0.055, -0.2, 0.25] }, hr: { c: [-0.055, -0.2, 0.25] }, t: 1300, d: 350 }, { ...sitting, ...gobUp, t: 420, d: 150 },
    { ...sitting, ...highBoth, hl: { s: [-0.13, 0.25, 0.24] }, hr: { s: [0.13, 0.25, 0.24] }, el: [1, -0.6, 0.2], er: [-1, -0.6, 0.2], kd: UP, ...flow, t: 480 }, { ...sitting, ...highBoth, kd: UP, t: 520, d: 350 },
    { ...sitting, ...highBoth, hl: { s: [-0.13, 0.25, 0.24] }, hr: { s: [0.13, 0.25, 0.24] }, el: [1, -0.6, 0.2], er: [-1, -0.6, 0.2], kd: UP, ...flow, t: 480 }, { ...sitting, ...gobUp, t: 1500, d: 150 }] },
  straightArmSit: { yaw: 62, frames: [
    { ...lying, ...armSit, hl: { s: [0.42, 0.1, 0.35] }, el: [1, 0, -0.5], t: 1600, d: 350 }, { ...sitting, ...armSit, hl: { s: [0.2, -0.32, 0.45] }, t: 1700, d: 350 }] },
  windmill: { yaw: 8, frames: [
    { ...wide, ...over, hl: { s: [0.1, -0.575, 0.06] }, t: 1700 },
    { ...wide, p: [-0.12, 0.85, -0.06], ...over, side: -72, lean: 12, look: 0, hl: { w: [0.33, 0.3, 0.06] }, el: [0.3, 0, -1], kl: [0.3, 0.2, 1], t: 1600, d: 350 }] },
  hipThrust: { yaw: 70, frames: [
    { ...legsUp, fl: [0.07, 0.945, 0.1], fr: [-0.07, 0.945, 0.1], t: 1200 }, { ...legsUp, p: [0, 0.3, -0.045], lean: -108, tilt: -120, look: -85, fl: [0.07, 1.13, 0.06], fr: [-0.07, 1.13, 0.06], t: 1400, d: 300 }] },
  deckSquat: { yaw: 66, pingpong: true, frames: [
    { ...wide, ...gobUp, t: 1100 }, { ...squat, ...gobUp, ...flow, t: 750 },
    { ...wide, p: [0, 0.16, -0.36], lean: -18, tilt: -30, look: 5, kl: [0.3, 1, 0.5], kr: [-0.3, 1, 0.5], ...gobUp, hl: { c: [0.055, -0.12, 0.3] }, hr: { c: [-0.055, -0.12, 0.3] }, ...flow, t: 800 },
    { ...wide, p: [0, 0.13, -0.42], lean: -90, look: -70, kl: [0.3, 1, 0.3], kr: [-0.3, 1, 0.3], ...gobUp, hl: { c: [0.055, 0.2, 0.36] }, hr: { c: [-0.055, 0.2, 0.36] }, t: 800, d: 80 }] },
  turkishGetUp: { yaw: -48, pingpong: true, frames: getUp },
  reverseTurkishGetUp: { yaw: -48, pingpong: true, frames: [...getUp].reverse() },

  // Extras de pecho (no están en la guía)
  floorPress: { yaw: 52, frames: chestPress(lyingBent) },
  bridgeFloorPress: { yaw: 56, frames: chestPress(bridge) },
  pushUp: { yaw: 58, bells: ['r', 'l'], frames: [
    { ...plank, hl: { w: [0.24, FLOOR, 0.45] }, hr: { w: [-0.24, FLOOR, 0.45] }, el: [0.8, 0.5, -1], er: [-0.8, 0.5, -1], ka: [0, 1, 0.5], t: 1400 },
    { ...plank, p: [0, 0.36, 0.125], lean: 75, look: 65, hl: { w: [0.24, FLOOR, 0.45] }, hr: { w: [-0.24, FLOOR, 0.45] }, el: [0.8, 0.5, -1], er: [-0.8, 0.5, -1], ka: [0, 1, 0.5], t: 1200 }] },
  pullover: { yaw: 66, frames: [
    { ...lyingBent, ...highBoth, hl: { s: [-0.13, 0.57, 0.02] }, hr: { s: [0.13, 0.57, 0.02] }, kd: 'arm', t: 1600 },
    { ...lyingBent, ...highBoth, hl: { s: [-0.13, 0.12, -0.54] }, hr: { s: [0.13, 0.12, -0.54] }, el: [1, 0.6, 0], er: [-1, 0.6, 0], kd: 'arm', t: 1500 }] },
};
