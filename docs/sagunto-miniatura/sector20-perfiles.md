# Sector 20: control de terreno en Gilet y Santa Anna

Comprobación de **cotas de terreno**, no prueba de revestimientos, peldaños, fachadas ni cierre del sector. Se extrae exactamente el mismo eje y tramos que la rama usa en la maqueta. No se reemplaza el terreno.

| Recorrido | IGN 5 m menos escena | ICV 1 m (vuelo 2015) menos escena |
|---|---:|---:|
| Eje OSM 22922669 (Gilet), 33 muestras cada 10 m y extremos, 310,03 m en total | Mediana +0,01 m; −0,84 a +0,75 m | Mediana −0,06 m; −0,41 a +0,34 m |
| Otros seis trazos de escalera, 19 muestras cada 5 m y extremos | −0,48 a +0,57 m | −1,06 a +0,29 m |
| Escalera 1421545163, cuatro registros en dos tramos | −0,40 a +0,02 m | −0,60 a +0,24 m |

En Gilet no se ve un desfase general de rasante que justifique sustituir toda la calle. En la pequeña escalera 1421545163, el modelo baja aproximadamente 0,42 m entre extremos; el recorte de 2015 baja 1,09 m entre esas mismas celdas y el de 5 m no distingue la caída (55 m en los cuatro puntos). El punto de costura compartido da 55,22 m en escena, 55,00 m en IGN y 54,62 m en ICV. Es una discrepancia localizada que merece foto y un terreno más reciente: ni una celda de 1 m ni el dato de 2015 acreditan los peldaños actuales. El modelo comparado es el **relieve base**, sin sumar la altura de la malla de calle, sus offsets ni las correcciones de cimentación del Atlas.

## Hort d’Ais: no corregir alturas desde un píxel de borde

El [parcelario de la rama](../../dist/assets/territory/b/6_-2.json) conserva `3160210YJ3936A_part25-0` (21,4 m) y `part22-0` (10,6 m), con la misma etiqueta de ocho niveles. En la rejilla de 5 m solo hay dos centros dentro de cada huella y **ninguna celda íntegramente dentro**, según el control de sus cuatro esquinas; ninguno pasa tampoco el margen conservador de 3,54 m. Los centros interiores más alejados del borde quedan respectivamente a 0,42 m y 1,25 m. Por eso no se toma del MDS de 5 m una nueva altura de tejado; puede recoger borde, ladera o la parte vecina. En el siguiente contraste, usar MDS fino, ocultar los bordes y patios, y medir el terreno a ambos lados de cada pieza.

## Repetición y fuentes

- [Servicio WCS del MDT de IGN/CNIG](https://www.idee.es/csw-codsi-idee/srv/api/records/spaignwcs_mdt), CC BY 4.0, capa `Elevacion25830_5` (MDT05, primera cobertura). Consulta 04/12/2026, BBOX `732480,4395480,733520,4396020`, 208 × 108, EPSG:25830. Para el descarte de alturas de tejados se consultó también `mds05`, WCS `https://wcs-mds.idee.es/mds`, mismo recorte. Modelo de partida: rama en `9832f8570af4732a4341cd81cd2081649d1e53c1`.
- [ICV, MDT LiDAR Valencia 2015 de 1 m](https://datos.gob.es/es/catalogo/a10002983-modelo-digital-del-terreno-mdt-de-lidar-de-1-metro-de-resolucion-de-la-provincia-de-valencia-2015), hoja 0668 `030201_MDT_2015PVAL0100_25830_01_Hoja_CV50_0668.tif`, identificada por la capa `ms:distribucion_descargas` del [WFS de hojas](https://terramapas.icv.gva.es/030201_2015PVAL0100_hojas). Recorte por rangos HTTP con GDAL, mismo BBOX, 1040 × 540, EPSG:25830, NoData −9999. No se distribuye el ráster. Ambas comparaciones usan la celda que contiene el punto, no interpolación para aparentar mayor resolución.
- El [CNIG](https://centrodedescargas.cnig.es/CentroDescargas/novedades) publicó para la Comunitat Valenciana el **MDT50 cm V2** definitivo el 16/11/2026 y el **MDS50 cm V1** provisional el 11/09/2026. **No se usaron en este contraste.** Su [vuelo de tercera cobertura](https://pnoa.ign.es/pnoa-lidar/tercera-cobertura) es anterior a la repavimentación de Gilet de 2025; no certificará los nuevos acabados. Buscar por el recorte anterior con margen en el catálogo, confirmar datum vertical ortométrico y guardar versiones de las teselas antes de restar modelos.

```bash
node research/geospatial/sagunto_sector20_terrain_profile.mjs > puntos.tsv
curl -fLSG 'https://servicios.idee.es/wcs-inspire/mdt' \
  --data 'SERVICE=WCS&VERSION=2.0.1&REQUEST=GetCoverage&COVERAGEID=Elevacion25830_5&SUBSET=x(732480,733520)&SUBSET=y(4395480,4396020)&FORMAT=image/tiff' -o ign5.tif
# Con el GeoTIFF ICV de la hoja localizada por el WFS:
gdal_translate -projwin 732480 4396020 733520 4395480 /ruta/hoja-0668.tif icv2015-1m.tif
python research/geospatial/sample_sagunto_elevation.py puntos.tsv ign5.tif icv2015-1m.tif > perfiles.tsv
```

[Tabla de puntos y cotas](sector20-perfiles.tsv). Respeta el orden de cada arco de datos, no representa autorización de paso.
