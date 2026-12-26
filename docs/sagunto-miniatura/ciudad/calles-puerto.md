# El suelo del Puerto de Sagunto

El pavimento de proximidad se apoya en los ejes existentes de OpenStreetMap, las fachadas catastrales y los cambios de cota que detecta el vuelo LiDAR. Los dos visores comparten los contornos. Cada uno los ajusta a su propio terreno.

## Alcance del levantamiento

El lote incorpora partes de 256 calles, repartidas en 1.006 tramos de red de 456 vías OSM y 217 celdas de 160 m de lado. Se conservan las avenidas detalladas, los jardines, la señalización y el mobiliario que ya tenía cada celda. La reserva de cada visita incluye la envolvente de sus paradas y un margen exterior. En el litoral se mantienen aparte la Lonja y la desembocadura.

| Superficie | Metros cuadrados de planta |
| --- | ---: |
| Calzada y bandas laterales de estacionamiento | 456.624 |
| Aceras de baldosa gris, crema o rojiza | 200.435 |
| Bordillo | 13.432 |
| Superficies rebajadas | 1.483 |
| Tierra en alcorques | 367 |

La superficie conjunta medida tras la compresión es de **672.340 m²**. Las marcas blancas se dibujan encima de la calzada y se excluyen de la suma. El recuento incluye 368 pasos con marcas, 283 puntos con al menos un rebaje y 265 alcorques. Un cruce puede tener un único borde observado. El resultado representa tramos y lados de calles con evidencia suficiente, por lo que algunas vías conservan su representación anterior en parte del recorrido.

## De los datos al bordillo

1. Se delimita el área en ETRS89 / UTM 30N. La coordenada local X es el Este menos 730.000 y Z es 4.395.000 menos el Norte. Las alturas de referencia son ortométricas.
2. En los tramos aptos se toman secciones aproximadamente cada 14,5 m. Se ajusta el peralte local a retornos de suelo de clase 2 y se buscan escalones laterales cada 20 cm. El ajuste distingue el desnivel de la pendiente longitudinal y transversal.
3. Las celdas espaciales de 65 cm se reparten entre ajuste, aceptación y comprobación con el mismo criterio reproducible que las cubiertas. Un escalón aceptado tiene un salto ajustado entre 6 y 24,4 cm y puntos a ambos lados. Se descartan los que caen dentro de una construcción, carecen de apoyo exterior o se confunden con vegetación baja.
4. Se interpola la línea entre secciones próximas. En los cruces identificados, una transición de anchura que supere 1,9 m se ajusta al encuentro con las bandas de aparcamiento. La cara exterior se recorta contra las parcelas, el viario anterior y las reservas de las visitas. Las zonas de paso conservan las aberturas de las calles transversales.
5. Cada alcorque parte de un máximo de copa del MDSnV o de un grupo recogido en la [segunda pasada de LiDAR](calles-y-arbolado.md). Se comprueba que en su entorno haya retornos de vegetación alta, señal espectral compatible, suelo y espacio libre dentro de la acera. La abertura cuadrada es una interpretación de la ubicación de la copa. No se conoce la sección de cada alcorque ni la especie.
6. Las caras se forman a partir de un grafo común de aristas, cuantizado en centímetros. Se revisan los huecos con el triangulador del visor y se conserva la orientación de todas las aristas. La escala de 1 cm es una resolución de almacenamiento.

En los tramos que aportan geometría se conservaron 4.581 observaciones laterales. El salto mediano ajustado fue **10,3 cm**. En 4.139 observaciones había al menos tres retornos por lado en la parte reservada para la comprobación. En 3.998 de ellas se midió un desnivel superior a 4 cm en esa parte, un 96,6 %. El resto incluye 141 resultados que no vuelven a superar el umbral y 442 observaciones sin suficientes retornos independientes. Las ventanas contiguas pueden compartir puntos y las observaciones describen escalones locales. Estos porcentajes no certifican la precisión de cada metro de acera.

## Aspecto y límites

El visor conserva la pauta de materiales existente. La baldosa se elige con ayuda del color de los retornos de suelo. En sombra y sin señal cromática clara se usa un acabado neutro. Las juntas de la baldosa, el grano del asfalto y el tono de los bordillos son acabados representativos. El modelo no permite identificar la baldosa comercial de un portal ni deducir si una ruta es accesible.

El levantamiento no fija la posición de vehículos, peatones o elementos móviles. El lateral entre el carril de circulación y el bordillo incluye las bandas de estacionamiento donde las hay. En las comparaciones de geometría se pueden ver vacías.

