// Cuadros clave de cada ejercicio. Ver "Cómo agregar un ejercicio" en README.md.
//   p: pelvis · lean: inclinación del torso (90 = boca abajo, -90 = boca arriba) · fl/fr: tobillos izq/der
//   hl/hr: manos — {w} en el mundo, {c} relativo al pecho, {s} relativo al hombro
//   kd: hacia dónde cuelga la pesa desde el asa · hold: mano que la sostiene (r, l, b = ambas)
//   t: milisegundos hasta el cuadro siguiente. El último cuadro vuelve al primero.

const FLOOR = 0.285; // altura del asa con la pesa apoyada
const DOWN = [0, -1, 0], UP = [0, 1, 0], LOCK = [-0.55, -0.6, -0.55];
const RACKED = { c: [-0.6, -0.62, 0.25] };

// Brazos (la derecha es el brazo de trabajo)
const rack = { hr: { c: [-0.12, -0.07, 0.17] }, er: [-0.25, -1, 0.1], kd: RACKED, hold: 'r' };
const over = { hr: { s: [0, 0.6, 0] }, er: [-1, 0, 0.2], kd: LOCK, hold: 'r' };
const rackUp = { hr: { c: [-0.21, -0.01, 0.2] }, er: [-0.25, -1, 0.1], kd: UP, hold: 'r' };
const goblet = { hl: { c: [0.045, -0.12, 0.25] }, hr: { c: [-0.045, -0.12, 0.25] }, el: [0.5, -1, 0], er: [-0.5, -1, 0], hold: 'b' };
const gobUp = { ...goblet, kd: UP }, gobDn = { ...goblet, kd: DOWN };
const free = { hl: { s: [0.44, -0.34, 0.1] }, el: [0.2, -0.4, -1] };
const back = { hl: { s: [0.22, 0.1, -0.5] }, el: [0.4, 1, 0] };
const onKnee = { hl: { s: [0.02, -0.42, 0.3] }, el: [0.6, -0.4, -0.6] };
const rest = { hl: { s: [0.1, -0.58, 0.04] } };

// Cuerpo
const stand = {};
const wide = { fl: [0.27, 0.08, 0], fr: [-0.27, 0.08, 0], p: [0, 0.9, 0], dl: [0.45, 0, 1], dr: [-0.45, 0, 1], kl: [0.6, 0.1, 1], kr: [-0.6, 0.1, 1] };
const hinge = { p: [0, 0.76, -0.25], lean: 62, look: 25 };
const pick = { p: [0, 0.635, -0.25], lean: 62, look: 25 };
const pickWide = { ...wide, p: [0, 0.58, -0.24], lean: 54, look: 25 };
const squat = { ...wide, p: [0, 0.43, -0.2], lean: 28, tilt: 14, look: 4 };
const dip = { ...wide, p: [0, 0.79, -0.05], lean: 8 };
// Zancada: rodilla izquierda abajo, pie derecho adelante. z = posición de la pelvis
const lunge = (z = 0) => ({ p: [0, 0.5, z], fr: [-0.11, 0.08, z + 0.42], fl: [0.12, 0.13, z - 0.5], dl: [0.05, -0.85, 0.5], dr: [-0.1, 0, 1], kl: [0.05, -0.4, 1], kr: [-0.1, 0.4, 1] });
const lungeL = (z = 0) => ({ p: [0, 0.5, z], fl: [0.11, 0.08, z + 0.42], fr: [-0.12, 0.13, z - 0.5], dr: [-0.05, -0.85, 0.5], dl: [0.1, 0, 1], kr: [-0.05, -0.4, 1], kl: [0.1, 0.4, 1] });
const narrow = (z = 0) => ({ p: [0, 0.92, z], fl: [0.11, 0.08, z], fr: [-0.11, 0.08, z], dl: [0.1, 0, 1], dr: [-0.1, 0, 1] });
const tallKneel = { p: [0, 0.5, 0], fl: [0.13, 0.07, -0.42], fr: [-0.13, 0.07, -0.42], dl: [0, -0.12, -1], dr: [0, -0.12, -1], kl: [0.1, 0, 1], kr: [-0.1, 0, 1] };
const toesUp = { dl: [0.12, 1, 0.2], dr: [-0.12, 1, 0.2] };
const lying = { p: [0, 0.115, 0], lean: -90, fl: [0.11, 0.08, 0.84], fr: [-0.11, 0.08, 0.84], kl: UP, kr: UP, ...toesUp };
const sitting = { ...lying, lean: -3, look: 0 };
const lyingBent = { p: [0, 0.115, 0], lean: -90, look: -80, fl: [0.15, 0.08, 0.44], fr: [-0.15, 0.08, 0.44], kl: [0.15, 1, 0], kr: [-0.15, 1, 0] };
const plank = { p: [0, 0.625, 0], lean: 55, look: 50, fl: [0.14, 0.14, -0.69], fr: [-0.14, 0.14, -0.69], dl: [0, -1, 0.25], dr: [0, -1, 0.25], kl: [0, -1, 0.3], kr: [0, -1, 0.3] };

