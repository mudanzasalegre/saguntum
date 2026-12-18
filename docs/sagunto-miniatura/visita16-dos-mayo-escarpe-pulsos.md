# Dos de Mayo · La repisa y el canto exterior

![Posición de nueve pulsos LiDAR y comprobación del relieve en ambos visores](visita16-dos-mayo-escarpe-pulsos-visores.webp)

La [pasada del lado interior](visita16-dos-mayo-cantera-apoyo.md) dejaba por separado el escarpe exterior. Aquí se comprueba por qué no conviene ajustar esa ladera con una sola banda de alturas: el vuelo de 2015 registró, en un mismo pulso, **un retorno bajo y otro alto** en nueve puntos del entorno de la repisa, a sólo **19–56 cm de distancia en planta**. La diferencia vertical entre ambos va de 2,38 a 7,23 m. El corte no se explica sólo por interpolar entre vuelos de distinta fecha.

| Estación en el eje de control | Retorno bajo | Retorno alto | Salto registrado | Distancia en planta |
| --- | ---: | ---: | ---: | ---: |
| 18,12 m | 153,97 m | 156,66 m | 2,69 m | 20 cm |
| 25,26 m | 152,04 m | 156,76 m | 4,72 m | 36 cm |
| 28,67 m | 153,15 m | 157,60 m | 4,45 m | 34 cm |
| 31,57 m | 154,19 m | 161,42 m | 7,23 m | 56 cm |
| 33,26 m | 154,64 m | 161,46 m | 6,82 m | 53 cm |

En siete de los nueve pares ambos retornos caen en la misma celda de 1 m del MDT y del MDS. A la altura de 25,26 m, por ejemplo, el MDT da 153,20 m y el MDS 154,88 m en esa celda: ninguna de las dos cotas sustituye a los dos retornos originales. El último punto de la tabla es el [contraste de la repisa previo](visita16-dos-mayo-repisa-pulso.md), no otro descubrimiento. La novedad es el contraste seguido hacia el oeste, con varios saltos independientes y su comparación con el terreno que dibujan ambos visores.

## Comprobación en la maqueta

En la estación de 25,26 m, la separación de 4,72 m en el vuelo se reduce a **0,61 m en Atlas** y **0,68 m en Simulador** al medir exactamente las dos posiciones sobre las mallas. En los nueve pares las mallas suavizan el salto; no se detectó una intersección con la fábrica modelada en los 18 extremos. La discrepancia pide revisar el perfil local, no bajar o subir la muralla.

En el entorno de 25,26 m hay cinco pulsos de suelo compatibles con la cota baja y tres con la alta, en un radio de 1,55 m y dentro de 0,75 m de altitud respecto a cada retorno. Los dos cortes de 28,38 y 28,67 m también tienen vecinos distintos, pero los extremos altos no quedan a una cota fija. Por eso no se propone una arista recta ni un salto uniforme. El próximo contraste debe acotar primero las dos caras de la roca en el tramo corto de 25 a 30 m.