## Fuentes de comprobación

- [LiDAR, tercera cobertura del PNOA](https://centrodedescargas.cnig.es/CentroDescargas/catalogo.do?Serie=LIDA3). LiDAR-PNOA-cob3 2023 / SCNE, CC BY 4.0. El [inventario del proyecto](../../../research/blender/lidar-cnig.json) guarda los enlaces y las huellas SHA256 de cada tesela. Las secciones del Puerto se apoyan en vuelos de agosto de 2023.
- [OpenStreetMap y sus colaboradores](https://www.openstreetmap.org/copyright), ODbL. La red de partida procede de los ficheros locales de red del Atlas. Se conservaron los identificadores, las coordenadas y los sentidos de circulación. Las construcciones proceden de las huellas del Atlas basadas en la [Dirección General del Catastro](https://www.catastro.hacienda.gob.es/webinspire/index.html).
- El [plano 25 de ejes peatonales del Plan de Movilidad Urbana Sostenible](https://aytosagunto.es/media/tw5nuuox/1-pmus-sagunto-documento-diagnostico.pdf#page=107) del Ayuntamiento de Sagunto distingue aceras por encima y por debajo de 1,5 m y corredores con mediana. Se usó como control del tipo de vía. El documento es de 2016, modificado en 2017, y el plano tiene escala 1 a 20.000.
- Ortofoto de 2025 de la Generalitat Valenciana, Institut Cartogràfic Valencià, CC BY 4.0. Se compararon el [tramo de Periodista Azzati](https://terramapas.icv.gva.es/0202_2025PVAL0015?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&SRS=EPSG%3A25830&BBOX=737820%2C4394220%2C738000%2C4394370&WIDTH=900&HEIGHT=750&LAYERS=2025PVAL0015_RGB&STYLES=&FORMAT=image%2Fjpeg) y ambos extremos del carrer Vent d’Arbonés, [norte](https://terramapas.icv.gva.es/0202_2025PVAL0015?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&SRS=EPSG%3A25830&BBOX=738540%2C4394853%2C738654%2C4394946&WIDTH=760&HEIGHT=620&LAYERS=2025PVAL0015_RGB&STYLES=&FORMAT=image%2Fjpeg) y [sur](https://terramapas.icv.gva.es/0202_2025PVAL0015?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&SRS=EPSG%3A25830&BBOX=738472%2C4394706%2C738574%2C4394793&WIDTH=680&HEIGHT=580&LAYERS=2025PVAL0015_RGB&STYLES=&FORMAT=image%2Fjpeg). Dos pasos de esta calle y uno de Vent de Mestral se situaron por lectura visual de esa ortofoto a 15 cm por píxel. Las [observaciones](../../../research/ciudad/observaciones-calles.json) permiten repetir la comprobación.
- El acabado de calzada se compara con [Asphalt 04 de Poly Haven](https://polyhaven.com/a/asphalt_04), fotografía de Sergej Majboroda y procesado de Jenelle van Heerden bajo CC0. La muestra sirve para medir el contraste y la correlación espacial del árido. La textura de proximidad se genera en el propio visor.

## Comprobaciones repetibles

Desde la raíz del proyecto y con Node se puede comprobar el paquete local sin conexión a la red.

~~~powershell
node research/ciudad/calles.mjs puerto
node research/ciudad/acabado.mjs
~~~

Con las nubes del inventario y los paquetes Python del proyecto se puede rehacer el cálculo. La primera orden comprueba los ficheros originales y prepara la caché local. La compilación genera por defecto una copia dentro del área de pruebas. Para generar el paquete de distribución con todos los alcorques, sigue el [procedimiento de las dos pasadas](calles-y-arbolado.md#reproducción).

~~~powershell
python research/ciudad/cnig.py
python research/ciudad/vias.py puerto --processes 4
python research/ciudad/pavimentos.py puerto --rebuild
python research/ciudad/control-vias.py puerto --local
~~~

La comparación vectorial del primer lote da cero metros cuadrados de intersección con edificios, pavimentos detallados anteriores y reservas de visitas. El área común entre dos materiales de suelo nuevos queda por debajo de 0,001 m². En 8.282,57 m de borde compartido entre celdas aparecen 2,82 m acumulados de intervalos no coincidentes. En ese borde puede verse la representación de base. La prueba de dibujo revisa las mallas del Simulador y del Atlas en dos densidades, así como la conservación de los registros de mobiliario y agua.
