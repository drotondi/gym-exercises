// node scripts/version.mjs — sella index.html con la versión del contenido.
// Así el navegador nunca mezcla archivos viejos de su caché con archivos nuevos.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';

const at = (f) => new URL(`../${f}`, import.meta.url), FILES = ['styles.css', ...['app', 'rig', 'poses', 'exercises', 'i18n'].map((f) => `js/${f}.js`)];
const html = readFileSync(at('index.html'), 'utf8');
const hash = createHash('sha256');
for (const f of FILES) hash.update(readFileSync(at(f)));
export const stamped = html.replace(/\?v=\w+/g, `?v=${hash.digest('hex').slice(0, 10)}`);
export const current = stamped === html;
if (process.argv[1]?.endsWith('version.mjs')) { writeFileSync(at('index.html'), stamped); console.log(current ? 'Sin cambios' : 'Versión actualizada'); }
