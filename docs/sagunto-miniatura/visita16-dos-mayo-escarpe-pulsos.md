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
