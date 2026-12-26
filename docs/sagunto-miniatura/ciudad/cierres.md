# Tapias junto al viario y cambios de rasante

Un alzado de calle reúne los edificios y los límites de los espacios abiertos. Entre dos fachadas puede haber un solar, un jardín o un patio con muro bajo y reja. El trazado de esos cierres se ha comprobado con dos levantamientos públicos.

- La [cartografía oficial CV05 de la Generalitat Valenciana](https://dadesobertes.gva.es/dataset/cartografia-oficial-de-la-comunitat-valenciana-a-escala-1-5-000-del-institut-cartografic-valenc5) aporta la línea. Escala 1∶5.000, precisión planimétrica declarada de 1 m y altimétrica de 1,25 m. Capa ConstruccionesLinealesBCV05 del [servicio WFS del Institut Cartogràfic Valencià](https://terramapas.icv.gva.es/0101_BCV05?request=GetCapabilities&service=WFS), CC BY 4.0 Generalitat. Se han usado los [códigos de construcción lineal, p. 26](https://contrataciondelestado.es/wps/wcm/connect/PLACE_es/Site/area/docAccCmpnt?DocumentIdParam=d32153b6-b11b-45e6-87ee-08c7a08ee98c&cmpntname=GetDocumentsById&source=library&srv=cmpnt#page=26) CON41 de muro o tapia y CON39 de contención. No se asigna la misma fecha a todos los segmentos. La serie procede de vuelos entre 2005 y 2022.
- Los perfiles proceden del [LiDAR, tercera cobertura del PNOA](https://centrodedescargas.cnig.es/CentroDescargas/catalogo.do?Serie=LIDA3), LiDAR-PNOA-cob3 2023 / SCNE, CC BY 4.0. Las [teselas](../../../research/blender/lidar-cnig.json) están en coordenadas ETRS89 / UTM 30N y alturas ortométricas. El trabajo representa los elementos visibles en estas fechas.
- Los accesos y la separación respecto a la calzada se contrastan con [OpenStreetMap y sus colaboradores](https://www.openstreetmap.org/copyright), ODbL, la cartografía de la [Dirección General del Catastro](https://www.catastro.hacienda.gob.es/webinspire/index.html) y las superficies de calle de la segunda pasada.

## Alcance

| Área | Líneas CV05 con algún tramo añadido | Tramos | Longitud reconstruida | Con segundo nivel |
| --- | ---: | ---: | ---: | ---: |
| Puerto | 90 | 119 | 2.242 m | 10 |
| Sagunto | 48 | 58 | 1.132 m | 9 |
| Almardà | 156 | 179 | 3.001 m | 5 |

Los 356 tramos se cortan en 405 fragmentos para las 188 celdas que los contienen. La anchura, los remates de coronación y el dibujo de las barras se interpretan. Se conserva la alineación medida y se distinguen los niveles bajos y altos donde la nube ofrece dos bandas. El filtro omite los elementos sin respaldo suficiente, las murallas históricas, las alambradas aisladas y los frentes ya modelados.

## Cómo se eligen los perfiles

1. Cada alineación se divide en tramos rectos de hasta 84 m. A ambos lados de la línea se estudia una franja de aproximadamente un metro. Las cotas del suelo se obtienen de la clase 2. El filtro reduce la presencia de vegetación fotosintética con las bandas roja e infrarroja. Una clase de la nube por sí sola resulta insuficiente para distinguir un muro.
2. En la partición de ajuste se busca una concentración lineal en posición y altura. Se compara con los retornos de ambos lados para evitar confundir una superficie ancha con la coronación de la tapia. La partición de aceptación debe repetir el nivel y la posición. Se dejan abiertos los huecos sin evidencia y se limitan los extremos a las proximidades del viario.
3. Los ejes se recortan por las fachadas, las aceras, los alcorques, los fustes, los caminos, la vía férrea y las áreas de visita. Los huecos bajo los edificios y los apoyos de cada visita permanecen fuera del cálculo. El desvío de los extremos cuantizados respecto al trazado CV05 no supera 0,60 m.
4. La interfaz dibuja el muro a la vez que la superficie de su calle. Bajo las caras visibles se prolonga la cimentación para absorber las diferencias locales entre la rejilla compacta y el relieve. El Simulador comprueba el cruce del avatar con cada plano de cierre. En modo compacto se simplifican la coronación y los barrotes.

## Ayuda de la nube y límites de la comprobación

Las bandas se apoyan en 4.732 retornos de ajuste y 1.680 de aceptación. En la franja de control hay 2.120 retornos de diferentes cotas. De ellos, 1.689 están a 40 cm o menos del nivel del cuerpo inferior. La separación entre el zócalo y la parte alta de una reja también aparece en las discrepancias. Se incluyen en los cálculos los ecos que corresponden a alturas diferentes.

| Zona | Retornos de control | Mediana de discrepancia absoluta con el cuerpo inferior | Percentil 90 |
| --- | ---: | ---: | ---: |
| Puerto | 736 | 0,10 m | 1,16 m |
| Sagunto | 413 | 0,13 m | 1,20 m |
| Almardà | 971 | 0,07 m | 0,90 m |

Estas cifras permiten evaluar la dispersión de los retornos alrededor del perfil interpretado. El percentil 90 incorpora otras superficies elevadas en la franja, de modo que subsiste incertidumbre sobre la tipología y la altura de algunos tramos.

## Vent d’Arbonés

![Vista desde el paso de peatones con el muro bajo, la reja y la acera ajustada.](renders/arbones-paso-v02.webp)

Cámara a 1,63 m sobre el paso, en el mismo emplazamiento que en la [fase de aceras y arbolado](calles-y-arbolado.md). El encuadre se ha calculado con Blender 4.3.2 y Cycles a partir de las caras del visor. Muestra un recorte de 278 m de lado. Al fondo se ve el límite del recorte. La iluminación y los materiales del render se prepararon para observar el zócalo y su encuentro con el suelo.

En el ángulo de la pista se utilizó el tramo de 58,94 m de la línea 4322388. Se contrastó con la [ortofoto ICV de 2025 a 15 cm](https://terramapas.icv.gva.es/0202_2025PVAL0015?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&SRS=EPSG%3A25830&BBOX=738540%2C4394853%2C738654%2C4394946&WIDTH=760&HEIGHT=620&LAYERS=2025PVAL0015_RGB&STYLES=&FORMAT=image%2Fjpeg), CC BY 4.0 Generalitat, y con la [tesela 738-4395 del CNIG](https://centrodedescargas.cnig.es/CentroDescargas/detalleArchivo?sec=12582472). Entre las copas se leen dos niveles. Se estimó un murete de 89 cm con un remate abierto hasta 2,73 m. Para reconocer el nivel alto se compararon ventanas del mismo cierre a lo largo de los 154 m de su alineación. Bajo la arboleda se conservó la continuidad del tramo de la pista respaldada por la cartografía y la ortofoto. Los accesos al sur se dejaron fuera.

La cara exterior de la acera, antes interpolada, invadía la pista hasta 42 cm en el extremo. El recorte de 4,47 m² conserva las franjas de paso y permite ver el encuentro de la acera y la tapia. Se contrasta el estado de 2023 y 2025, anterior a las [mejoras municipales de los patios escolares anunciadas en 2026](https://aytosagunto.es/es/actualidad/2026-08-27-el-ayuntamiento-de-sagunto-impulsa-la-renaturalizacion-de-los-patios-escolares-y-otras-mejoras-en-los-colegios-publicos/).

## Comprobaciones

La prueba recorre los apoyos cada diez centímetros en los dos visores y las dos densidades. En la ejecución de control se realizaron 550.248 mediciones. La prolongación vertical queda al menos 25 cm bajo la cota consultada incluso en la zona de mayor diferencia. El pico añadido dentro de una ventana de nueve celdas fue de 4.170 triángulos en escritorio y de 2.054 en compacto. Los tres archivos de calles crecen en conjunto 5.799 bytes.

~~~powershell
node research/ciudad/cierres.mjs --guardar
node research/ciudad/flujo-cierres.mjs
~~~

Con las nubes locales ya indexadas, la segunda pasada de calles y el servicio WFS público se pueden regenerar las alineaciones. La primera orden conserva en la carpeta de pruebas local el resultado de las tres consultas públicas y sus huellas. Se reutilizan al repetir el cálculo.

~~~powershell
python research/ciudad/frentes.py --processes 3 --rebuild
python research/ciudad/cierres.py
python research/ciudad/control-cierres.py
~~~
