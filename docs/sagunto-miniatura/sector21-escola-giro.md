# Sector 21 · El giro de Darrere l’Escola en el Simulador

El pavimento del giro se veía a trozos porque la malla de calle, interpolada entre sus dos bordes, entraba en la ladera. Es un defecto de dibujo en el tramo peatonal existente, distinto del problema longitudinal de la [Senda dels Lladres](sector21-lladres-superficie.md). No se cambia el Atlas, el terreno, el ancho de 4 m, el trazado, el material, la colisión, la pisada ni la ubicación de los peldaños.

## Qué se corrige

En el eje servido `163560134:0` de la tesela `3_-1`, el giro se apoya en el punto (3352,9; −532,4), coordenadas del Simulador. Se añaden 13 muestras centrales a las filas **ya existentes** cerca del giro y se subdividen allí los triángulos. Los vértices de ambos bordes, las UV originales, los encuentros al principio y al final y los triángulos lejanos conservan su forma. Los centros toman la altura del mismo terreno con el resalte original de render; no se añade otro resalte ni se avanza al resto de la calle. La regla no se activa para otro ID, otra clase de calle, otro giro o los escalones.

## Comprobación

[Antes y después en WebGL2](sector21-escola-giro-comparacion.webp), vistos desde ambos lados del giro y desde una posición intermedia. Las vistas alternan el tramo en el mismo visor, con idéntica cámara y terreno. En el punto E 733 352,010 / N 4 395 532,058 (EPSG:25830) el rayo encuentra la banda original aproximadamente 17 cm **por debajo** del terreno renderizado. El mismo rayo encuentra el pavimento candidato 7,2 cm **por encima** de ese terreno. Es una comparación de superficies virtuales, no una cota levantada.

El [test geométrico](../../research/geospatial/test_sector21_escola_bend.mjs) usa el relieve servido de 2 m y la triangulación cercana de 4 m. En la prueba por triángulos, el mínimo respecto al terreno de 4 m pasa de −17,2 cm a +2,15 cm con el ajuste. Los 149 casos de los sectores 20/21 pasan. No se aplica el mismo ajuste a Ciutadella ni al sendero distinto al oeste; los niveles de detalle más alejados y la altura real de la calle se deben verificar por separado.

Las [fachadas verificadas](sector21-darrere-escola.md), el [retorno oriental del n.º 2](sector21-escola2-retorno.md), los dos frentes sur todavía pendientes y las cotas reales de los peldaños no cambian de estado en esta pasada.
