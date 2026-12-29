# Ejercicios de gimnasio

Portada con menú de secciones. Primera sección: kettlebell, con 56 ejercicios animados, filtrables por zona del cuerpo. Español nativo, inglés opcional.
HTML, CSS y JavaScript sin dependencias ni build: lo que está en el repo es lo que se publica.

## Publicar en GitHub Pages

1. Llevar los cambios a `main`.
2. En el repo: **Settings → Pages → Source: Deploy from a branch → `main` / `(root)` → Save**.
3. Queda en `https://drotondi.github.io/gym-exercises/`. Cada push a `main` actualiza el sitio.

## Probar en la computadora

```bash
python3 -m http.server 8000
```

Abrir `http://localhost:8000` (abrir `index.html` con doble clic no funciona: usa módulos).

## Archivos

| Archivo | Contenido |
| --- | --- |
| `js/exercises.js` | Nombres, textos, zonas, nivel, repeticiones y variantes |
| `js/poses.js` | Cuadros clave de cada animación |
| `js/rig.js` | Motor: esqueleto 3D y dibujo |
| `js/i18n.js` | Textos de la interfaz y zonas |
| `js/app.js` | Pantallas e interacción |
| `scripts/check.mjs` | Control de calidad |
| `scripts/version.mjs` | Sello de versión, antes de publicar |

## Cómo agregar un ejercicio

1. Animación en `js/poses.js`: dos o más cuadros. Lo que no se define queda como parado, en reposo.
2. Contenido en `js/exercises.js`, en los dos idiomas.
3. Sellar la versión (evita que el navegador mezcle archivos viejos y nuevos) y verificar textos, enlaces y posturas imposibles, y que la pesa no salte ni atraviese el cuerpo:

```bash
node scripts/version.mjs
```

```bash
node scripts/check.mjs
```

## Fuentes y derechos

La selección de los ejercicios 1 a 52 y sus rangos de repeticiones toman como referencia la guía "52 Kettlebell Exercises" (GB Personal Training Ltd.).
Sus imágenes y textos tienen derechos reservados y **no** se incluyen: dibujos, animaciones y redacción son propios. Los ejercicios 53 a 56 (pecho) no pertenecen a la guía.
Tipografía Archivo, licencia SIL OFL (`fonts/LICENSE-archivo.txt`).
