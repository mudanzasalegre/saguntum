# La Glorieta: monumento a Romeu desde la vista territorial

En la vista lejana, la estatua quedaba ausente aunque su modelo detallado ya existía. La representación territorial incluye ahora el basamento, el fuste y las dos figuras como una sola malla de 192 triángulos. La geometría toma como referencia el modelo de la visita, la [documentación de Zurita (2020)](https://doi.org/10.20318/hn.2020.5371) (figuras 6 y 7) y el anclaje de la Glorieta ya usado por el Atlas. No sustituye edificios de Catastro ni incorpora el conjunto del jardín a la silueta. No altera terreno, recorrido, colisiones ni el modelo de cerca.

![La estatua antes y después en ambos visores a 504 m](silueta-glorieta-romeu-visores.webp)

La imagen amplía un recorte de cada visor. En encuadre completo, la proyección vertical del monumento mide aproximadamente 11 píxeles CSS a esa distancia. Su silueta se distingue sin requerir el modelo detallado; no se pretende distinguir rasgos finos. La construcción no solicita recursos adicionales en la prueba aislada. El inventario territorial pasa a 24 mallas simplificadas que representan 27 de las 37 visitas, incluida esta representación parcial de la Glorieta. No es una medición de rendimiento, cobertura de los entornos ni una prueba en iPhone físico.

Verificado en WebKit emulado: las cuatro sesiones antes/después abrieron la visita y regresaron a dos vistas lejanas sin errores ni recursos ausentes. Cerca de la escultura (14 m) solo aparece el modelo detallado; en los dos encuadres de 504 m aparece la silueta. También se conserva la navegación entre las dos paradas en plano.
