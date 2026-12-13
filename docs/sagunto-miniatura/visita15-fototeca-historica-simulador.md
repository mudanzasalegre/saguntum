# Teatro Romano · fototeca de «Antes de la reforma» en el Simulador

El selector cambia al conjunto histórico, sin seleccionar una parada del recorrido actual, para no situar la cámara en un espacio que ya no existe en el otro modelo. La fototeca dependía de que hubiese una parada activa y quedaba oculta en ese conjunto, aunque el modelo y las fuentes de archivo estuvieran cargados.

La vista de conjunto anterior a 1990 muestra ahora **su propia galería histórica**. Incluye la comparativa del antiguo museo de 1952, las vistas arqueológicas y sus enlaces de archivo. No recarga el modelo, no selecciona una parada, no mueve la cámara ni modifica las galerías actuales del Teatro o del Castillo. Las fotos y sus créditos son los ya disponibles: no se añaden ni redistribuyen imágenes de terceros.

## Cómo comprobarlo

Desde la ruta `#simulador/theatre/teatro-conjunto`, pulsa **Antes de la reforma** y abre **Imágenes de esta parada**. Comprueba que se muestra el antiguo museo. Al volver a **Actual**, la galería histórica desaparece; al avanzar a la primera parada reaparece la galería del Teatro actual.

La [prueba navegable](../../research/validation-v49/validate-theatre-historical-gallery.mjs) usa WebKit contra el paquete local, con Playwright disponible. Sirve `dist` por HTTP local y pasa la URL al script. El modo predeterminado abre el plano a 390 px; `--3d` activa WebGL2; `--prior` comprueba la ausencia de la galería en el código anterior. Ambos modos comprueban que el cambio de época no inventa una parada. En plano se comprueba además que la galería del Foro del Castillo permanece independiente, sin esperar al segundo modelo 3D.
