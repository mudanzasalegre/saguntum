# Visita 16 · El terreno al pie del portón occidental de Estudiantes

![Ortofoto del tramo y dos perfiles del suelo al pie del portón](../../dist/assets/visitas/castle/fotos/estudiantes-porton-rasante-1m.webp)

El [estudio del portón](visita16-estudiantes-porton-retorno-oeste.md) coloca el umbral **del prototipo**, no el real, a 122,55 m. La fotografía esférica de enero de 2024 citada en ese estudio distingue un rellano a la altura de la puerta, pero no permite cotarlo. Para comprobar si los tres metros de diferencia eran un artefacto de una rejilla gruesa, se volvió a muestrear el mismo transecto con el terreno LiDAR de un metro.

## Resultado

El origen del perfil es el punto medio de la arista occidental de la huella, E 733363,611 / N 4395377,185 (ETRS89, UTM 30N). No es un punto topográfico medido sobre el quicio. El perfil sigue el vector exterior aproximado (-0,9905, -0,1370); los valores son de la celda que contiene cada punto, sin interpolar. Las alturas de la maqueta conservan el [método anterior](visita16-estudiantes-panoramica-2009-y-cotas.md). No se presupone que los terrenos de la maqueta y del ICV procedan de vuelos independientes.

| Distancia desde la huella | Terreno ICV, 1 m | Terreno de la maqueta, 2 m |
| ---: | ---: | ---: |
| 0 m | 119,51 m | 119,50 m |
| 1 m | 119,49 m | — |
| 1,5 m | 119,53 m | — |
| 2 m | 119,35 m | 119,25 m |
| 3 m | 119,00 m | — |
| 4 m | 118,75 m | 118,90 m |
| 5 m | 118,66 m | — |
| 6 m | 118,63 m | 118,56 m |
| 8 m | 118,12 m | — |

Los cuatro puntos comparables difieren en menos de 0,15 m; eso comprueba el comportamiento de ambas mallas en esa línea, no su exactitud física al centímetro. El suelo LiDAR baja unos **1,4 m en 8 m**, pero no muestra un rellano a 122,55 m. A su vez, el modelo de superficies de 5 m mezcla cubierta, bordes y objetos: junto a la línea salta de 124 a 120 m entre las dos celdas que contiene el primer metro. Esa transición no mide un escalón de 4 m. La capa normalizada de alturas de edificios a 2,5 m pasa de 5 a 0 en el mismo tramo; no es una altura sobre el nivel del mar ni la cota de un rellano.

## Fuentes y alcance

- [Terreno de 2015, ICV, malla 1 m, hoja 0668](https://dadesobertes.gva.es/es/dataset/modelo-digital-del-terreno-mdt-de-lidar-de-1-metro-de-resolucion-de-la-provincia-de-valenc-2015) ([GeoTIFF de origen](https://descargas.icv.gva.es/dcd/03_mde/02_mdt/2015_PVAL_0100/01_Malla/01_25830_01_Hoja_CV50_03_TIF/030201_MDT_2015PVAL0100_25830_01_Hoja_CV50_0668.tif)). Altitudes ortométricas de la clase suelo y líneas de rotura; puede omitir superficies construidas o cubiertas.
- [Superficies IDEE, consulta de cobertura](https://wcs-mds.idee.es/mds?service=WCS&version=2.0.1&request=GetCapabilities), mds05 y mdsn_e025, recorte E 733333–733398 / N 4395353–4395415; devuelven 13 × 12 y 26 × 25 píxeles. El servicio identifica ambos productos con la primera cobertura LiDAR; no representan las obras de 2026. La resolución efectiva del segundo es de unos 2,5 m.
- [Ortofoto ICV 2025, 15 cm](https://datos.gob.es/es/catalogo/a10002983-ortofoto-de-2025-de-la-provincia-de-valencia-en-rgbi-y-de-15-cm-de-resolucion). © Institut Cartogràfic Valencià / Generalitat Valenciana, [CC BY](https://opendefinition.org/licenses/cc-by/). Se ha recortado y anotado la ortofoto; EPSG:25830, límites E 733337–733392 / N 4395357–4395408. No se copian otras fotografías.

**Decisión:** conservar el estudio separado. La geometría de cubierta, portón, escalera, terreno y ruta no cambia. Para integrar el portón hace falta una sección de obra ejecutada o dos medidas tomadas en el mismo lugar: el rellano/umbral y su encuentro con el terreno exterior. No se traslada la sección de la torre de acceso al pabellón del portón.
