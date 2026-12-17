# Dos de Mayo · La senda antigua ya no tapa la gravilla

Desde poniente, una banda marrón se cruzaba con el firme claro y llegaba a cubrirlo. El Atlas no mostraba esa superposición en el mismo encuadre. Eran dos representaciones de partes del mismo camino en el Simulador, no dos sendas que deban verse dentro del recinto.

![Antes y después en el Simulador y control del Atlas con la misma cámara](visita16-dos-mayo-gravilla-banda-duplicada-visores.webp)

## Qué se comprobó

El [contraste de cuatro vuelos y fotografías](visita16-dos-mayo-recorrido-dos-bandas.md) separa la grava que se ve en 2025 del eje genérico de [OSM 180732348](https://www.openstreetmap.org/way/180732348). La comprobación anterior ocultaba el grupo de calles sólo momentáneamente: la animación volvía a activar esa capa. En esta revisión, los cinco puntos oscuros comprobados interceptaron primero la malla de calles del Simulador. Al ocultar esa malla concreta, desapareció la cinta marrón y se mantuvo el firme claro.

Se separan **19 fragmentos de la banda de la red** que corresponden a los tramos ya sustituidos por el firme detallado. Los 74 triángulos de esa banda se ocultan únicamente si se está mostrando el modelo detallado del Castillo. Los tramos que siguen siendo necesarios no se retiran y la cinta territorial vuelve a dibujarse cuando no está el modelo detallado. En la prueba de geometría, al reunir ambas partes se recuperan exactamente los índices, las posiciones y las texturas de la banda antigua.

Se comprobó el mismo encuadre antes y después en el Simulador, la reaparición de la malla territorial en una prueba de control y la alternativa de plano a 375 px (WebKit emulado). En la revisión siguiente se completó el control del Atlas 3D con una captura directa de su lienzo y la misma cámara. El Atlas conserva la gravilla, sus bordes y la llegada al paso. No se probó en teléfono físico. El firme, sus cantos, el relieve, la red y la navegación no cambian. Tampoco se indica que el acceso físico al recinto esté abierto. El Site público no se ha actualizado.
