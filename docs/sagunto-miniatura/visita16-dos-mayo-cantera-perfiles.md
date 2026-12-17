# Dos de Mayo · La roca junto al lienzo sureste

![Ortofoto, tres perfiles transversales y la misma vista del modelo en ambos visores](visita16-dos-mayo-cantera-perfiles.webp)

Los perfiles distinguen tres cosas: **la ladera sur**, **el resalte de roca junto al muro** y **el suelo de la parte interior**. En la maqueta, entre las estaciones de 13 y 28 m del eje de control, el terreno pierde altura en una franja estrecha, pegada al lienzo. No es un error uniforme de todo el recinto. La coronación corregida [en la revisión anterior](visita16-dos-mayo-coronacion-sur.md) queda por encima y se mide por separado. La fachada de los cinco almacenes no forma parte de este análisis.

## Dónde está la diferencia

| Corte y posición | MDT ICV 2015 | Mediana de retornos de suelo | Atlas | Simulador |
| --- | ---: | ---: | ---: | ---: |
| 16 m, 2 m al exterior sur | 159,34 m | 159,17 m | 156,28 m | 156,17 m |
| 16 m, 2 m al interior norte | 160,62 m | 160,22 m | 158,96 m | 158,56 m |
| 24 m, 2 m al exterior sur | 159,09 m | 158,52 m | 156,18 m | 155,41 m |
| 24 m, 2 m al interior norte | 160,33 m | 160,31 m | 158,89 m | 158,47 m |
| 24 m, 6 m al exterior sur | 152,06 m | 152,06 m | 153,16 m | 152,90 m |

En 14 puntos próximos al muro donde las celdas del MDT y los retornos de suelo se apoyan mutuamente, el error cuadrático medio respecto al MDT es de **1,89 m en Atlas** y **2,18 m en Simulador**. Para elegirlos se exigió un mínimo de dos retornos a 1,5 m, un rango vertical de hasta 2 m y una diferencia entre su mediana y la celda del MDT de hasta 0,65 m. Es un diagnóstico de la zona junto al muro, no la precisión general del Castillo. Los perfiles dibujados usan rayos al terreno en muestras comunes; la [tabla completa](visita16-dos-mayo-cantera-perfiles.csv) separa las lecturas por rayo de las cotas calculadas por el visor y de la coronación de la fábrica.

## Qué confirma la documentación de obra

La [memoria de Moliner, Almena, Camps y Tormo](https://www.rexresearch1.com/HouseConstructionLibrary/RammedEarthConservation.pdf#page=411) sitúa el sector 3 en este lado del recinto. Su figura 3, de antes de la obra, permite distinguir el corte de roca de la fábrica. Los autores describen unos 42 m de lienzo en quiebros entre la Ciudadela y un cubo. Distinguen una cresta sobre la ladera al sur y un suelo rebajado por extracción de roca al norte. Los desniveles históricos que describen no son alturas de muro ni se trasladan como cotas fijas al modelo. El eje del gráfico se mide desde un vértice de la maqueta y **no delimita el proyecto de restauración**.

La misma memoria, p. 396 impresa, señala que apareció una puerta al norte de la torre durante el estudio de obra. No demuestra qué forma se ve hoy ni que exista acceso al interior desde el recorrido. No se abre ese hueco, no se mueve un camino y no se cambia la geometría en esta comprobación.

## Fuentes y comprobación

- [ICV, nube PNOA-LiDAR de 2015](https://dadesobertes.gva.es/es/dataset/lidar-2015-de-05-puntos-por-metro-cuadrado-de-la-provincia-de-valencia), bloque 732-4396, y sus MDT y MDS de 1 m, hoja 0668. Se conservan las clases nativas. La escasez de muestras pegadas a la fábrica impide fijar el contacto exacto fuera de la franja observada.
- [IGN, PNOA de 2024](https://www.ign.es/wms/pnoa-historico?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetCapabilities). Ortofoto de orientación, no prueba de las cotas ni de la forma antes de la obra. ETRS89 / UTM 30N y cotas ortométricas. Obras derivadas de cartografía ICV e IGN/SCNE, CC BY 4.0. No se reproducen fotos ni planos de la memoria.
- Comparación en Atlas y Simulador en WebKit de nube y apertura del plano a 375 px. No son pruebas en un teléfono físico ni una actualización de la web pública.
