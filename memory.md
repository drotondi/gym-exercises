# Memoria del proyecto

## Estado
- Publicada en https://drotondi.github.io/gym-exercises/ desde `main`.
- Segunda versión: portada con menú (solo Kettlebell) y animaciones rehechas porque la pesa cambiaba de posición y no se entendían.
- Versión inicial: 56 ejercicios animados, filtro por 7 zonas, ficha con técnica y variantes, español/inglés, claro/oscuro.

## Decisiones
- Animaciones propias generadas por código, porque la guía prohíbe reproducir sus imágenes.
- 4 ejercicios de pecho agregados (53-56): la guía no trae ninguno con foco en pecho.
- Sin framework ni build, para publicar directo desde GitHub.

## Lecciones
- Pantalla en negro tras publicar: la caché mezclaba archivos viejos y nuevos. Resuelto con sello de versión y recuperación automática en `index.html`.

## Supuestos a validar
- Asignación de zonas principales/secundarias y nivel de cada ejercicio: criterio propio, la guía clasifica por patrón de movimiento.
- La técnica mostrada no fue revisada por un entrenador.

## Pendientes
- Definir próximas secciones del menú.
