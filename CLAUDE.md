# Instrucciones del proyecto

Web app de ejercicios con kettlebell animados. Leer también `memory.md` y `README.md`.

- Sitio estático sin build ni dependencias. Se publica en GitHub Pages desde `main`. Rutas siempre relativas.
- Español por defecto (rioplatense en la interfaz, infinitivo en las indicaciones). Todo texto nuevo va en `es` y `en`.
- Simple, estética, moderna. Un solo color de acento, reservado para músculos trabajados y selección.
- No incluir imágenes ni textos de la guía de referencia: tienen derechos reservados y el repo es público.
- Portada (`#/`) con el menú de secciones definido en `SECTIONS` (`js/i18n.js`). Mostrar solo secciones que existan.
- La pesa no cambia de orientación en la mano salvo que la técnica lo pida; `check.mjs` controla saltos, giros y cruces con el cuerpo.
- Publicar siempre en `main` sin pedir confirmación, una vez que los controles pasan (pedido del dueño del repo).
- Antes de cada commit: `node scripts/version.mjs`, después `node scripts/check.mjs` y revisar en pantalla las animaciones tocadas.
- El repo es público: nada personal ni laboral en `memory.md`.
