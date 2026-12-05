# Hort d’Ais: la costura no basta para tener un paso peatonal

La galería de octubre de 2026 permite comprobar el tipo de planta baja junto al casal. Al contrastar con el modelo aparecen **solapes entre el eje peatonal y varias partes catastrales dibujadas como sólidas**. Esta ficha no abre el paso en el Simulador ni altera la altura de los edificios.

![Carrer Hort d’Ais: eje en cian, costura 20/21 en amarillo y portales ICV](hort-ais-icv.jpg)

## Qué se ha podido localizar

- La [Federació Junta Fallera](https://fjfs.es/arxiu/ac-falla-la-palmera/) sitúa el casal en Hort d’Ais 4 y el monumento fallero en **Plaça del Pi**: son dos puntos distintos. El [registro municipal de asociaciones](https://aytosagunto.es/media/hwygnmzn/r-asociaciones-municipal-festives.pdf) precisa 4 B. El portal 4 del ICV (id `1000881`, E 733018,95 / N 4395799,88) está en el **sector 21**; el portal 1 y el 5 quedan al oeste de E 733000, en el 20. El punto 4 cae en el borde de `cat-3160210YJ3936A_part23-0`, pero el callejero no fija en cuál de sus caras está la puerta del 4 B ni el centro del escenario.
- Se revisaron las 17 imágenes de la [galería de El Periódico de Aquí](https://www.elperiodicodeaqui.com/valencia/camp/falla-palmera-sagunt-cierra-su-semana-cultural-con-lleno-publico-dos-reconocimientos-cultura-local_100123146_102.html) y las 10 imágenes de la [federación](https://fjfs.es/la-falla-la-palmera-de-sagunt-baja-el-telon-de-su-espectaculo-con-exito-de-afluencia/). La [toma abierta de la federación](https://fjfs.es/wp-content/uploads/2026/11/WhatsApp-Image-2026-10-30-at-10.53.39-_1.webp) muestra el rótulo de La Palmera a la izquierda, soportales con pilares claros de sección cuadrada, barandillas oscuras en el piso superior, pavimento continuo con juntas y palmeras. La [vista opuesta](https://fjfs.es/wp-content/uploads/2026/11/WhatsApp-Image-2026-10-30-at-10.53.39.webp) muestra persianas oscuras en huecos de la planta baja y revoco claro al otro lado de la zona de actuación. Las fotos son referencias, no se incorporan como texturas.
- Son tomas del **circo de apertura**, no de la pasarela solidaria. El [programa](https://www.elperiodicodeaqui.com/valencia/camp/falla-sagunt-prepara-cuatro-dias-espectaculos-musica-solidaridad-esta-es-su-programacion_100122554_102.html) localiza el circo en Hort d’Ais el 22 de octubre de 2026 y la pasarela el 24. Las fechas en los nombres de WhatsApp no son fecha de captura. El rótulo vincula las fotos al entorno del casal; no hay una correspondencia de cada pilar con la planta o con un portal concreto. No generalizar a los cien metros de calle ni modelar vestuario o decoración temporal.

## Diagnóstico geométrico

[OSM 163560116, versión 3](https://www.openstreetmap.org/way/163560116/history) figura como `highway=pedestrian` sin etiqueta de restricción peatonal. En la exportación del Simulador **ambos tramos están marcados `foot:false`**. El generador de red, además de verificar acceso, descarta para la circulación tramos donde la franja del eje toca sólidos catastrales, por lo que cambiar solo ese indicador no despeja la maqueta. La foto de un evento tampoco certifica acceso físico permanente.

| Tramo | Longitud del eje dentro de la parte | Partes de la parcela 3160210YJ3936A |
|---|---:|---|
| `163560116:0` (29,20 m) | 7,96 m; 11,67 m; 0,30 m | 19, 1, 36 respectivamente |
| `163560116:1` (74,92 m) | 25,46 m; 42,76 m | 35 y 36 respectivamente |

Es longitud de intersección **en planta**, no ancho de paso ni gálibo, ni significa que deban quitarse esas piezas completas. Las partes pueden representar niveles superpuestos o zonas por encima de un soportal. El plano urbanístico distingue espacio libre con aparcamiento por debajo; no asigna automáticamente una abertura a esas huellas. Antes de abrirlo en el modelo, verificar dónde empieza y termina el soportal, separar pilares y techo del volumen encima, y probar colisiones, ruta peatonal y sombras en ambos tramos. Mantener el camino sin tráfico motorizado.

## Comprobación en Atlas (antes de intervenir)

![Dos encuadres locales frente a los volúmenes opacos de la maqueta](hort-ais-atlas-base.jpg)

Atlas local, ruta `/#salvador` utilizada solo para cargar la capa urbana; Chromium/WebGL, sin error de página. Ojos de prueba dentro del corredor en E 733002 / N 4395826 (izquierda) y E 733003 / N 4395812 (derecha), 1,70 m sobre el terreno de la escena. No reproducen la perspectiva de la foto. Muestran que en esos puntos la línea de vista desemboca en muros opacos, a diferencia del sector de soportal abierto que sí se ve en las fotos. En el Simulador se comprobó aquí la **red y la huella**, no se recorrió la calle. Las capturas son referencia para verificar la futura reparación, no un render corregido.

## Cruce con la planta general oficial de Catastro

El 04/12/2026 se descargó el FXCC de planta general desde el [visor de la parcela 3160210YJ3936A](https://www1.sedecatastro.gob.es/Cartografia/mapa.aspx?refcat=3160210YJ3936A), en «Más información de la parcela». La Sede muestra además una fotografía exterior de la parcela, sin fecha de toma visible; no se usa para fijar el portal ni el estado de 2026. En ese panel no se ofreció PDF/FXCC por plantas. No se consultaron planos de viviendas ni se adjunta el archivo original.

Al poligonizar las líneas `PG-LI`/`PG-LP` del DXF y cruzarlas con los rótulos `PG-AA`, salen 36 caras etiquetadas. Se confirma que los solapes del eje no son un error de desplazamiento entre mapas: las partes 1, 19, 35 y 36 coinciden con la planta general en **más de 99 %** de intersección sobre unión.

| Partes | Rótulo de la planta general | Alturas que usa hoy la maqueta |
|---|---|---|
| 1, 35 y 36 | I, I, I | 16,0; 16,0; 14,0 m |
| 19 | II | 15,0 m |
| 22 y 25, control de Hort d’Ais | VIII, VIII | 10,6 y 21,4 m |

La [documentación del formato](https://www.catastro.hacienda.gob.es/ayuda/informacion_fxcc.htm) distingue planta general de desglose por plantas. Aquí ningún rótulo de cara contiene `SOP`, `PJE` o `POR`; eso **no descarta** el soportal fotografiado ni ubica su planta y altura. El rótulo I tampoco basta para reemplazar toda la parte por un volumen de tres metros o una losa subterránea. Conservar cotas y acceso actuales hasta comprobar qué partes son el basamento y cuál es el vacío a la altura de paso. El catálogo del [Arxiu Llueca-Juesas](https://censoarchivos.cultura.gob.es/CensoGuia/archivodetail.htm?id=18200) añade un segundo anclaje institucional, Hort d’Ais 2, bajo; no autoriza a asignar a ese portal la foto del casal.

Para repetir la comprobación, ejecutar `python research/geospatial/audit_fxcc_hort_ais.py /ruta/3160210YJ3936A.dxf` con GDAL/OGR. El script solo coteja las huellas y los rótulos de la planta general.

## Repetición

- [ICV, ortofoto 2025, CC BY](https://datos.gob.es/es/catalogo/a10002983-ortofoto-de-2025-de-la-provincia-de-valencia-en-rgbi-y-de-15-cm-de-resolucion), WMS `0202_2025PVAL0015`, RGB, BBOX `732970,4395775,733060,4395895`, 600 × 800, EPSG:25830. Anotada con datos de [callejero ICV](https://datos.gob.es/es/catalogo/a10002983-callejero-digital-normalizado-de-la-comunitat-valenciana) y eje OSM incluido en la rama.
- `python research/geospatial/audit_hort_ais_passage.py` (GDAL/OGR) calcula los contactos con las mismas piezas de la escena, independientemente de las fotos. No cambia datos ni añade geometría.

Contraste posterior: [LiDAR ICV de 1 m, cubiertas y patio](hort-ais-cubiertas-1m.md). No identifica por sí solo el hueco practicable.
