# Visita 01 · Las dos linternas de Santa María a distancia

La silueta que se dibuja antes de cargar el monumento ya conserva los dos pequeños remates de cubierta próximos a los pies de la nave. El perfil anterior conservaba la torre y los faldones, pero ambas linternas aparecían de golpe al pasar al modelo de detalle. Son volúmenes octogonales simplificados, con un remate azulado, no una copia nueva de la fábrica ni una reconstrucción del interior. Desde un lado puede ocultarlos el faldón central; no se eleva ninguna pieza para forzar su lectura.

La referencia de planta y altura es el modelo detallado de la visita, no una nueva medición del edificio. La [documentación de la visita](visita01-santa-maria-linterna-vista-desde-dentro.md) distingue lo que se conoce de las dos cúpulas de lo que no se pudo comprobar en la conexión interior. No varían el modelo detallado, el campanario, la huella de exclusión, la colisión, el entorno ni las paradas.

## Coste y control geométrico

- La reserva pasa de 255 a 347 triángulos. Mantiene una sola malla sin textura y no hace peticiones de red nuevas. El módulo aumenta 829 bytes locales (313 con gzip local).
- Diez rayos sobre los remates reducen la diferencia vertical entre reserva y modelo detallado: de 3,02–4,06 m a 0,10–0,33 m. Es coherencia entre dos representaciones digitales, no error respecto al edificio. Ocho controles exteriores no cambian.
- Se conservaron los límites de la malla, los identificadores de huella y los búferes del Teatro y Berenguer. El [verificador de geometría](../../research/mobile-atlas/test-santa-lod-lanterns.mjs) compara la carpeta `dist` de la base previa y el módulo exacto del candidato.

## Comparativa

[Antes y después a 510 m desde dos lados, y a 365 m](visita01-santa-linterna-reserva-visores.webp). Se usaron las mismas cámaras en Atlas progresivo y Simulador. En WebKit emulado pasaron cuatro sesiones 3D y dos en plano. La reserva se intercambió por un único modelo detallado al entrar en la parada real, sin ausencia ni superposición en los fotogramas muestreados, y se comprobó la vista detallada a 105 m. En plano se conservó el salto a la segunda parada. No es una prueba en Safari físico, WebGPU ni Atlas clásico.

[Resultados de la prueba de navegador](../../research/mobile-atlas/santa-lod-lanterns-qa.json) · [Guion ejecutado](../../research/mobile-atlas/test-santa-lod-lanterns-webkit.py).
