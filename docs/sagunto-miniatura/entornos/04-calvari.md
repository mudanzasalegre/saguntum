# 04 · Calvari y ermita de la Soledad

La subida se apoya ahora en una superficie de árido continuo entre los ocho muros. Los trece puntos de entrega al pavimento del portal coinciden con el final del lote 175. Las tres partes del recorrido, desde las primeras vueltas hasta la explanada, comparten borde y rasante. Las dos escaleras laterales tienen huellas horizontales, contrahuellas, cantos biselados y cierre enterrado. Los cuatro peldaños de la ermita conservan su propio modelo.

## Qué se puede comprobar en las fuentes

- El [recorrido de GeoSanctus del 3 de abril de 2022](https://globalstorymaps.wordpress.com/2022/04/03/via-crucis-desde-la-entrada-del-calvario-de-sagunto-cerca-de-la-iglesia-de-santa-maria-hasta-la-ermita-de-la-virgen-de-la-soledad-arcgisstorymap/) y su [itinerario fotográfico](https://storymaps.arcgis.com/stories/623b6e0c31154f5c87211f09f0c751d9) muestran la superficie continua junto a la mampostería encalada, su aspecto irregular y la entrega a la escalinata. Las referencias más útiles son [la subida a pie de muro](https://www.arcgis.com/sharing/rest/content/items/623b6e0c31154f5c87211f09f0c751d9/resources/0SXbjRc1uXc6pV-IIl5S5.jpeg), [la terraza superior](https://www.arcgis.com/sharing/rest/content/items/623b6e0c31154f5c87211f09f0c751d9/resources/Yq7deqtBL02D6xq7nftwI.jpeg) y [el costado de la ermita](https://www.arcgis.com/sharing/rest/content/items/623b6e0c31154f5c87211f09f0c751d9/resources/MtMiYyZU4fcpzMkmpIlce.jpeg). Las texturas se generan por cálculo, sin incorporar píxeles de esas fotografías.
- La [ortofoto RGB del Institut Cartogràfic Valencià, vuelo de 2025, 15 cm](https://terramapas.icv.gva.es/0202_2025PVAL0015?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&SRS=EPSG:25830&BBOX=733195,4395520,733307,4395615&WIDTH=1120&HEIGHT=950&LAYERS=2025PVAL0015_RGB&STYLES=&FORMAT=image/jpeg) permite contrastar los retornos de los muros y la extensión del pavimento. El recorte de trabajo en ETRS89 UTM 30N va de 733.195 a 733.307 E y de 4.395.520 a 4.395.615 N. Las aristas del perímetro detrás de copas o en sombra son estimaciones visuales.
- © Colaboradores de [OpenStreetMap](https://www.openstreetmap.org/copyright), ODbL. Se conservan el [camino 733321149](https://www.openstreetmap.org/way/733321149), las escaleras [733321150](https://www.openstreetmap.org/way/733321150) y [1419281599](https://www.openstreetmap.org/way/1419281599), las ocho trazas de los muros y el contorno nativo de la ermita del archivo del Atlas.
- Obra derivada de LiDAR-PNOA-cob3 2022-2025 CC-BY 4.0 scne.es. Se usa la [tesela 733-4396 del CNIG](https://centrodedescargas.cnig.es/CentroDescargas/detalleArchivo?sec=12598736) del 11 de agosto de 2023. Su archivo de origen es `PNOA_2023_VAL_733-4396_H30_NPC02.laz`. El resumen SHA-256 es `a2f6da231061c87cf75d72733bc09d25af17e660873ccdc05ad794a8e480e1cc`.

## Cómo se obtuvo la rasante

La superficie se triangula en planta entre las dos caras de cada muro, con el hueco de la escalera interior y sin unir terrazas a distinta cota. Se usan retornos de clase 2 en radios de 0,70 a 0,94 m. Se rechazan las muestras al otro lado de un muro. De los 6.341 vértices hay 5.416 con observación directa. Cada registro de `calvari-medidas.json` contiene la mediana de la elevación en milímetros, la desviación absoluta mediana y la cantidad de retornos. Un contador a cero marca una laguna de observación.

El ajuste ponderado reduce el efecto de retornos discordantes siguiendo las aristas de cada terraza. El portal, la pequeña plataforma ante la fachada y los apoyos de las hornacinas condicionan la solución. El firme continúa debajo de la escalinata porque el eje de fachada de la [revisión de Blender](../blender-visitas/04-calvario/README.md) difiere aproximadamente 1,38 m del nativo en la dirección transversal. En ambos casos la primera tabica queda a unos 16–18 cm sobre el firme.

La capa de tierra se baja solo donde puede sobresalir, también bajo el encuentro de fachada. Los faldones hasta 5,12 m bajo el firme y el cierre de los ocho muros son medidas de continuidad gráfica en una ladera escalonada. No representan la profundidad de una cimentación excavada. El número de gradas de los dos atajos, la granulometría, los bloques, el espesor de las paredes y la altura de coronación son interpretativos. El modelo no certifica condiciones de accesibilidad.

## Resultados de la prueba

| Comprobación | Resultado |
| --- | --- |
| Superficie continua de subida y explanada | 2.982,86 m² y 10.815 triángulos |
| Geometría 35–64, con paredes, bases y escaleras | 64.105 triángulos frente a 72.940 anteriores |
| Lotes nativos y mensaje del trabajador | 287 en ambos, con idéntico orden |
| Triángulos del conjunto en el simulador | 225.856 frente a 234.691 |
| Pisadas públicas de 32 cm | 32.071 celdas frente a 2.965 |
| Solape con el pavimento de acceso exterior | Sin cambios en sus 14.273 celdas |
| Contacto con el terreno | 304.780 muestras por modo, sin intrusiones. Mínimos 24 mm en simulador y 6 mm en Atlas |
| Anclajes | 13 puntos de 175 con error cero. Prueba de pie de cinco faroles y diecinueve árboles |
| Centro del camino | 5.141 muestras, todas con suelo y paso libre con radio de 32 cm |
| Dos escaleras laterales | 603 muestras en tres bandas. Todas transitables, con salto máximo de 17 cm |
| Geometría Blender V8 | 157 piezas y 74.110 triángulos. Cero correcciones de unión y cero retiradas |
| Carga móvil en CPU | Calidad 0, un residente, 32 paradas. Malla ligera de 459 vértices y 810 triángulos |

Los barridos laterales a 33 cm del eje devuelven 78 y 72 contactos por lado entre las 5.141 posiciones respectivas. Son zonas ocupadas por muros o bases junto a tramos donde la línea de OSM ya se acerca a uno de los lados. Se conservan esas colisiones físicas. El centro es transitable de extremo a extremo. La prueba se refiere al modelo local y al transporte de su geometría, sin medir velocidad de GPU ni la respuesta completa de un teléfono.

Al activar V8 cambian 67 celdas alrededor de la escalinata. El recálculo local coincide celda a celda con volver a muestrear todas las mallas. Al volver al modo original se recupera el objeto de pisadas anterior. El visor recibe el aviso `blenderchange` con el lugar y el modo. El simulador vuelve a cortar sus barreras solo cuando se necesitan. El Atlas y el modo compatible leen las caras de la escalinata en cada variante y el plano exacto del resto del recinto.

## Reproducción

Desde la raíz, `node research/entornos/comprobar-04.mjs` comprueba la rasante, el paso, los retornos entre modos, el cálculo de las pisadas, la liberación y la reconstrucción en el trabajador. Si hay una copia local del GLB empaquetado también comprueba sus cuatro transiciones. `SAGUNTUM_MODELS` permite especificar la carpeta de los ficheros del manifiesto. En ausencia de esa copia, la salida identifica expresamente la parte no ejecutada.

`python -B research/entornos/calvari.py --salida dist/js/entorno-calvari-datos.js` reconstruye los datos sin descargar materiales. Requiere NumPy, Shapely con triangulación restringida, SciPy y pyproj. Con `--nube research/qa-integracion/ciudad/nubes/733-4396.npy` recalcula además las mediciones desde la nube que prepara `research/ciudad/cnig.py`. El script de control es `node research/entornos/telefono.mjs calvario`.

## 04b · Cipreses de las terrazas centrales

El tronco del lote 237 ocupaba el interior del murete 55. La copa aparece en el [vuelo PNOA 2024](https://www.ign.es/wms/pnoa-historico?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&SRS=EPSG:25830&BBOX=733200,4395548,733280,4395590&WIDTH=960&HEIGHT=504&LAYERS=PNOA2024&STYLES=default&FORMAT=image/jpeg) y en la ortofoto ICV 2025 citada en esta ficha. La mediana de los retornos altos está en 733.210,94 E y 4.395.577,96 N. Se ajustan este pie y otras seis copas bajo el mismo criterio. Quedan intactos los dos árboles del umbral, los siete ya centrados en ICV y tres sin correspondencia clara.

Se agruparon en planta retornos de vegetación alta de clase 5, a más de 2,65 m del suelo de referencia, enlazando vecinos a menos de 1,20 m. De cada grupo se seleccionó el 30 % superior. Se compara su mediana con la ortofoto de ambos años y se aproxima el eje del árbol a la copa. Para 228 y 240 el pie queda 22 cm hacia dentro de la terraza, evitando el borde del camino. La altura de la geometría se acota con el percentil 98 de la nube. Queda incertidumbre en el fuste, la forma de la copa y el suelo bajo los árboles.

| Tronco | Retornos altos / grupo | Base del terreno en m | Cota de copa en m | Distancia al eje del muro más cercano en m |
|---|---:|---:|---:|---:|
| 228 | 6 / 19 | 79,11 | 84,97 | 1,96 |
| 231 | 24 / 79 | 76,93 | 86,03 | 2,67 |
| 234 | 25 / 83 | 79,94 | 86,33 | 1,01 |
| 237 | 38 / 127 | 78,77 | 90,82 | 0,85 |
| 240 | 19 / 64 | 84,82 | 96,76 | 1,70 |
| 243 | 7 / 22 | 80,19 | 85,42 | 2,17 |
| 255 | 22 / 73 | 84,51 | 92,18 | 1,33 |

En `calvari-copas.json` cada fila da la semilla, índice de tronco, mediana XZ en el Atlas, radio mínimo de control redondeado al alza, cota de corte P70, total, muestra superior y cota P98. `python -B research/entornos/calvari-copas.py` verifica las 141 observaciones altas con la nube local. `node research/entornos/comprobar-copas-04.mjs` comprueba cotas, separaciones y apoyo de cada tronco a 32 mm bajo el suelo, las 287 cuentas de geometría y la identidad de todos los atributos y matrices de los otros doce árboles.
