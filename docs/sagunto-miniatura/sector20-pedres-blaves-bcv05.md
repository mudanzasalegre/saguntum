# Sector 20 · Pedres Blaves y Crist Rei 43 en la serie BCV05

## Pedres Blaves: los dos muros dejan libre la entrada de la escalera

![Ortofoto de 2025 y dos líneas de muro en la embocadura de Plaça Pedres Blaves](sector20-pedres-blaves-bcv05.webp)

La [BCV05 del Institut Cartogràfic Valencià, CC BY](https://datos.gob.es/es/catalogo/a10002983-cartografia-oficial-de-la-comunitat-valenciana-a-escala-1-5-000-del-institut-cartografic-valencia) registra dos trazas CON39 (muro de contención), **561809 al oeste y 561808 al este**. Sus vueltas acaban a lados opuestos del enlace peatonal ICV 12040724. La separación en planta entre las vueltas, ≈3,6–3,8 m según el par de vértices, no mide el ancho libre de peldaños ni de un rellano. En la ortofoto se reconoce la misma embocadura en el lado de Plaça Pedres Blaves, al norte; no trasladar esas dos líneas al tramo alto hacia Crist Rei, al sur. Al lado del primer tramo también hay líneas CON41 separadas del eje; no certifican altura ni continuidad de una barandilla.

| BCV05 | Longitud planimétrica total | Distancia al anclaje norte del eje (E 732732,50 / N 4395789,35) |
| --- | ---: | ---: |
| 561809, muro occidental | 14,49 m | 2,14 m |
| 561808, muro oriental (prolongación por la calle) | 78,91 m | 1,50 m |

Contraste de la traza sobre [ICV 2025, RGB 15 cm, CC BY](https://datos.gob.es/es/catalogo/a10002983-ortofoto-de-2025-de-la-provincia-de-valencia-en-rgbi-y-de-15-cm-de-resolucion), WMS `0202_2025PVAL0015`, capa `2025PVAL0015_RGB`, E 732707–732761 / N 4395734–4395800. El eje rosa es una unión de tres anclajes para lectura, no una anchura o geometría nueva. Conservar el acceso y no unir los muros como barrera. Falta coronación, terreno a ambos lados y fotografía actual del extremo superior: no se añaden mallas ni se cambia la navegación. Véanse la [evidencia a pie del tramo bajo](sector20-pedres-blaves.md) y los [enlaces hacia Crist Rei](sector20-crist-rei-enlaces.md).

## Crist Rei 43: el WFS no resuelve los cuerpos de cubierta

El [WFS público](https://terramapas.icv.gva.es/0101_BCV05?service=WFS&request=GetCapabilities) devuelve 29 objetos lineales, 7 edificios y 1 punto de cota en la consulta E 732640–732760 / N 4395695–4395810 (objetos intersectados, no necesariamente recortados). En `ms:EdificacionesBCV05`, `1262130` es un CON03 que agrupa el frente de la manzana: su límite está a 0,34 m del portal 43, pero no separa sus tres cuerpos. No apareció CON08 en `ms:ConstruccionesLinealesBCV05` para ese recuadro. La salida GML anuncia dos dimensiones y la salida GPKG también es 2D. La fecha de edición del polígono no equivale a la de vuelo. El recorte 3D del portal no se pudo recuperar, así que **no hay una cota nueva** que confirme o invalide los [valores históricos del 43](sector20-crist-rei-tramo-39-47.md).

Reproducción: WFS 2.0.0, `GetFeature`, `SRSNAME=EPSG:25830`, `BBOX=732640,4395695,732760,4395810,EPSG:25830`, capas `ms:ConstruccionesLinealesBCV05`, `ms:EdificacionesBCV05`, `ms:PuntosCotaBCV05`. El [modelo oficial, pp. 5–6](https://contrataciondelestado.es/wps/wcm/connect/PLACE_es/Site/area/docAccCmpnt?DocumentIdParam=d32153b6-b11b-45e6-87ee-08c7a08ee98c&cmpntname=GetDocumentsById&source=library&srv=cmpnt#page=5) distingue coronación de muro o edificio y rasante de calle/acera. Si se obtiene la edición 3D, conservar esa distinción también en el modelo.
