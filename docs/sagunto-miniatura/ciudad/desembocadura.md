# Desembocadura del Palancia

El relieve cambia en el interior del delta y parte del tarayal. La visita 29 conserva sus siete encuadres, puentes, vado, sendero y lámina de agua. Las posiciones y alturas del arbolado y las matas proceden de observaciones geográficas. Las especies, las siluetas y el color de cada grupo siguen siendo representaciones.

## Fuentes y fechas

- Las teselas [739-4395](https://centrodedescargas.cnig.es/CentroDescargas/detalleArchivo?sec=12581357) y [739-4396](https://centrodedescargas.cnig.es/CentroDescargas/detalleArchivo?sec=12597242) de LiDAR-PNOA-cob3, SCNE, CC BY 4.0, cubren ambas orillas. Los tiempos GPS de cada fichero abarcan del 1 al 11 de agosto de 2023. El registro de nombres y SHA-256 se conserva en [lidar-cnig.json](../../../research/blender/lidar-cnig.json). Las alturas son ortométricas, en metros. Se trabaja en ETRS89 / UTM 30N.
- La [ortofoto ICV 2025 de 15 cm](https://terramapas.icv.gva.es/0202_2025PVAL0015?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&SRS=EPSG%3A25830&BBOX=739000%2C4394460%2C739850%2C4395320&WIDTH=2429&HEIGHT=2457&LAYERS=2025PVAL0015_RGB&STYLES=&FORMAT=image%2Fjpeg) permite contrastar los claros de vegetación. La muestra utilizada para el análisis tiene 35 cm por píxel. El [detalle de la laguna sur](https://terramapas.icv.gva.es/0202_2025PVAL0015?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&SRS=EPSG%3A25830&BBOX=739340%2C4394497%2C739605%2C4394632&WIDTH=1767&HEIGHT=900&LAYERS=2025PVAL0015_RGB&STYLES=&FORMAT=image%2Fjpeg) se consultó a 15 cm. © Generalitat Valenciana, Institut Cartogràfic Valencià, [servicio WMS](https://terramapas.icv.gva.es/0202_2025PVAL0015?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetCapabilities), CC BY 4.0.
- La [descripción de ADEAC](https://www.senderosazules.org/senda-paisajistica-delta-del-palancia-sagunto) distingue los dos brazos del río y la restinga de cantos, gravas y arena. El [Ayuntamiento de Sagunto](https://aytosagunto.es/es/actualidad/la-junta-de-gobierno-ha-adjudicado-el-contrato-del-sendero-azul-y-del-delta-del-palancia/) describe el tramo de 745 m entre el Puerto y Canet y su uso peatonal y ciclista. Para evitar solapes se usan los ejes conservados por el proyecto de [OpenStreetMap y sus colaboradores](https://www.openstreetmap.org/copyright), ODbL, y los edificios existentes de la Dirección General del Catastro.
- Los límites del delta, las siete áreas de vegetación y el vaso sur corresponden a [la ficha de paisaje](../../../dist/assets/data/landscape-palancia.json). Su fuente PNOA se consultó el 19 de noviembre de 2026. La fecha de consulta no identifica el vuelo.

La lámina sur es estacional. Dentro del polígono de 9.257 m² hay 11.581 retornos de suelo y 27.184 de vegetación del vuelo de 2023. Ninguno está clasificado como agua. En el conjunto de la tesela 739-4395 sí hay 909.778 retornos de esa clase. Esa diferencia, junto con el aspecto del carrizal en 2025, deja inciertas la extensión y la duración del agua libre. Por ello permanece la representación estacional anterior. No se asigna a una fecha concreta ni se extrapola una profundidad.

## Suelo

La malla de 5 m ya estaba presente en ambas regiones. Se ajustan 3.111 nodos interiores mediante residuos de clase 2, con mediana ponderada, rechazo de valores atípicos y confirmación espacial antes de cuantizar a decímetros. La cuadrícula de 65 cm usada para el reparto de controles es la misma que en las [cubiertas](cubiertas.md). Se destinan 386.115 retornos al ajuste, 129.488 a la admisión y 130.233 a la comprobación final.

Las celdas que tocan un nodo ajustado suman 107.950 m². La distancia mínima desde su borde hasta las reservas de las vías es de 10,81 m, hasta el vado 12,37 m, hasta el agua 19,54 m y hasta los edificios 22,31 m. El error medio absoluto en la totalidad de la muestra de control baja de 32,79 a 26,05 cm. La tabla muestra los 45.293 retornos cuyo ajuste interpolado supera 0,5 mm.

| Representación | Antes | Después |
| --- | ---: | ---: |
| Malla fuente de 5 m | 32,73 cm | 13,36 cm |
| Simulador a 4 m | 32,56 cm | 13,55 cm |
| Simulador a 10 m | 32,19 cm | 15,44 cm |
| Simulador a 25 m | 31,86 cm | 21,57 cm |
| Atlas a 7,5 m | 32,41 cm | 14,71 cm |
| Atlas con paso interior de 9 m | 32,32 cm | 15,18 cm |

Se verifican 88.852 muestras de los ejes viarios en las dos configuraciones de Atlas. Todas mantienen la misma cota. El dato de altura se integra antes de preparar las mallas. En el Simulador solo se aplican los incrementos si coinciden las dos retículas de origen, incluidas las cotas de los nodos afectados. Los trabajadores de geometría reciben las mismas matrices.

## Vegetación

Los primeros retornos de clases 3, 4 y 5 se comparan con ocho puntos de suelo cercanos. Se seleccionan manchas con contraste en infrarrojo y apoyo en la ortofoto. Se excluyen caminos, agua, edificación y proximidad al inventario de copas. La selección usa el percentil 84 de altura por celda de 3 m y un segundo conjunto de muestras. Las posiciones se redondean a 25 cm y las alturas a 5 cm. En 2.595 manchas con ocho retornos útiles o más, los ejes de covarianza orientan las copas. El percentil 85 de las distancias proyectadas limita su anchura y fondo. Las 339 restantes mantienen una huella circular aproximada. El contraste entre infrarrojo y rojo separa cuatro tonos de follaje, sin atribuirles especies ni una estación concreta. La comprobación final compara los grupos con al menos dos retornos reservados a menos de 2,25 m.

| Forma representada | Grupos | Con control | Altura mediana dibujada | Diferencia absoluta mediana |
| --- | ---: | ---: | ---: | ---: |
| Árbol de ribera | 155 | 155 | 5,90 m | 33,0 cm |
| Carrizal | 615 | 611 | 2,65 m | 24,5 cm |
| Matorral | 1.210 | 1.171 | 2,80 m | 24,0 cm |
| Herbáceas | 954 | 797 | 0,50 m | 11,5 cm |

Los 2.934 grupos sustituyen a los anteriores dentro de los polígonos, manteniendo el dibujo aguas arriba. Se reutilizan las geometrías, materiales y niveles de detalle. La triangulación de la escena completa baja en 137.416 triángulos en Atlas, 139.819 en el perfil de 9 m y 138.076 en el Simulador. En la vista de la restinga con el detalle bajo, las instancias del Simulador pasan de 327.398 a 285.720 triángulos. Son recuentos de geometría, sin medir fotogramas por segundo ni consumo de batería.

El Atlas coloca las raíces en sus caras visibles. En el Simulador se invierte el marco de registro de la visita, anclado unos tres kilómetros río arriba. Se evalúa la cara de 4 m que pasa bajo cada raíz. La diferencia numérica máxima entre la posición exportada y esa superficie es inferior a 0,1 mm. Esta comprobación mide el ajuste informático entre mallas. La precisión del levantamiento y los cambios de vegetación entre vuelos siguen limitando la fidelidad al terreno real.

## Vista de comprobación

La cámara oblicua mira hacia la confluencia de los senderos del interior desde el sureste. El recorte de 132 m de ancho se centra cerca de E 739.503, N 4.394.768. En las dos vistas se mantienen el encuadre, la luz, la ortofoto PNOA MA © IGN y el grano de suelo del Atlas.

![Distribución anterior en el cruce de caminos del delta](renders/palancia-oblicua-antes-v01.webp)

![Posiciones y alturas de los grupos contrastados con LiDAR e ICV](renders/palancia-oblicua-v01.webp)

Las imágenes proceden de Blender 4.3.2 y Cycles. El corte contiene la malla de terreno de 4 m y las plantas completas de ambos estados. No reproduce la navegación web ni los edificios y el agua que quedan fuera del encuadre. La orientación y las dimensiones son las del Simulador. Se reutilizan las máscaras de hojas del Atlas y se elimina la copia de cada cara de hoja con orden inverso porque Cycles muestra ambos lados.

## Reproducción

Los ajustes del suelo añaden 2.638 bytes a `lonja.bin`. La carga opcional de `palancia.bin` añade 24.440 bytes al abrir el paisaje. Si faltan los datos se conserva la representación previa.

La primera orden funciona sobre la distribución local. Las siguientes necesitan las dos nubes originales verificadas, la caché de índices y la ortofoto de contraste. El generador escribe en la carpeta privada de comprobación. La opción `--dist` permite actualizar ambos binarios tras revisar los resultados.

```powershell
node research/ciudad/delta.mjs
python research/ciudad/cnig.py 739-4395 739-4396
python research/ciudad/desembocadura.py
python research/ciudad/vegetacion_delta.py
node research/ciudad/delta.mjs --referencia --guardar
```


La escena local se genera con estas dos órdenes. El ejecutable de Blender puede indicarse por su ruta completa. La opción `--anterior` representa el estado de referencia. La opción `--guardar` crea el fichero privado y protege las revisiones anteriores.

```powershell
node research/ciudad/delta-blender.mjs
blender -b --factory-startup --disable-autoexec --python-exit-code 1 --python research/ciudad/barrio.py -- palancia --vista oblicua --res 1344 --muestras 22 --webp
```
