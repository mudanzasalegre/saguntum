# Visita 16 · Las formas del acopio del Refectorio

En la parada **Torre de la Moneda**, el patio del antiguo Refectorio deja de parecer un conjunto de bloques indiferenciados. Entre los 125 volúmenes del modelo, ahora se distinguen cuatro molduras escalonadas, tres fragmentos circulares y cinco tambores de piedra tumbados. Se conservan las cuatro agrupaciones, la escala aproximada de cada volumen y el espacio entre las filas. Los perfiles son ejemplos de formas y no un inventario: no se saben las cotas, la procedencia ni la posición exacta de cada fragmento que se ve en la fotografía.

## Qué permite comprobar cada fuente

- [SEGIPSA, imagen 4 de la ficha de consolidación, publicada en 2025](https://www.segipsa.es/wp-content/uploads/2025/05/CASTILLO-DE-SAGUNTO-4-scaled.jpg): vista a pie del patio. Se distinguen las molduras de sección escalonada en primer plano, piezas de contorno circular y una agrupación de tambores tumbados al fondo. La ficha no fecha la toma. El enlace anterior llevaba a la imagen 3, que muestra el camino de grava, no el acopio. No se incorpora ninguna de las dos fotos al repositorio.
- [Ortofoto del ICV de 2025, 15 cm](https://dadesobertes.gva.es/es/dataset/ortofoto-de-2025-de-la-provincia-de-valencia-en-rgbi-y-de-15-cm-de-resolucion): base del trazado ya integrado de los cuatro grupos de piezas y sus pasos. El vuelo no distingue con seguridad el perfil vertical ni identifica cada pieza.
- [Ficha de la actuación](https://www.segipsa.es/proyecto/consolidacion-y-restauracion-del-castillo-de-sagunto/): contexto de la consolidación. No se deduce de aquí la procedencia arqueológica o la edad de las piezas.

## Modelo y comprobación

El módulo `dist/js/castle-refectorio-acopio.js` se ejecuta en el Atlas y en el ensamblador del Simulador. Se reemplaza la forma de 12 piezas existentes; siguen iguales las otras 113 y los anclajes, la disposición y el número total. No se editan el suelo, las murallas, la planta de la visita, la accesibilidad ni el recorrido. Los perfiles nuevos no exceden la altura anterior de cada pieza. No se reproducen inscripciones ni se asigna un orden histórico a las piezas.

En la [prueba de render a escala del módulo](../../dist/assets/visitas/castle/fotos/refectorio-acopio-perfiles-visores.webp) se usa la misma cámara y luz en ambos estados; el fondo simplificado permite comparar las formas. Los dos ensambladores producen las mismas caras. Se probaron 966 rayos verticales en los dos pasos entre agrupaciones, sin cruces con las piezas antes o después del ajuste. La lámina y el enlace corregido aparecen en la fototeca de la parada en Atlas y Simulador (390 y 1040 px), no en la parada del Foro. La versión sin WebGL conserva la fototeca.
