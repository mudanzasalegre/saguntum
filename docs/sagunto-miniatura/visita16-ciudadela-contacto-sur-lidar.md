# Ciudadela · La ladera bajo el lienzo sur del Telégrafo

> **Resultado posterior:** la diferencia de 1,44 m de esta nota se midió antes de incorporar el relieve patrimonial local. Con la tesela activa, [la lectura directa de la malla](visita16-ciudadela-contacto-sur-malla.md) da una mediana de −0,04 m en el núcleo en ambos visores. El ajuste analítico de abajo queda descartado. El plano conserva los valores del muestreador inicial, no los de la superficie dibujada.

![Puntos de suelo de los dos vuelos sobre la ortofoto del ICV](visita16-ciudadela-contacto-sur-lidar.webp)

Las [fotos desde la ladera](visita16-ciudadela-dos-mayo-ladera-toniagusti.md) permiten distinguir la roca natural del muro y de la torre. En una banda estrecha al sur y suroeste de la torre, el muestreador del terreno del Atlas progresivo y del Simulador queda **1,44 m por debajo en mediana** de los puntos de suelo de 2015 que tienen otro retorno cercano y concordante en 2009. Los 26 puntos del núcleo quedan por debajo, entre 0,65 y 2,61 m. No es una medida de cuánto debe crecer el muro ni una validación de la altura de una repisa concreta.

| Comparación en ambos visores | Puntos de 2015 | Desfase mediano de la rasante frente a 2015 | Error cuadrático medio |
| --- | ---: | ---: | ---: |
| Núcleo E733107–733118 / N4395343–4395351 | 26 | −1,44 m | 1,62 m |
| Banda de prueba completa E733103–733119 / N4395340–4395353 | 51 | −0,86 m | 1,26 m |
| Banda de prueba sin el núcleo | 25 | −0,41 m | 0,73 m |

Ejemplo: en **E733112,71 / N4395347,39**, el terreno consultado da **160,42 m**, frente a **162,98 m** en 2015. El eco de 2009 está a 0,47 m en planta y a unos 0,23 m de diferencia vertical. No se detectó una pieza de fábrica encima del muestreador en ese punto. El [estudio del lienzo bajo](visita16-ciudadela-lienzo-telegrafo.md) mide otro corte, cerca de la torre: no se traslada la cota de la torre a la ladera.

## Controles y alcance

Retornos clasificados como suelo dentro del recorte, en ETRS89 / UTM 30N. Por cada punto de 2015 se usa el más cercano de 2009 si está a menos de 0,70 m en planta y la diferencia de cota no supera 0,40 m. Puede repetirse el mismo retorno de 2009: el núcleo de 26 puntos usa 20 ecos distintos. Se excluyeron los puntos cuyo rayo vertical intersecta una malla del Castillo más de 30 cm sobre la rasante. Esto prueba el **muestreador** de ambos visores en la parada real de Ciudadela con WebGL2; no se ha verificado la cota de las teselas dibujadas al completar su carga.

Se calculó un **borrador analítico**, limitado a la banda y suavizado hacia los cuatro bordes. Al sumar hasta 1,40 m al muestreador en esos 51 puntos, el error cuadrático medio baja de 1,26 a 0,58 m y ningún control empeora más de 10 cm en esa misma muestra. No es validación independiente ni una corrección ya incorporada. Antes de probarla como malla, hay que comprobar dónde toca la roca visible, el pie de la muralla y el tramo de terreno compartido por los dos visores. No conviene subir toda la ladera.

[CSV con lecturas y borrador analítico](visita16-ciudadela-contacto-sur-lidar.csv). Fuentes: [LiDAR ICV 2009, tesela 732–4396](https://descargas.icv.gva.es/dcd/03_mde/01_lidar/2009_CVAL_0005/01_Nube/01_25830_04_RA_00_SAC_13_LAZ/030101_2009CVAL0005_25830_RA_SAC_732-4396.laz), [LiDAR ICV 2015, misma tesela](https://descargas.icv.gva.es/dcd/03_mde/01_lidar/2015_PVAL_0005/01_Nube/01_25830_05_CP_03_IRG_13_LAZ/030101_2015PVAL0005_25830_CP_IRG_732-4396.laz), [ortofoto verdadera ICV 2025, 15 cm](https://datos.gob.es/es/catalogo/a10002983-ortofoto-de-2025-de-la-provincia-de-valencia-en-rgbi-y-de-15-cm-de-resolucion), ICV / Generalitat Valenciana, CC BY 4.0. No se cambia geometría, recorrido ni Site público.
