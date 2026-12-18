# Teatro antes de la reforma · El tablero de 1970 y su apoyo en la ladera

La trasera de mampostería bajo el tablero de hormigón terminaba demasiado alta en la maqueta. Quedaba un hueco de hasta 1,24 m entre el paño y el terreno digital junto al eje. Se prolonga **sólo la cara exterior** hasta el terreno que ya se muestra en «Antes de la reforma». No se dibuja un interior ni se cambia el modelo actual.

![Antes y después del encuentro entre la mampostería y el terreno](../../dist/assets/visitas/theatre/fotos/preobra-trasera-apoyo-visores.webp)

## Qué registran los originales

- [Planta 1 AA-013_02](https://www.academiacolecciones.com/arquitectura/inventario.php?id=AA-013_02), [sección A AA-013_07](https://www.academiacolecciones.com/arquitectura/inventario.php?id=AA-013_07) y [sección B AA-013_08](https://www.academiacolecciones.com/arquitectura/inventario.php?id=AA-013_08) de Antonio Almagro. Son dos vistas en sentidos opuestos por **el mismo eje A/B** marcado en la planta, no dos cortes laterales ni dos levantamientos independientes. En ambas la fábrica baja hasta la pendiente por el lado de la ciudad.
- Lectura aproximada de la línea gruesa de la sección: al rasterizar a 1150 px de ancho, la barra gráfica de 30 m ocupa unos 292 px. En A, el plano de la orchestra está cerca de y = 465; el contacto bajo la cara posterior, cerca de (800, 543). En B, la orchestra está cerca de y = 467 y el contacto cerca de (251, 544). Ambas lecturas dan unos **8 m por debajo de la orchestra sólo en ese corte**; no fijan la altura de toda la fachada ni la cota de la rasante histórica en el resto de la ladera.
- La [panorámica en color de la memoria conservada por Fundación Arquia, p. 6](https://fundacion.arquia.com/files/public/media/NmdNhaVFnqAh8SgaS4cCRV69rKs/MzU1NjE/MA/f_pdf.pdf#page=6) corrobora la fábrica oscura bajo la losa clara. El pie queda parcialmente tapado. No se asigna profundidad al hueco dibujado en sección ni se reconstruye la fábrica que quedó a la vista después de levantar la losa. En la lámina propia no se reproducen planos ni fotos de terceros.

## Qué cambia y qué no

Se conserva la línea de fachada, el tablero, su baranda y los cinco peldaños. La prolongación parte de la cota −5,70 de la maqueta y se ajusta al relieve que ya dibujaban los visores. El eje del relieve digital pasa cerca de −6,8; **no equivale a la cota histórica de Almagro**. El límite inferior del añadido se acota a −7,92 en el sistema del modelo. La banda inferior es una lectura de continuidad y no un inventario de piedras.

- `node research/validate-theatre-pre-reform-stage-contact.mjs --baseline <checkout previo>` comprobó **363 posiciones con hueco antes y ninguna después** en las tres fases de la rejilla local de Atlas. En la rejilla del Simulador se comprobaron **242 posiciones**, con y sin halo de ortofoto. Cada posición se revisó desde tres alturas; el terreno, todas las demás mallas históricas y sus materiales visibles se conservan. Se prueban, además, 444/296 rayos de contorno sin envolvente suplementaria hacia la calle.
- No se añaden pasos, capas transitables, pisos, rasantes, vanos ni equipamiento. La comprobación cierra un artefacto visual, no el bloque de cotas preobra. No cambia la puntuación del inventario (72,5/100 histórico).
- La lámina es exclusiva de la galería histórica de Proscaenium. En WebKit 26.5, iPhone 13 mini emulado, se abrió desde el archivo de Atlas ligero y desde Simulador en plano. Se recuperó la parada en Actual sin dejar la lámina histórica en el panel. Las sesiones ligeras no abrieron WebGL; no se ha probado Safari físico en esta ronda.
- Atlas progresivo y Simulador 3D, WebKit 26.5 en nube: el paño se ve sólo en «Antes de la reforma», con la misma cámara en ambas aplicaciones. Volver a Actual recupera Proscaenium; avanzar a Frente escénico y volver funciona sin error ni pérdida de contexto. Atlas clásico y Safari en un teléfono físico no se comprobaron en esta ronda.