Se mantiene la geometría en esta comprobación. La pareja de retornos acota un cambio pronunciado de nivel, pero no identifica el material de cada punto ni permite dibujar por sí sola el contorno exacto del canto. El vuelo de 2024 sirve para seguir la franja clara de roca y situarla respecto a la fábrica. La [imagen anterior a la intervención, figura 3 de Moliner y colaboradores](https://www.rexresearch1.com/HouseConstructionLibrary/RammedEarthConservation.pdf#page=412), mira desde el lado interior: no le atribuimos las cotas del escarpe sur. No se toca el muro ni se introduce un acceso.

## Datos y fuentes

- [ICV, nube PNOA-LiDAR de 2015](https://dadesobertes.gva.es/es/dataset/lidar-2015-de-05-puntos-por-metro-cuadrado-de-la-provincia-de-valencia), bloque 732-4396. Clasificación de suelo original, emparejada por tiempo GPS e identificador de fuente; se conservaron los extremos de cada pulso. Cotas ortométricas, coordenadas ETRS89 / UTM 30N.
- MDT y MDS ICV de 2015 de 1 m, hoja 0668, y [ortofoto IGN/SCNE, PNOA 2024](https://www.ign.es/wms/pnoa-historico?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetCapabilities). CC BY 4.0, recorte anotado. La estación usa un eje de comparación de la maqueta, no la longitud histórica del lienzo ni el perímetro de la restauración.
- [Tabla de trabajo](visita16-dos-mayo-escarpe-pulsos.csv): 315 posiciones, con pares nativos, cortes y cotas de los visores. Atlas y Simulador se compararon con la misma cámara en WebKit de nube y con la alternativa en plano emulada a 375 px. No son pruebas en un dispositivo físico ni cambios de la web pública.

## Contraste independiente con el vuelo de 2009

La repisa baja tiene respaldo en dos vuelos; la posición y altura del canto alto siguen sin resolverse con la misma confianza. En la nube ICV de 2009 se buscó suelo (clase 2) alrededor de los dos extremos de cada uno de los nueve pulsos de 2015. Con **2 m de radio en planta** y una diferencia de cota de hasta **0,75 m**, aparecen vecinos compatibles en **ocho de los nueve extremos bajos** y en **ninguno de los altos**. Con 1 m de radio son cuatro bajos y ningún alto. La tolerancia es un criterio de comparación, no la precisión de un levantamiento. Algunas ventanas comparten retornos; la cuenta no equivale a nueve tramos independientes.

![Repisa meridional de Dos de Mayo: ortofoto anotada con los extremos de 2015 y los retornos bajos de 2009](visita16-dos-mayo-escarpe-dos-vuelos.webp)

- **Estación 25,26 m:** el vecino de suelo de 2009 más próximo al extremo bajo está a 0,64 m y da **152,34 m**, frente a **152,04 m** en 2015. Cerca del extremo alto de **156,76 m**, el vecino más próximo sigue siendo el mismo punto bajo.
- **Estación 33,26 m:** el vecino de 2009 da **154,44 m**, frente a **154,64 m** en el extremo bajo de 2015. El [MDT de 2023 ya contrastado](visita16-dos-mayo-repisa-pulso.md) también sitúa la superficie inferior en ese entorno (154,50 m, en otro punto). No se trasladan esas cotas al borde alto.
- Los nueve pares originales de 2015 comparten el **identificador de fuente 204** y el mismo ángulo de barrido nominal, **−3°**. En todos, el extremo alto es el primer retorno y el bajo el último. A menos de 0,60 m, ningún extremo alto tiene otro pulso de suelo de 2015 que difiera como máximo 0,50 m en cota. Esto limita lo que se puede reconstruir a esa escala; no invalida los saltos registrados.

La escasez de retornos altos en el vuelo antiguo no demuestra un cambio entre fechas ni permite aplanar la roca. La [vista rasante de las dos caras](visita16-dos-mayo-escarpe-alto-control.md#qué-se-distingue-bajo-el-muro-en-las-vistas-rasantes) se usa como contraste visual. En una consulta puntual desde la ladera sur, Street View indicó que no había imágenes disponibles allí. Para modelar el canto, falta un segundo dato que lo cubra por arriba y por abajo en el mismo tramo. Se mantiene la maqueta, incluida la corrección ya verificada de la repisa baja, sin tocar el muro, el recorrido ni el Site.

[Lecturas y conteos de ambos vuelos](visita16-dos-mayo-escarpe-dos-vuelos.csv). Se emparejan por tiempo GPS e identificador de fuente los retornos de un mismo pulso. Las búsquedas de 2015 excluyen el propio pulso y usan 0,50 m de tolerancia vertical; las de 2009 usan 0,75 m y muestran también el vecino más próximo aunque no sea compatible. ETRS89 / UTM 30N y alturas ortométricas. [Nube ICV de 2009, tesela 732-4396](https://descargas.icv.gva.es/dcd/03_mde/01_lidar/2009_CVAL_0005/01_Nube/01_25830_04_RA_00_SAC_13_LAZ/030101_2009CVAL0005_25830_RA_SAC_732-4396.laz) · [Catálogo ICV 2009](https://dadesobertes.gva.es/es/dataset/lidar-2009-de-05-puntos-por-metro-cuadrado-de-la-comunitat-valenciana) · Ortofoto de contexto IGN/CNIG/PNOA 2024. Las nubes y la ortofoto se usan bajo [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/); no se incluyen los archivos de origen.