// Tramos de balanceo
const swLow2 = { ...hinge, hl: { w: [0.035, 0.6, -0.24] }, hr: { w: [-0.035, 0.6, -0.24] }, kd: 'arm', hold: 'b' };
const swTop2 = { hl: { s: [-0.15, -0.02, 0.58] }, hr: { s: [0.15, -0.02, 0.58] }, kd: 'arm', hold: 'b' };
const swLow = { ...hinge, hr: { w: [-0.02, 0.6, -0.24] }, kd: 'arm', hold: 'r' };
const swTop = { hr: { s: [0.1, -0.02, 0.59] }, kd: 'arm', hold: 'r' };

// Get up turco: del piso a estar de pie sin mover la mano ni el pie de apoyo
const hand = { w: [0.46, 0.06, -0.28] };
const getUp = [
  { ...lying, ...over, fr: [-0.17, 0.08, 0.42], dr: [-0.15, 0, 1], kr: [-0.1, 1, 0], fl: [0.24, 0.08, 0.8], look: -80, hl: { w: [0.62, 0.05, -0.22] }, t: 1300 },
  { ...lying, ...over, lean: -22, side: -8, look: 0, fr: [-0.17, 0.08, 0.42], dr: [-0.15, 0, 1], kr: [-0.1, 1, 0], fl: [0.24, 0.08, 0.8], hl: hand, t: 1000 },
  { ...over, p: [0, 0.37, 0.02], lean: -50, side: -20, tilt: -65, look: -20, fr: [-0.17, 0.08, 0.42], dr: [-0.15, 0, 1], kr: [-0.1, 1, 0], fl: [0.24, 0.08, 0.8], dl: [0.2, 0.7, 0.7], kl: UP, hl: hand, t: 1100 },
  { ...lunge(), ...over, side: -62, lean: -4, look: 0, p: [0, 0.49, -0.06], fl: [0.12, 0.15, -0.5], hl: hand, t: 1100 },
  { ...lunge(), ...over, ...free, t: 1100 },
  { ...narrow(0.42), ...over, ...rest, t: 900 },
];

const slingshot = Array.from({ length: 16 }, (_, i) => {
  const a = (i / 16) * 2 * Math.PI, x = 0.3 * Math.sin(a), z = 0.25 * Math.cos(a), y = 0.86;
  const right = i < 8, lag = Math.abs(x);
  return { hr: { w: [-Math.max(lag, 0.03), y, z] }, hl: { w: [Math.max(lag, 0.03), y, z] }, er: [-1, 0, -0.5], el: [1, 0, -0.5],
    p: [x * 0.12, 0.915, -z * 0.1], hold: right ? 'r' : 'l', kd: [-x * 0.9, -1, z * 0.9], t: 125, ease: 'lin' };
});
const halo = Array.from({ length: 16 }, (_, i) => {
  const a = (i / 16) * 2 * Math.PI, x = -0.23 * Math.sin(a), z = 0.23 * Math.cos(a) + 0.02, y = 1.56 - 0.04 * Math.cos(a), b = (1 - Math.cos(a)) / 2;
  return { hr: { w: [x - 0.04, y, z] }, hl: { w: [x + 0.04, y, z] }, er: [-1, -0.8 + b * 1.6, 0.3], el: [1, -0.8 + b * 1.6, 0.3], hold: 'b', kd: UP, t: 170, ease: 'lin' };
});
const walk = Array.from({ length: 8 }, (_, i) => {
  const foot = (k) => { // 5 tiempos de apoyo (el piso se mueve) y 3 de vuelo
    k = ((k % 8) + 8) % 8;
    return k <= 5 ? [0.08 + (k === 0 ? 0.03 : k === 5 ? 0.06 : 0), 0.28 - k * 0.11] : [k === 6 ? 0.2 : 0.15, k === 6 ? -0.16 : 0.12];
  };
  const [ly, lz] = foot(i), [ry, rz] = foot(i + 4), toe = (y, z) => [0, z < -0.1 ? -0.7 : y > 0.1 ? 0.3 : 0, 1], s = Math.cos((i / 8) * 2 * Math.PI);
  return { p: [0, 0.885 + 0.012 * Math.cos((i / 8) * 4 * Math.PI + 2), 0], fl: [0.09, ly, lz], fr: [-0.09, ry, rz], dl: toe(ly, lz), dr: toe(ry, rz), kl: [0, 0, 1], kr: [0, 0, 1],
    hr: { s: [-0.09, -0.59, 0.02] }, hl: { s: [0.14, -0.55, -0.16 * s] }, turn: -4 * s, look: 0, gz: i * 0.11, t: 145, ease: 'lin' };
});

