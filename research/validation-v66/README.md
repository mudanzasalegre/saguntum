# El Refectorio, la Torre de la Moneda y el paso de San Fernando

La parada 17 abre una vista de conjunto del recinto entre el Antiquarium y la plaza de Armas. «Mirar bajo el arco» acerca la cámara al paso. La parada 18 permite rodear la Torre de la Moneda y comparar su frente con la fotografía tomada desde poniente. La numeración del itinerario incorpora la nueva parada y los enlaces de las anteriores siguen resolviendo por su identificador.

## Cómo se documentó la escena

| Elemento | Evidencia empleada | Decisión de modelado |
| --- | --- | --- |
| Planta y cambios históricos | [Planta general de Antonio Almagro, 1:1000](https://www.academiacolecciones.com/arquitectura/inventario.php?id=AA-013_01), [alzados del castillo](https://www.academiacolecciones.com/arquitectura/inventario.php?id=AA-013_11), [Plano de Murviedro, 1806–1820](https://bivaldi.gva.es/es/consulta/registro.cmd?id=9773) y [documentación militar del Archivo Municipal](https://aytosagunto.es/es/ayuntamiento/areas-y-servicios/archivo-municipal/documentos-digitalizados/intervenciones-en-el-castillo-s-xix/) | La cartografía histórica da contexto a las transformaciones del recinto. El pie de los muros y los quiebros que ve el visitante siguen la planta contemporánea. |
| Torre y lienzo de enlace | [Moliner et al., restauración del sector 1](https://academiadelpartal.es/pdf/revistas/6/n6_191.pdf#page=3), [Plan Director](https://aytosagunto.es/media/b1qd4rn2/plan-director-del-castillo_-web.pdf) y [fotografía exterior de Simon Burchell](https://commons.wikimedia.org/wiki/File:Castillo_de_Sagunto_086.jpg) | Frente semicircular sobre base cuadrangular, piezas de tamaños distintos, entronque con el retorno sur y pequeñas aberturas bajo la coronación del lienzo restaurado. |
| Lienzo norte y puerta secundaria | [Carruana y Civera, ARSE 34, pp. 18–19](https://www.centroarqueologicosaguntino.es/uploads/descargas/545_17%20El%20critograma%20de%20la%20porta%20nord%20de%20la%20placa%20del%20refectori%20del%20castell%20de%20Sagunt%2034.pdf#page=2) y [panorámica del adarve](https://commons.wikimedia.org/wiki/File:Castell_de_Sagunt_Porta_Almenara_i_Porta_de_Sant_Ferran_01.jpg) | Cara exterior con sillares reaprovechados. Paso adintelado de 1,75 × 2,50 m, dintel fisurado y hornacina. En la cara interior, tres tramos cortos de escalera enlazan cuatro niveles de adarve con merlones perforados. |
| Paso principal | Fotografías de Mike1979 Russia desde [Armas](https://commons.wikimedia.org/wiki/File:Castell_de_Sagunt_Porta_de_Sant_Ferran_01.jpg) y [San Fernando](https://commons.wikimedia.org/wiki/File:Castell_de_Sagunt_Porta_de_Sant_Ferran_02.jpg) | Rosca rebajada de ladrillo, jambas, muro almenado, garita sobre el saliente y paso libre a través de la geometría. Las medidas de la puerta secundaria sólo se aplican a esa puerta. |
| Patio, nave y ladera | [Ortofoto IGN con su extensión y petición reproducible](../../dist/assets/data/castle-refectorio-pnoa.json), [MDT LiDAR 2015 del ICV](https://dadesobertes.gva.es/dataset/modelo-digital-del-terreno-mdt-de-lidar-de-1-metro-de-resolucion-de-la-provincia-de-valenc-2015), [campaña fotogramétrica, figs. 7–8](https://riunet.upv.es/server/api/core/bitstreams/be75bcef-e0c5-40b7-a0ee-07a2003e9627/content) | Patio elevado, nave oriental de planta quebrada y cubierta baja, restos discontinuos, piedra dispersa y roca en el talud sur. El terreno y el camino enlazan con las visitas contiguas. |
| Cisternas | [M. Civera, Les cisternes del Castell de Sagunt](https://centroarqueologicosaguntino.es/wp-content/uploads/2018/09/339_010_les_cisternes_del_castell.pdf) | La ficha de la torre explica las dos cisternas y sus medidas publicadas. La escena presenta los restos visibles en superficie. |

El relieve utiliza una ventana de 128 × 97 muestras derivada de la hoja 0668 del MDT de 1 m. Los parámetros de reproyección y las coordenadas están en [el fichero de cotas](../../dist/js/castle-refectorio-dem.js). La alineación combina la ortofoto con las trazas de OpenStreetMap. En muros altos, el borde superior de la ortofoto puede aparecer desplazado respecto de la base. El color de las fábricas, las alturas del arco y de la torre, cada sillar, la cubierta y el reparto de piedra y vegetación son aproximaciones fotográficas.

Las tres fotografías del paso y del adarve son de Mike1979 Russia, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). La vista de la torre es de Simon Burchell, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Las copias locales se han redimensionado y convertido a WebP. El detalle del adarve es un recorte. La galería enlaza cada fotografía original. La ortofoto está acreditada al IGN y el MDT al ICV/SCNE.

## Comprobación reproducible

Ejecutar desde la raíz del repositorio con las dependencias del proyecto disponibles.

```sh
node research/validation-v66/refectorio.mjs
node research/validation-v65/west.mjs
node research/validation-v62/antiquarium.mjs
node research/validation-v54/export-castle-cameras.mjs --check --stops=puerta-san-fernando,torre-moneda
```

La prueba del sector comprueba el paso principal en ambos sentidos con el colisionador del simulador y con rayos a tres alturas. Revisa los encuadres contra el terreno, las puertas, las escaleras, el desnivel del patio, las referencias de las fotografías y la selección de cada parada en el plano. Para inspeccionar las cuatro vistas con Cycles en CPU se pueden exportar las mallas del Atlas.

```sh
node research/validation-v54/export-castle-geometry.mjs --cameras research/validation-v66/cameras.mjs --out /tmp/refectorio.json.gz
blender -b -P research/validation-v54/render_castle.py -- --input /tmp/refectorio.json.gz --output /tmp/refectorio-vistas --samples 12
```

[Ver las cuatro vistas de inspección](vistas.jpg). El encuadre y la geometría proceden de la aplicación. La iluminación utiliza Cycles.

## Tamaño de la publicación

La distribución utiliza Three.js 0.180.0. Para alojar las nuevas ortofotos y las cuatro fotografías dentro del límite de publicación, el módulo compartido `dist/assets/vendor/three.core.js` compacta los espacios y comentarios del original con esbuild 0.25.12. Mantiene el aviso MIT y los nombres de símbolos. El original `package/build/three.core.js` del paquete npm tiene SHA-256 `eb077d2417f61d3e6d9264c317cabc4ea35769ed6b0ab533067292a550784c20`. Los ajustes de transformación son `minifyWhitespace: true`, `legalComments: 'inline'`, `target: 'esnext'` y `charset: 'utf8'`.
