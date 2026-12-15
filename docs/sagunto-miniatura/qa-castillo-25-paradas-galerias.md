# Castillo · Comprobación de las galerías en las 25 paradas

La [prueba de recorrido](../../research/mobile-atlas/castle-all-stop-galleries.mjs) abre las 25 paradas en el orden de la guía a través de sus enlaces profundos. Para cada parada exige que se muestre su primera foto o lámina, que se pueda decodificar al abrir la galería y que conserve las dimensiones y el texto alternativo de la ficha. También comprueba que la página no desborde la anchura del visor, no registre errores JavaScript ni errores HTTP de los recursos locales, y no pierda el contexto gráfico.

Matriz: Atlas y Simulador en WebKit con perfil emulado de iPhone 13 mini (375 px, 3D); recorrido alternativo en plano a 375 y 1.080 px con Chromium. Son 25 paradas en cada combinación, no una revisión de todas las imágenes de cada galería ni una prueba en un teléfono físico. No se pulsa ningún enlace externo.

Para repetirlo, sirva `dist` en localhost y ejecute la prueba con Node y Playwright, pasando la URL local de `index.html`. Use `--plan` para la matriz de plano. La prueba no cambia el modelo, la navegación ni el Site.