export const POSES = {
  slingshot: { yaw: 25, frames: slingshot },
  halo: { yaw: 25, frames: halo },
  goodMorning: { yaw: 68, frames: [
    { hl: { c: [0.05, 0.02, -0.13] }, hr: { c: [-0.05, 0.02, -0.13] }, el: [0.8, -0.2, 1], er: [-0.8, -0.2, 1], hold: 'b', kd: { c: [0, -0.8, -0.6] }, t: 1500 },
    { p: [0, 0.86, -0.24], lean: 72, look: 45, hl: { c: [0.05, 0.02, -0.13] }, hr: { c: [-0.05, 0.02, -0.13] }, el: [0.8, -0.8, 0.6], er: [-0.8, -0.8, 0.6], hold: 'b', kd: { c: [0, -0.8, -0.6] }, t: 1300 }] },
  bottomsUpClean: { yaw: 28, frames: [
    { ...pickWide, hr: { w: [-0.04, FLOOR, 0.1] }, ...back, t: 800 }, { ...wide, ...rackUp, ...free, t: 900 }, { ...wide, ...rackUp, ...free, t: 1000 }] },
  overheadWarmUp: { yaw: 62, frames: [
    { ...narrow(0.42), ...over, ...rest, t: 1200 }, { ...lunge(), ...over, ...onKnee, t: 1000 }, { ...tallKneel, ...over, ...rest, t: 1000 }, { ...lungeL(), ...over, ...onKnee, t: 1200 }] },

  singleArmDeadlift: { yaw: 62, frames: [{ ...pick, hr: { w: [-0.03, FLOOR, 0.1] }, ...back, t: 1200 }, { hr: { s: [0.08, -0.58, 0.14] }, ...rest, t: 1200 }] },
  swing: { yaw: 66, frames: [{ ...swLow2, t: 720 }, { ...swTop2, t: 780 }] },
  oneHandSwing: { yaw: 66, frames: [{ ...swLow, ...back, t: 720 }, { ...swTop, hl: { s: [0.24, -0.42, -0.16] }, t: 780 }] },
  handToHandSwing: { yaw: 66, frames: [
    { ...swLow, ...back, t: 720 }, { ...swTop2, hold: 'l', t: 780 },
    { ...hinge, hl: { w: [0.02, 0.6, -0.24] }, hr: { s: [-0.22, 0.1, -0.5] }, er: [-0.4, 1, 0], kd: 'arm', hold: 'l', t: 720 }, { ...swTop2, hold: 'r', t: 780 }] },
  sideStepSwing: { yaw: 22, frames: [-1, 1].flatMap((d) => [
    { ...swLow2, ...wide, p: [0, 0.68, -0.25], lean: 55, look: 20, t: 760 },
    { ...swTop2, p: [d * 0.27, 0.915, 0], fl: [d * 0.27 + 0.1, 0.08, 0], fr: [d * 0.27 - 0.1, 0.08, 0], t: 800 }]) },
  lateralSwing: { yaw: 12, frames: [
    { ...wide, p: [0.05, 0.76, -0.12], lean: 38, turn: 42, look: 15, hr: { w: [0.38, 0.68, 0.3] }, hl: { s: [0.15, 0.5, -0.25] }, el: [1, 0.4, -0.3], kd: 'arm', hold: 'r', t: 800 },
    { ...wide, p: [-0.03, 0.9, 0], turn: -18, hr: { s: [-0.5, 0.27, 0.2] }, hl: { s: [0.16, -0.55, 0.05] }, kd: 'arm', hold: 'r', t: 850 }] },
  singleLegDeadlift: { yaw: 74, frames: [
    { ...narrow(), hr: { s: [-0.02, -0.59, 0.08] }, t: 1500 },
    { p: [0.05, 0.82, -0.08], lean: 78, look: 60, fl: [0.09, 0.08, 0], fr: [-0.1, 0.9, -0.88], dr: [0, -1, -0.15], kr: [0, -1, 0.2], dl: [0.05, 0, 1], hr: { s: [0.03, -0.6, 0] }, hl: { s: [0.06, -0.55, 0.1] }, t: 1500 }] },
  clean: { yaw: 28, frames: [{ ...pickWide, hr: { w: [-0.04, FLOOR, 0.1] }, ...back, t: 780 }, { ...wide, ...rack, ...free, t: 700 }, { ...wide, ...rack, ...free, t: 900 }] },
  singleLegClean: { yaw: 66, frames: [
    { p: [0.05, 0.63, -0.2], lean: 66, look: 35, fl: [0.09, 0.08, 0], fr: [-0.1, 0.52, -0.86], dr: [0, -0.7, -0.6], kr: [0, -1, 0.5], dl: [0.05, 0, 1], hr: { w: [-0.05, FLOOR, 0.13] }, hl: { s: [0.4, -0.3, 0.1] }, t: 950 },
    { p: [0.05, 0.915, 0], fl: [0.09, 0.08, 0], fr: [-0.11, 0.4, -0.3], dr: [0, -0.9, -0.3], kr: [0, 0, 1], dl: [0.05, 0, 1], ...rack, ...free, t: 700 },
    { p: [0.05, 0.915, 0], fl: [0.09, 0.08, 0], fr: [-0.11, 0.4, -0.3], dr: [0, -0.9, -0.3], kr: [0, 0, 1], dl: [0.05, 0, 1], ...rack, ...free, t: 700 }] },
  snatch: { yaw: 62, frames: [
    { ...swLow, ...back, t: 620, ease: 'lin' }, { hr: { s: [-0.02, 0.12, 0.4] }, er: [-1, 0.2, -0.3], kd: [0, 0.35, 1], hl: { s: [0.24, -0.45, 0] }, t: 420, ease: 'lin' },
    { ...over, hl: { s: [0.28, -0.48, 0.05] }, t: 700 }, { ...over, hl: { s: [0.28, -0.48, 0.05] }, t: 420 }, { hr: { s: [0, 0.05, 0.48] }, kd: [0, 0.1, 1], hl: { s: [0.24, -0.45, 0] }, t: 560, ease: 'lin' }] },

  gobletSquat: { yaw: 58, frames: [{ ...wide, ...gobUp, t: 1400 }, { ...squat, ...gobUp, t: 1200 }] },
  rackedSquat: { yaw: 32, frames: [{ ...wide, ...rack, ...free, t: 1400 }, { ...squat, ...rack, ...free, t: 1200 }] },
  overheadSquat: { yaw: 32, frames: [{ ...wide, ...over, ...free, t: 1500 }, { ...squat, lean: 20, ...over, ...free, t: 1300 }] },
  pistolSquat: { yaw: 66, frames: [
    { ...narrow(), fr: [-0.11, 0.2, 0.3], dr: [0, 0.4, 1], p: [0.05, 0.91, 0], ...gobUp, t: 1700 },
    { p: [0.06, 0.38, -0.21], lean: 36, tilt: 10, look: 8, fl: [0.09, 0.08, 0], dl: [0.05, 0, 1], fr: [-0.11, 0.3, 0.6], dr: [0, 0.9, 0.5], kr: [0, 1, 0.2], hl: { c: [0.045, -0.1, 0.36] }, hr: { c: [-0.045, -0.1, 0.36] }, kd: UP, hold: 'b', t: 1500 }] },
  rackedReverseLunge: { yaw: 66, frames: [{ ...narrow(0.42), ...rack, ...free, t: 1300 }, { ...lunge(), ...rack, ...free, t: 1200 }] },
  lungeRotation: { yaw: 35, frames: [
    { ...narrow(-0.4), ...gobDn, t: 1200 }, { ...lunge(), ...gobDn, t: 650 }, { ...lunge(), ...gobDn, turn: -48, t: 750 }, { ...lunge(), ...gobDn, t: 1100 }] },
  tacticalLunge: { yaw: 66, frames: [
    { ...narrow(0.42), hr: { s: [-0.02, -0.58, 0.1] }, hold: 'r', t: 1100 },
    { ...lunge(), lean: 16, hr: { w: [-0.14, 0.42, 0.14] }, hl: { w: [0.1, 0.4, 0.16] }, hold: 'r', t: 420 },
    { ...lunge(), lean: 16, hr: { w: [0, 0.38, 0.15] }, hl: { w: [0.02, 0.38, 0.15] }, hold: 'l', t: 420 },
    { ...lunge(), lean: 12, hr: { s: [-0.05, -0.5, 0.1] }, hl: { w: [0.24, 0.45, 0.1] }, hold: 'l', t: 1100 },
    { ...narrow(0.42), hl: { s: [0.02, -0.58, 0.1] }, hold: 'l', t: 1100 },
    { ...lungeL(), lean: 16, hl: { w: [0.14, 0.42, 0.14] }, hr: { w: [-0.1, 0.4, 0.16] }, hold: 'l', t: 420 },
    { ...lungeL(), lean: 16, hl: { w: [0, 0.38, 0.15] }, hr: { w: [-0.02, 0.38, 0.15] }, hold: 'r', t: 420 },
    { ...lungeL(), lean: 12, hl: { s: [0.05, -0.5, 0.1] }, hr: { w: [-0.24, 0.45, 0.1] }, hold: 'r', t: 1100 }] },
  doubleLunge: { yaw: 66, frames: [
    { ...narrow(), ...rack, ...rest, t: 1000 }, { ...lunge(0.42), fl: [0.12, 0.13, -0.08], ...rack, ...rest, t: 1000 },
    { ...narrow(), ...rack, ...rest, t: 1000 }, { ...lunge(-0.42), fr: [-0.11, 0.08, 0], ...rack, ...rest, t: 1000 }] },
  overheadReverseLunge: { yaw: 62, frames: [{ ...narrow(0.42), ...over, ...rest, t: 1400 }, { ...lunge(), ...over, ...onKnee, t: 1300 }] },
  overheadWalkingLunge: { yaw: 62, ticks: true, loopGz: 1.84, frames: [
    { ...lunge(), ...over, ...onKnee, gz: 0, t: 1000 }, { ...narrow(), ...over, ...rest, gz: 0.42, t: 1000 },
    { ...lungeL(), ...over, ...onKnee, gz: 0.92, t: 1000 }, { ...narrow(), ...over, ...rest, gz: 1.34, t: 1000 }] },
  bobAndWeave: { yaw: 14, frames: [-1, 1].flatMap((d) => [
    { ...narrow(), p: [d * 0.3, 0.915, 0], fl: [d * 0.3 + 0.1, 0.08, 0], fr: [d * 0.3 - 0.1, 0.08, 0], ...gobDn, t: 900 },
    { ...wide, p: [0, 0.5, -0.16], lean: 30, look: 5, fl: [0.4, 0.08, 0], fr: [-0.4, 0.08, 0], ...gobDn, t: 900 }]) },
  sideLunge: { yaw: 14, frames: [
    { ...narrow(), ...gobDn, t: 1200 },
    { p: [-0.4, 0.46, -0.17], lean: 34, look: 6, fl: [0.11, 0.08, 0], fr: [-0.5, 0.08, 0], dl: [0.3, 0, 1], dr: [-0.35, 0, 1], kr: [-0.35, 0.1, 1], kl: [0, 0.5, 1], ...gobDn, t: 1200 }] },
  sideLungeClean: { yaw: 14, frames: [
    { ...narrow(), ...rack, ...free, t: 1100 },
    { p: [-0.4, 0.47, -0.2], lean: 50, look: 15, fl: [0.11, 0.08, 0], fr: [-0.5, 0.08, 0], dl: [0.3, 0, 1], dr: [-0.35, 0, 1], kr: [-0.6, 0.1, 1], kl: [0, 0.5, 1], hr: { w: [-0.36, FLOOR, 0.16] }, ...free, t: 950 }, { ...narrow(), ...rack, ...free, t: 500 }] },

  row: { yaw: 66, frames: [
    { p: [0, 0.79, -0.24], lean: 66, look: 45, hr: { s: [0.08, -0.59, 0] }, hl: { s: [0.02, -0.3, -0.3] }, el: [1, 0.3, -0.3], t: 1000 },
    { p: [0, 0.79, -0.24], lean: 66, look: 45, hr: { s: [0, -0.17, -0.2] }, er: [-0.15, 1, -0.7], hl: { s: [0.02, -0.3, -0.3] }, el: [1, 0.3, -0.3], t: 1200 }] },
  suitcaseRow: { yaw: 50, frames: [
    { ...narrow(), p: [0, 0.66, -0.26], lean: 64, look: 40, hr: { w: [-0.31, FLOOR + 0.03, 0.02] }, hl: { s: [0.02, -0.3, -0.28] }, el: [1, 0.3, -0.3], t: 1000 },
    { ...narrow(), p: [0, 0.66, -0.26], lean: 64, look: 40, hr: { s: [-0.12, -0.17, -0.24] }, er: [-0.3, 1, -0.7], hl: { s: [0.02, -0.3, -0.28] }, el: [1, 0.3, -0.3], t: 1200 }] },
  renegadeRow: { yaw: 66, bells: ['r', 'l'], frames: [
    { ...plank, hl: { w: [0.17, FLOOR, 0.4] }, hr: { w: [-0.17, FLOOR, 0.4] }, t: 1000 }, { ...plank, hl: { w: [0.17, FLOOR, 0.4] }, hr: { s: [-0.02, -0.15, -0.24] }, er: [-0.1, 1, -0.6], t: 1100 },
    { ...plank, hl: { w: [0.17, FLOOR, 0.4] }, hr: { w: [-0.17, FLOOR, 0.4] }, t: 1000 }, { ...plank, hr: { w: [-0.17, FLOOR, 0.4] }, hl: { s: [0.02, -0.15, -0.24] }, el: [0.1, 1, -0.6], t: 1100 }] },
  highPull: { yaw: 60, frames: [
    { ...swLow, ...back, t: 700 }, { hr: { s: [0.06, 0.06, 0.24] }, er: [-1, 0.35, -0.5], kd: [0, 0.05, 1], hl: { s: [0.5, -0.2, 0.05] }, t: 760 }] },

  overheadPress: { yaw: 28, frames: [{ ...wide, ...rack, ...free, t: 1300 }, { ...wide, ...over, ...free, t: 1300 }] },
  pushPress: { yaw: 28, frames: [{ ...wide, ...rack, ...free, t: 550 }, { ...dip, ...rack, ...free, t: 480 }, { ...wide, ...over, ...free, t: 700 }, { ...wide, ...over, ...free, t: 1100 }] },
  halfKneelingPress: { yaw: 40, frames: [{ ...lunge(), ...rack, ...free, t: 1300 }, { ...lunge(), ...over, ...free, t: 1300 }] },
  tallKneelingPress: { yaw: 40, frames: [{ ...tallKneel, ...rack, ...free, t: 1300 }, { ...tallKneel, ...over, ...free, t: 1300 }] },
  cleanPress: { yaw: 28, frames: [
    { ...pickWide, hr: { w: [-0.04, FLOOR, 0.1] }, ...back, t: 780 }, { ...wide, ...rack, ...free, t: 450 }, { ...wide, ...rack, ...free, t: 1100 }, { ...wide, ...over, ...free, t: 1000 }, { ...wide, ...rack, ...free, t: 850 }] },
  cleanPushPress: { yaw: 28, frames: [
    { ...pickWide, hr: { w: [-0.04, FLOOR, 0.1] }, ...back, t: 780 }, { ...wide, ...rack, ...free, t: 550 }, { ...dip, ...rack, ...free, t: 450 }, { ...wide, ...over, ...free, t: 500 }, { ...wide, ...over, ...free, t: 1000 }, { ...wide, ...rack, ...free, t: 850 }] },
  cleanSquatPress: { yaw: 30, frames: [
    { ...pickWide, hr: { w: [-0.04, FLOOR, 0.1] }, ...back, t: 780 }, { ...wide, ...rack, ...free, t: 1000 }, { ...squat, ...rack, ...free, t: 900 }, { ...wide, ...rack, ...free, t: 900 }, { ...wide, ...over, ...free, t: 1000 }, { ...wide, ...rack, ...free, t: 850 }] },
  gobletThruster: { yaw: 35, frames: [
    { ...squat, ...gobDn, t: 900 }, { ...wide, ...gobDn, t: 600 }, { ...wide, hl: { s: [-0.13, 0.57, 0.02] }, hr: { s: [0.13, 0.57, 0.02] }, el: [1, 0, 0.3], er: [-1, 0, 0.3], hold: 'b', kd: [0, -0.3, -1], t: 1000 }, { ...wide, ...gobDn, t: 900 }] },
  thruster: { yaw: 30, frames: [{ ...squat, ...rack, ...free, t: 800 }, { ...wide, ...rack, ...free, t: 550 }, { ...wide, ...over, ...free, t: 950 }, { ...wide, ...rack, ...free, t: 900 }] },
  lungePress: { yaw: 58, frames: [{ ...lunge(), ...rack, ...rest, t: 1100 }, { ...narrow(0.42), ...rack, ...rest, t: 750 }, { ...narrow(0.42), ...over, ...rest, t: 950 }, { ...narrow(0.42), ...rack, ...rest, t: 1000 }] },
  staticLungePress: { yaw: 48, frames: [
    { ...lunge(), ...rack, ...free, t: 1300 }, { ...lunge(), p: [0, 0.795, 0], ...over, ...free, t: 1300 }] },
  bottomsUpPress: { yaw: 28, frames: [{ ...wide, ...rackUp, ...free, t: 1400 }, { ...wide, ...over, kd: UP, ...free, look: -14, t: 1400 }] },

  farmersWalk: { yaw: 62, ticks: true, loopGz: 0.88, frames: walk },
  sitPress: { yaw: 72, frames: [
    { ...lying, look: -80, hl: { c: [0.05, -0.12, 0.2] }, hr: { c: [-0.05, -0.12, 0.2] }, el: [1, 0, 0.6], er: [-1, 0, 0.6], hold: 'b', kd: { c: [0, -1, 0.15] }, t: 1300 },
    { ...sitting, ...gobDn, t: 800 }, { ...sitting, hl: { s: [-0.13, 0.57, 0] }, hr: { s: [0.13, 0.57, 0] }, el: [1, 0, 0.3], er: [-1, 0, 0.3], hold: 'b', kd: [0, -0.4, -1], t: 1000 }, { ...sitting, ...gobDn, t: 1500 }] },
  straightArmSit: { yaw: 68, frames: [
    { ...lying, look: -75, ...over, kd: [-0.3, -0.4, -0.8], hl: { s: [0.42, 0.1, 0.35] }, el: [1, 0, -0.5], t: 1600 }, { ...sitting, ...over, kd: [-0.3, -0.4, -0.8], hl: { s: [0.2, -0.32, 0.45] }, t: 1700 }] },
  windmill: { yaw: 8, frames: [
    { ...wide, ...over, hl: { s: [0.08, -0.58, 0.06] }, t: 1700 },
    { ...wide, p: [-0.12, 0.85, -0.06], ...over, side: -72, lean: 12, look: 0, hl: { w: [0.33, 0.3, 0.06] }, el: [0.3, 0, -1], kl: [0.3, 0.2, 1], t: 1600 }] },
  hipThrust: { yaw: 74, frames: [
    { ...lying, look: -80, fl: [0.07, 0.945, 0.1], fr: [-0.07, 0.945, 0.1], dl: [0, 0.5, 0.9], dr: [0, 0.5, 0.9], kl: [0, 0, -1], kr: [0, 0, -1], hl: { s: [-0.12, 0.58, 0] }, hr: { s: [0.12, 0.58, 0] }, el: [1, 0, 0], er: [-1, 0, 0], hold: 'b', kd: [0, 0.3, -1], t: 1200 },
    { ...lying, p: [0, 0.3, -0.045], lean: -108, tilt: -120, look: -85, fl: [0.07, 1.13, 0.06], fr: [-0.07, 1.13, 0.06], dl: [0, 0.5, 0.9], dr: [0, 0.5, 0.9], kl: [0, 0, -1], kr: [0, 0, -1], hl: { s: [-0.12, 0.58, 0] }, hr: { s: [0.12, 0.58, 0] }, el: [1, 0, 0], er: [-1, 0, 0], hold: 'b', kd: [0, 0.3, -1], t: 1400 }] },
  deckSquat: { yaw: 72, pingpong: true, frames: [
    { ...wide, ...gobUp, t: 1100 }, { ...squat, ...gobUp, t: 650 },
    { ...wide, p: [0, 0.16, -0.34], lean: -18, tilt: -30, look: 5, kl: [0.3, 1, 0.5], kr: [-0.3, 1, 0.5], ...gobUp, t: 750 },
    { ...wide, p: [0, 0.13, -0.42], lean: -90, look: -70, kl: [0.3, 1, 0.3], kr: [-0.3, 1, 0.3], hl: { s: [-0.12, 0.2, -0.36] }, hr: { s: [0.12, 0.2, -0.36] }, el: [0.6, 1, 0], er: [-0.6, 1, 0], hold: 'b', kd: [0, -0.4, -1], t: 750 }] },
  turkishGetUp: { yaw: -48, pingpong: true, frames: getUp },
  reverseTurkishGetUp: { yaw: -48, pingpong: true, frames: [...getUp].reverse() },

  // Extras de pecho (no están en la guía)
  floorPress: { yaw: 58, frames: [
    { ...lyingBent, hr: { s: [-0.16, 0.25, 0.14] }, er: [-1, -0.9, 0.7], kd: [-0.5, -0.5, -0.5], hl: { w: [0.66, 0.06, -0.36] }, el: [0, 1, -0.3], t: 1200 },
    { ...lyingBent, ...over, hl: { w: [0.66, 0.06, -0.36] }, el: [0, 1, -0.3], t: 1400 }] },
  bridgeFloorPress: { yaw: 62, frames: [
    { ...lyingBent, p: [0, 0.34, -0.04], lean: -118, look: -85, hr: { s: [-0.16, 0.25, 0.14] }, er: [-1, -0.9, 0.7], kd: [-0.5, -0.5, -0.5], hl: { w: [0.66, 0.06, -0.36] }, el: [0, 1, -0.3], t: 1200 },
    { ...lyingBent, p: [0, 0.34, -0.04], lean: -118, look: -85, ...over, hl: { w: [0.66, 0.06, -0.36] }, el: [0, 1, -0.3], t: 1400 }] },
  pushUp: { yaw: 62, bells: ['r', 'l'], frames: [
    { ...plank, hl: { w: [0.22, FLOOR, 0.45] }, hr: { w: [-0.22, FLOOR, 0.45] }, el: [0.8, 0.5, -1], er: [-0.8, 0.5, -1], t: 1400 },
    { ...plank, p: [0, 0.36, 0.125], lean: 75, look: 65, hl: { w: [0.22, FLOOR, 0.45] }, hr: { w: [-0.22, FLOOR, 0.45] }, el: [0.8, 0.5, -1], er: [-0.8, 0.5, -1], t: 1200 }] },
  pullover: { yaw: 70, frames: [
    { ...lyingBent, hl: { s: [-0.14, 0.57, 0.02] }, hr: { s: [0.14, 0.57, 0.02] }, el: [1, 0, 0], er: [-1, 0, 0], hold: 'b', kd: UP, t: 1600 },
    { ...lyingBent, hl: { s: [-0.14, 0.12, -0.54] }, hr: { s: [0.14, 0.12, -0.54] }, el: [1, 0.6, 0], er: [-1, 0.6, 0], hold: 'b', kd: [0, 0.35, -1], t: 1500 }] },
};
