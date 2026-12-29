// Control de calidad: node scripts/check.mjs
// Detecta ejercicios sin animación o traducción, enlaces rotos, extremidades fuera de alcance y pesas bajo el piso.
import { compile, sample } from '../js/rig.js';
import { POSES } from '../js/poses.js';
import { EXERCISES, MODS } from '../js/exercises.js';
import { ZONES, STR } from '../js/i18n.js';

const err = [], ids = new Set(EXERCISES.map((e) => e.id)), zones = new Set(ZONES.map((z) => z.id));
for (const e of EXERCISES) {
  if (!POSES[e.pose]) err.push(`${e.id}: falta la animación ${e.pose}`);
  for (const l of ['es', 'en']) if (!e[l]?.n || !e[l]?.d || e[l]?.c?.length !== 3) err.push(`${e.id}: texto ${l} incompleto`);
  for (const z of [...e.z, ...e.s]) if (!zones.has(z)) err.push(`${e.id}: zona ${z}`);
  for (const x of [...e.up, ...e.dn]) if (typeof x === 'number' ? !ids.has(x) || x === e.id : !MODS[x]) err.push(`${e.id}: variante ${x}`);
  if (!STR.es.units[e.reps[1]] || !STR.en.units[e.reps[1]]) err.push(`${e.id}: unidad ${e.reps[1]}`);
}
if (ids.size !== EXERCISES.length) err.push('ids repetidos');
for (const [name, a] of Object.entries(POSES)) {
  const c = compile(a), worst = {};
  for (let i = 0; i < 200; i++) {
    const j = sample(c, (i / 200) * c.total);
    for (const [k, v] of Object.entries(j.over)) worst[k] = Math.max(worst[k] ?? 0, v);
    for (const b of j.bells) worst.bell = Math.max(worst.bell ?? 0, 0.1 - b.body[1]);
    for (const k of ['kneeL', 'kneeR', 'elbL', 'elbR', 'pelvis', 'head']) worst[k] = Math.max(worst[k] ?? 0, 0.03 - j[k][1]);
    if (![...j.hanL, ...j.hanR, ...j.head].every(Number.isFinite)) err.push(`${name}: NaN`);
  }
  for (const [k, v] of Object.entries(worst)) if (v > 0.03) err.push(`${name}: ${k} se pasa ${(v * 100).toFixed(1)} cm`);
}
console.log(err.length ? err.join('\n') : `OK: ${EXERCISES.length} ejercicios, ${Object.keys(POSES).length} animaciones`);
process.exit(err.length ? 1 : 0);
