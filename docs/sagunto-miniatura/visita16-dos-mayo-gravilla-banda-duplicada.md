# Dos de Mayo · La senda antigua ya no tapa la gravilla

Desde poniente, una banda marrón se cruzaba con el firme claro y llegaba a cubrirlo. El Atlas no mostraba esa superposición en el mismo encuadre. Eran dos representaciones de partes del mismo camino en el Simulador, no dos sendas que deban verse dentro del recinto.

![Antes y después en el Simulador y control del Atlas con la misma cámara](visita16-dos-mayo-gravilla-banda-duplicada-visores.webp)

## Qué se comprobó

El [contraste de cuatro vuelos y fotografías](visita16-dos-mayo-recorrido-dos-bandas.md) separa la grava que se ve en 2025 del eje genérico de [OSM 180732348](https://www.openstreetmap.org/way/180732348). La comprobación anterior ocultaba el grupo de calles sólo momentáneamente: la animación volvía a activar esa capa. En esta revisión, los cinco puntos oscuros comprobados interceptaron primero la malla de calles del Simulador. Al ocultar esa malla concreta, desapareció la cinta marrón y se mantuvo el firme claro.

Se separan **19 fragmentos de la banda de la red** que corresponden a los tramos ya sustituidos por el firme detallado. Los 74 triángulos de esa banda se ocultan únicamente si se está mostrando el modelo detallado del Castillo. Los tramos que siguen siendo necesarios no se retiran y la cinta territorial vuelve a dibujarse cuando no está el modelo detallado. En la prueba de geometría, al reunir ambas partes se recuperan exactamente los índices, las posiciones y las texturas de la banda antigua.

Se comprobó el mismo encuadre antes y después en el Simulador, la reaparición de la malla territorial en una prueba de control y la alternativa de plano a 375 px (WebKit emulado). En la revisión siguiente se completó el control del Atlas 3D con una captura directa de su lienzo y la misma cámara. El Atlas conserva la gravilla, sus bordes y la llegada al paso. No se probó en teléfono físico. El firme, sus cantos, el relieve, la red y la navegación no cambian. Tampoco se indica que el acceso físico al recinto esté abierto. El Site público no se ha actualizado.

## Comprobación de los dos empalmes hacia el Espolón

El extremo occidental no está duplicado de la misma manera que el tramo central que se corrigió. El eje de gravilla norte empieza **unos 2,19 m antes de terminar el último tramo genérico conservado**; su primer punto queda a **0,10 m** de ese eje. En el ramal sur, el inicio de la gravilla comparte el nodo del tramo genérico. Se comprobó la planta con la [ortofoto PNOA de 2024](https://www.ign.es/wms/pnoa-historico?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetCapabilities) y los ejes de la rama. El vuelo es anterior al acabado reciente y no permite identificar por sí solo sus cantos.

Se probó el constructor de la gravilla sobre el terreno base del repositorio, aislado de los visores, con 90 sondeos por empalme y nivel de detalle. En el tramo norte, la gravilla cubre el centro en **22 de 30** sondeos y queda **1,9–2,5 cm** por encima de la superficie genérica ideal donde coinciden. En el sur, los nueve impactos de solape de la muestra se dan en un costado, por el ángulo de giro al compartir nodo. El cálculo compara geometría sobre el terreno base; **no mide** el brillo de la unión ni la malla de calles del Simulador una vez renderizada.

Quitar el segmento genérico occidental entero eliminaría también parte del enlace que la gravilla no reemplaza. No se toca ninguno de los dos empalmes. Si se observa una cinta marrón encima del firme en esta zona, primero hay que comprobar qué malla la dibuja desde el mismo encuadre del visor; este solape de planta no basta para justificar el recorte.
