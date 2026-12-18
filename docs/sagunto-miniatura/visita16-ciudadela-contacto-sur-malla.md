# Ciudadela · El relieve cargado ya sigue el pie del lienzo sur

![Contraste del muestreador inicial, la malla activa y la prueba descartada](visita16-ciudadela-contacto-sur-malla.webp)

El [desfase inicial de 1,44 m](visita16-ciudadela-contacto-sur-lidar.md) corresponde al terreno consultado **antes de activar el relieve patrimonial de la parada**, no a los triángulos que dibujan la ladera. La nueva prueba centra la actualización del relieve en el contacto sur, activa la tesela de conservación y toma el primer impacto vertical **en esa tesela**, no en una de las mallas genéricas del territorio. La pieza de fábrica se consulta por separado. Ambos visores dan la misma malla en las 51 sondas.

| Superficie frente al LiDAR ICV de 2015 | Desfase mediano en el núcleo (26) | Error cuadrático medio de la banda (51) |
| --- | ---: | ---: |
| Muestreador anterior a la tesela, en ambos visores | −1,44 m | 1,26 m |
| Malla activa, Atlas progresivo y Simulador | **−0,04 m** | **0,15 m** |
| Prueba de elevación localizada, hasta +1,40 m | +1,26 m | 0,92 m |

En **E733112,71 / N4395347,39**, el LiDAR de 2015 marca **162,98 m**. La malla vigente devuelve **162,98 m** redondeados, aunque el muestreador inicial daba **160,42 m**. La prueba elevaría ese punto a **164,33 m**. Por eso se descarta realzar la ladera, aunque el ajuste pareciera mejorar la lectura inicial.

Se probaron las dos rutas de entrada reales del Atlas progresivo y del Simulador con WebGL2; no es una prueba de Safari físico ni una medición de campo. Se comparan los mismos puntos de la nota anterior, cotejados con el vuelo ICV de 2009, y no un conjunto independiente. Se conserva el modelo actual. No se toca la fábrica, los pasos ni el Site público. [Lecturas comparadas de los 51 puntos](visita16-ciudadela-contacto-sur-malla.csv).
