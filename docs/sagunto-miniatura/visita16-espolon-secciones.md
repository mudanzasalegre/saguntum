# Castillo · La plataforma alta y la muralla del Espolón

![Ortofoto anotada con dos secciones que separan la plataforma occidental del frente de la muralla](visita16-espolon-secciones.webp)

El extremo de la plaza de Dos de Mayo no es una rampa uniforme. La foto exterior muestra el pie del frente curvo sobre la ladera. La ortofoto permite separar el suelo interior al aire libre, al oeste de una línea de contención, de la plaza situada al este. Los perfiles del LiDAR de 2015 distinguen ambos niveles. Hay que corregir el volumen de la plataforma alta **y** coordinar su encuentro con los muros, no subir por igual toda la punta.

## Qué se comprobó

El suelo de la plataforma alta en los tramos marcados en verde está a unos **164 m** en la rejilla del ICV. El Atlas y el Simulador lo sitúan a unos **156–157 m**. La diferencia se repite en dos líneas que cruzan el recinto en direcciones distintas, no sólo en un píxel sobre la muralla. El MDT y el MDS del ICV proceden del **mismo vuelo**, así que sirven para distinguir suelo y superficie, no como dos mediciones independientes. Sus cotas coinciden casi por completo en las franjas abiertas. El WCS del IGN a 5 m, obtenido y leído por separado, reproduce aquí la rasante baja de las mallas. No resuelve la terraza.

| Franja interior | MDT ICV, 1 m | MDS ICV, 1 m | MDT IGN, 5 m | Suelo Atlas | Suelo Simulador |
| --- | ---: | ---: | ---: | ---: | ---: |
| A, metros 15–23 | 164,1 m | 164,2 m | 156,0 m | 156,1 m | 156,3 m |
| B, metros 16–26 | 163,8 m | 163,8 m | 156,0 m | 156,7 m | 156,7 m |

Medianas de muestras separadas aproximadamente 0,4 m. La separación de las muestras no mejora la resolución de cada producto. Para el Atlas se consultó la superficie de su malla. Para el Simulador se usó el relieve territorial más la corrección de la visita, no una medición en pantalla. El trazo de puntos en la lámina corresponde a impactos verticales sobre la malla de los dos paños del Espolón del Atlas: en A el remate curvo está aproximadamente a **159,7 m en el modelo**, por debajo incluso de la plataforma próxima del MDT ICV. No es una medición de ese remate real.

## Consecuencia para el modelo

La próxima modificación debe conservar el pie exterior, levantar sólo la plataforma documentada, terminarla contra su contención y ajustar con datos separados las coronaciones del frente curvo y del retorno. Si se eleva sólo el terreno, enterrará el remate actual. Si se levanta todo el promontorio, se pierde el contacto visible con la roca. La ortofoto es evidencia en planta, no un alzado; las celdas que mezclan muro, suelo y vegetación no fijan por sí solas la altura del parapeto. Hasta modelar y verificar los encuentros juntos, **no se modifica la geometría ni se abre un recorrido nuevo**.

## Fuentes

- [Ortofoto verdadera ICV 2025, 15 cm](https://datos.gob.es/es/catalogo/a10002983-ortofoto-de-2025-de-la-provincia-de-valencia-en-rgbi-y-de-15-cm-de-resolucion), capa RGB, recorte E 732941–733060 / N 4395393–4395477. [MDT 1 m](https://datos.gob.es/es/catalogo/a10002983-modelo-digital-del-terreno-mdt-de-lidar-de-1-metro-de-resolucion-de-la-provincia-de-valencia-2015) y [MDS 1 m](https://dadesobertes.gva.es/dataset/modelo-digital-de-superficies-mds-de-lidar-de-1-metro-de-resolucion-de-la-provincia-de-val-2015) del ICV (2015, hoja 0668, celdas coincidentes). ICV/PNOA LiDAR/SCNE, CC BY 4.0; recorte y anotaciones propios.
- [Servicio oficial IDEE/IGN de MDT](https://datos.gob.es/es/catalogo/e0dat0002-wcs-de-modelos-digitales-del-terreno-de-espana1), cobertura `Elevacion25830_5`. El raster se verificó en EPSG:25830, con celdas de 5 m y cotas enteras. No es el producto de 50 cm.
- [Ricardo, vista a pie del apoyo y del frente curvo](https://castillosricsol.es/wp-content/uploads/2022/03/sagunto-98.jpg), publicada en 2022 sin fecha de toma indicada. [Vista exterior de la ruta 199636701](https://s2.wklcdn.com/image_203/6119967/199636716/122626586.400x300.jpg), contraste desde más abajo: ayuda a distinguir roca y fábrica, pero no documenta la altura interior. Ambas se enlazan, no se copian.

## Por qué la plataforma lejana no se prolonga igual hacia ambos lados

El modelo de cerca ya incorpora la [plataforma alta](visita16-espolon-plataforma.md). Para trasladar su forma a la silueta lejana se comprobaron dos franjas de LiDAR de 1,20 m de ancho, con ejes E–O separados 5,50 m, en la [tesela ICV de 2009](https://descargas.icv.gva.es/dcd/03_mde/01_lidar/2009_CVAL_0005/01_Nube/01_25830_04_RA_00_SAC_13_LAZ/030101_2009CVAL0005_25830_RA_SAC_732-4396.laz) y la [de 2015](https://descargas.icv.gva.es/dcd/03_mde/01_lidar/2015_PVAL_0005/01_Nube/01_25830_05_CP_03_IRG_13_LAZ/030101_2015PVAL0005_25830_CP_IRG_732-4396.laz), sin mezclar retornos del muro o vegetación con los etiquetados como suelo. Las cotas son de ecos seleccionados, no un levantamiento de la muralla. Estos cortes complementan, no sustituyen, los de la lámina anterior.

| Franja en ETRS89 / UTM 30N | Ecos del suelo cerca del trasdós, ICV 2015 | Más hacia el este |
| --- | --- | --- |
| Norte, N 4.395.446,00 | 3 ecos entre 163,98 y 164,06 m | Aún hay retornos de suelo a 163,32–163,37 m en la ventana E 732.990,50–732.995,00. No se resuelve el encuentro inmediato del suelo con la fábrica. |
| Sur, N 4.395.440,50 | 4 ecos entre 163,91 y 164,00 m | De 163,42–163,44 m antes de E 732.989,00 pasa a 158,19–158,47 m en la ventana oriental. Los dos ecos de suelo de 2009 en esa ventana dan 158,22–158,23 m. |

El descenso del sur no se puede prolongar al norte. Además, en el quinto tramo del retorno la caja de la reserva ya superaba la coronación del modelo cercano en 0,36 m: es una comparación entre los modelos, no otra medición de campo. Se descartó la plataforma lejana aislada porque parecía un bulto detrás de la muralla. No se ajusta allí el alzado ni se cambia el camino hasta poder unir corona y terreno con referencias registradas.

[Cálculo sobre los LAZ](../../research/check-espolon-cross-sections.py) y [resultado con las revisiones de los dos archivos](../../research/espolon-cross-sections-qa.json).
