# Sector 21 · continuidad al norte y al sur

Base de esta comprobación: [`b3b24e34`](https://github.com/mudanzasalegre/saguntum/commit/b3b24e3462296a53cb929f0368802c4ab75eb447).
Complementa los controles este y oeste de [la cuadrícula de prioridades](PRIORIDAD-SECTORES.md). Esto no cierra el sector ni cambia sus cubiertas, calles o navegación.

## Planimetría: la red ya continúa

| Borde | Coordenada EPSG:25830 | Cruces con aproximación de la misma vía a ambos lados | Con cota del tablero a ambos lados |
| --- | --- | ---: | ---: |
| 15 → 21 | N 4 396 000 m | 12 de 12 | 0 |
| 21 → 27 | N 4 395 500 m | 13 de 13 | 0 |

El [auditor de costuras](../../research/geospatial/audit_core_seams.py) lee la red servida, no una copia externa. Agrupa contactos del mismo origen con tolerancia de 0,25 m a lo largo del borde y excluye las esquinas exactas. Reproducir con `python research/geospatial/audit_core_seams.py 15 21` y `python research/geospatial/audit_core_seams.py 21 27`. En el sur son 13 posiciones de nueve vías: dos caminos sin nombre cruzan tres veces cada uno. No duplicar ejes ni interpretar una unión en planta como continuidad física, cota medida o itinerario accesible.

Cinco controles prioritarios a altura de peatón:

| Control | Este UTM (m) | Norte UTM (m) | ID de origen |
| --- | ---: | ---: | --- |
| Benifairó, límite norte (no el paso de Doctor Palos) | 733 223,40 | 4 396 000 | `733184156` |
| Senda dels Lladres | 733 001,83 | 4 395 500 | `523551304` |
| Alcoi | 733 311,10 | 4 395 500 | `163560126` |
| l’Escola | 733 320,53 | 4 395 500 | `1365045246` |
| Carrer del Castell | 733 465,71 | 4 395 500 | `41669706` |

La Senda dels Lladres pasa a 1,83 m de la esquina suroeste. El segmento que se verifica en la costura está en `3_-1`, pero el extremo oeste de ese segmento llega al borde de la tesela de red en E 733 000 m, N 4 395 500,8 m. En la red, `:0` y `:1` comparten exactamente la coordenada (3000, −500,8) en las teselas `3_-1` y `2_-1`. Falta comprobar la carga y la transición de superficie al cruzar el borde oeste; las muestras de la costura sur no cubren la aproximación completa desde el oeste. El [plano y el itinerario SL-CV 42 de FEMECV](https://senders.femecv.com/es/sendero/ver/sl-cv-42) son referencias, no una medición a pie ni prueba de que una obra posterior llegue a la costura.

En el sendero sin nombre `733321154`, los tres contactos son de las piezas `:0` y `:1`, que están marcadas para peatones en la red. `:2` arranca más al sur (E 733 412,4 / N 4 395 461,4) y termina en E 733 422,8 / N 4 395 455,9, con `foot=false`. No extender un camino peatonal por el mero contacto de los segmentos. En los nueve ejes residenciales del norte, `foot=false` no permite concluir que esté prohibido andar ni que falte acera: [el importador](../../research/network_prepare.py) no incluye `residential` entre las clases de itinerario peatonal.

## Prueba local en Atlas y Simulador

WebGL2 de escritorio, sin errores de página. Para los 25 contactos se muestrearon el centro y las aproximaciones a 0,05, 0,25, 0,50, 1 y 3 m en cada lado del eje (limitadas por el siguiente vértice). 275 posiciones por visor. En Atlas se leyó la cota de la malla de terreno; en Simulador, el terreno y la función de pisada, además del control puntual para una cápsula de radio 0,32 m. El [TSV de control](sector21-costuras-norte-sur.tsv) da el desnivel **sur menos norte** a 5 cm a cada lado y los índices de muestras rechazadas (0–4 al norte, 5 en la línea, 6–10 al sur). Son resultados del modelo, no dimensiones de bordillos, mediciones en campo ni una prueba continua de navegación.

- **Rasante de la malla.** En el norte, el valor absoluto máximo en esa distancia fue 0,005 m (Atlas) y 0,008 m (Simulador). En el sur, 0,038 m y 0,039 m. No aparece un salto norte/sur que justifique tocar el terreno por la línea de sector.
- **Controles a nivel de calle.** [Benifairó en ambos visores](sector21-costura-norte-visores.webp) y [l’Escola, Alcoi, Castell y Senda en ambos](sector21-costura-sur-visores.webp). Cámara a 1,66 m sobre la cota local, hacia el sur. La perspectiva documenta superficies aún dispares (por ejemplo, banda sin pavimentar aparente junto al frente este en Atlas Benifairó y el terreno desnudo a los lados de Castell en Atlas). En la Senda el Simulador muestra tramos marrones separados mientras el Atlas dibuja una franja clara: revisar el contacto de la malla del sendero con la ladera sin prolongar el eje. Estas imágenes no identifican por sí solas el material real. Los cinco ejes no bloquearon las muestras del Simulador en esta toma.
- **Tres avisos norte no se reprodujeron en el control local.** En el primer barrido desde Benifairó, Torres-Torres y Cronista Bru i Vidal rechazaron las 11 posiciones en el control de edificios. La huella servida más cercana está a ≥4,80 m y ≥4,02 m respectivamente, no a <0,32 m. Al enfocar cada calle y esperar las cuatro teselas de edificios que abarcan sus muestras, ambos ejes pasaron 11/11. Es coherente con la protección que impide avanzar mientras faltan teselas, no con un edificio que tape la calle. Quartell rechazó los índices 1–9 en el control de red en el primer barrido, no en edificios; enfocado desde la propia calle pasó 11/11 tanto antes como después de apagar el tráfico. No se puede atribuir el aviso inicial a un coche concreto. El TSV conserva las dos observaciones; no se ha tocado el motor de colisiones.

## Lectura de la ortofoto

Cinco recortes ICV 2025 de 48 × 48 m, a 0,15 m por píxel, centrados en los controles de la tabla. El cruce norte de Benifairó queda dentro de la propia calle, al norte de un paso visible en otro encuentro. No hay motivo para copiar allí el paso ya reconstruido junto a Doctor Palos. Alcoi y l’Escola son dos aproximaciones separadas en el borde y comparten el nodo al sur en (3317,3; −490,6); no son dos enlaces independientes hacia la ladera. La sombra y el arbolado no dejan verificar una anchura o unas cotas para la Senda. En el Castell, el contacto queda entre edificios y al norte de la cávea visible en la foto aérea, no en la obra de la ladera del foro.

## RACONS: fotos de obra terminada, no de la costura

El [parte municipal del 30 de marzo de 2026](https://aytosagunto.es/es/actualidad/2026-03-30-el-ayuntamiento-de-sagunto-finaliza-las-obras-para-mejorar-el-entorno-monumental-del-castillo-y-del-teatro-romano/) sitúa la adecuación en calle Vieja del Castillo y detrás del Teatro Romano; distingue bordes de calzada, barandillas, sustitución de rampas y el acceso a la cávea oeste. La escalera a los restos junto al foro es otra pieza: [la descripción municipal de 2020](https://aytosagunto.es/es/actualidad/la-junta-de-gobierno-local-aprueba-la-licitacion-de-la-adecuacion-del-entorno-de-las-construcciones-ibero-romanas-exteriores-al-foro/) ubica ese ámbito en el nivel entre la entrada al Castillo y el Teatro, junto al muro de contención.

- [1165](https://aytosagunto.es/media/kkdfvxsp/img_1165_c.jpg): escalera recta de peldaños con frentes de madera, descansillo en primer plano y barandilla rojiza a la izquierda; murallas visibles al fondo. No determina los extremos geográficos ni la sección.
- [1215](https://aytosagunto.es/media/n42h54wa/img_1215_c.jpg): plataforma con barandilla y cambio de dirección junto a fábrica de piedra. No permite identificarla como una rampa concreta.
- [1225](https://aytosagunto.es/media/1abng4f4/img_1225_c.jpg): restos de muros bajo contrafuertes; es referencia del entorno, no de una calzada.
- [1237](https://aytosagunto.es/media/jerf1250/img_1237_c.jpg): vista opuesta con peldaños y barandilla al margen; las personas y los árboles ocultan parte del trazado.

Ninguno de los cuatro JPG publicados contiene GPS o fecha de captura en sus metadatos. Contrastados con ortofoto ICV 2025, no fijan los arranques y desembarcos de cada obra. **No son una justificación para rehacer el encuentro de Carrer del Castell en N 4 395 500 ni para sustituir una pendiente por una escalera.** Para modelar lo construido, localizar cada apoyo y extremos con una toma lateral o plano de obra asociado; la obra es posterior a la ortofoto utilizada. Fotos enlazadas como referencia, no reutilizadas como texturas.
