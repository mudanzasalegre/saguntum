# Santa María · las cubiertas del Mediodía en dos vuelos LiDAR

**Visita 01, entorno de las paradas 06 y 12. Contraste de forma: no se modifica la malla.**

El [diagnóstico de la franja intermedia](visita01-santa-maria-mediodia-franja-intermedia.md) distingue un paño vertical con ventanal entre las dos bandas laterales. El hallazgo en la cubierta de ese paño es independiente de las fotografías: los retornos de los vuelos ICV de 2009 y 2015 describen dos plataformas de poca pendiente, no el faldón continuo de la maqueta. La nave central sí tiene vertiente en ambos vuelos.

![Corte transversal de los vuelos y de la maqueta, con tres bandas resaltadas](visita01-mediodia-perfiles-lidar.webp)

## Qué se comprobó

| Banda transversal en el modelo | ICV 2009, rango de retorno | ICV 2015, rango de retorno | Diferencia de mediana del modelo, 2009 / 2015 |
|---|---:|---:|---:|
| Baja, x −21 a −18 | 68,98–69,04 m (6) | 68,89–68,99 m (10) | +5,11 / +5,01 m |
| Intermedia, x −15,5 a −9,6 | 74,99–75,12 m (17) | 74,94–75,06 m (23) | +4,12 / +3,94 m |
| Vertiente central de control, x −8 a −2 | 82,11–84,27 m (19) | 82,42–84,25 m (25) | +2,33 / +2,42 m |

Son diferencias pareadas: altura del modelo menos el retorno observado en el mismo XY. Las bandas se restringen a z local 0,35–5,00 m, entre apoyos, usando sólo primeros retornos de clase edificio. En la banda intermedia el ajuste de pendiente transversal del retorno es de aproximadamente **+1,8 % / +1,6 %** frente a **+70,4 %** del faldón de la maqueta. Las selecciones centrales no incluyen bordes y estribos. En una segunda banda intermedia más ancha (z −1,7–7,0), 27 retornos en 2009 y 45 en 2015 mantienen rangos de 74,96–75,12 m y 74,89–75,06 m. La lámina muestra una curva del modelo sobre el eje central; las comparaciones de la tabla no proyectan los puntos al eje, sino que usan cada XY.

En el modelo, un rayo vertical en (x −12,2, z 2,675) corta primero la bóveda de la nave lateral a **76,80 m** si se excluye la cubierta, por encima de la plataforma exterior histórica de unos 75 m. En (−19,5, 4,7) la bóveda de capilla alcanza **70,82 m**, por encima del techo bajo de unos 69 m. **Bajar sólo la teja atravesaría esas bóvedas modeladas.** Hace falta una sección transversal que separe aleros, fábricas, intradós y techo, o un registro exterior e interior compatible. Tampoco se pueden inferir el dintel, la profundidad ni la transparencia del ventanal a partir del LiDAR aéreo. Los vuelos tampoco prueban una reparación posterior ni el estado de cada superficie en la actualidad.

El [control longitudinal posterior](visita01-mediodia-continuidad-longitudinal.md) comprueba por qué estas cotas no se pueden extender en bloque a toda la iglesia.

## Fuentes y datos

- [LiDAR ICV, vuelo de 2009, hoja 732–4396](https://descargas.icv.gva.es/dcd/03_mde/01_lidar/2009_CVAL_0005/01_Nube/01_25830_04_RA_00_SAC_13_LAZ/030101_2009CVAL0005_25830_RA_SAC_732-4396.laz) y [LiDAR ICV/PNOA, vuelo de 2015, hoja 732–4396](https://descargas.icv.gva.es/dcd/03_mde/01_lidar/2015_PVAL_0005/01_Nube/01_25830_05_CP_03_IRG_13_LAZ/030101_2015PVAL0005_25830_CP_IRG_732-4396.laz). GeoKey EPSG:25830 en ambas cabeceras; cotas de los retornos sin interpolar. Obra derivada de datos ICV/PNOA-LiDAR, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- [Ficha exacta del MDS50cm V1 de 2023](https://centrodedescargas.cnig.es/CentroDescargas/detalleArchivo?sec=13118296), MDS50CM-ETRS89-H30-0668-6-8-COB3-V1.tif, [identificada en el sector 21](sector21-lidar-medio-metro.md). No se obtuvo el GeoTIFF en este turno y no se utiliza en la tabla. El objetivo es verificar las plataformas con el vuelo reciente, no derivar dimensiones interiores del MDS.
- [584 retornos del rectángulo diagnóstico y sus muestras de modelo](visita01-mediodia-perfiles-lidar.csv). Modelo nativo compartido por Atlas progresivo y Simulador, corte 99971c0c37416b29f90e4054f54fd4cfc1dffa93. El CSV conserva el año del vuelo, la clase y el número de retorno para reconstruir los filtros. No incluye los LAZ completos.

Catálogos y condiciones de reutilización: [ICV/PNOA-LiDAR 2009 CC BY 4.0](https://dadesobertes.gva.es/dataset/lidar-2009-de-05-puntos-por-metro-cuadrado-de-la-comunitat-valenciana) y [ICV/PNOA-LiDAR 2015 CC BY 4.0](https://dadesobertes.gva.es/dataset/lidar-2015-de-05-puntos-por-metro-cuadrado-de-la-provincia-de-valencia). Los decimales describen los retornos y la comparación, no la precisión de campo; el catálogo de 2009 indica una precisión altimétrica media del orden de 0,40 m.
