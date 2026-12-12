# Teatro Romano · La rejilla del paso alto de poniente

[Comparación con el mismo encuadre y luz: antes, Atlas y Simulador](./visita15-pasarela-oeste-08-rejilla.webp). Es una prueba aislada de la pasarela, no una captura del sitio publicado.

El tablero continuo y sus barras decorativas daban a la pasarela el aspecto de una chapa estriada. En la maqueta se ve ahora la malla a través de la cual queda a la vista el suelo. Se conservan el perfil lateral, los peldaños, la pieza maciza que remata la entrega superior, las defensas, los apoyos y la escalera de piedra.

## Por qué aquí

- [Mediciones de RACONS, obra 8/25-C, PDF p. 110](https://contrataciondelestado.es/FileSystem/servlet/GetDocumentByIdServlet?DocumentIdParam=LBScvu%2Bq54EtpNKsRhxlqZuYpVoTeYQqHSzHKWlTsMVmI4TGVlFETH60pU2%2FlFMt97ssx%2F3w9SL7UAfbjRQ8pZyaszU4cHalid1z3RnQ8CAC1%2FzDIE0Kw%2FPWNnLS0Z0z&cifrado=QUC1GjXXSiLkydRHJBmbpw%3D%3D#page=110): la partida 5.7 especifica rejilla electrosoldada de **35 × 70 mm** en los peldaños metálicos de la zona 08; la 5.8 da la misma modulación a la pasarela 08 y a 04-B. Se comparte el acabado ya usado en 04-B, no el trazado. La malla de 04-A, regulada en 5.9, sigue siendo más cerrada.
- [EP.11, secciones A-A y B-B, PDF p. 11](https://contrataciondelestado.es/FileSystem/servlet/GetDocumentByIdServlet?DocumentIdParam=zWWxIMrr6WjF1fvYCbnQQHlPfqYXOGNofWNYwUDrmQiC%2Fd4wsQCdTAKbl%2BA%2BsXM9BJbmxDNhpUX3c781lCdq%2Fr%2BEXtChEKU0dXUfMEFdo1C1aXEvq3KHa%2FAEHgtDrQw0&cifrado=QUC1GjXXSiLkydRHJBmbpw%3D%3D#page=11): la subida de piedra y la pasarela en pendiente son piezas distintas. B-B se usó para comprobar el tramo metálico y su entrega inferior. Se mantienen los escalones modelados: la partida de mediciones cuenta piezas, no certifica el estado construido ni resuelve por sí sola el número de contrahuellas.
- [Recepción municipal del 30 de marzo de 2026](https://aytosagunto.es/es/actualidad/2026-03-30-el-ayuntamiento-de-sagunto-finaliza-las-obras-para-mejorar-el-entorno-monumental-del-castillo-y-del-teatro-romano/): sitúa las obras en accesos, entorno y cávea oeste. No certifica la malla milimétrica, la cota absoluta ni la accesibilidad de una ruta. No se confunde con el aditus histórico ni con el contrato posterior del lado este.

## Comprobación

- El Atlas y la canalización del Worker pasan por el mismo constructor del entorno. Se aplicó la malla procedural en las dos caras de siete paneles existentes, sin añadir una textura ni vecinos geométricos. Las UV siguen el eje del tramo. No se copian imágenes de referencia.
- Se mantuvieron exactamente los **96 triángulos** del volumen previamente dibujado, incluidos perfil y remate. Se retiraron **1.236 triángulos** de barras que sólo figuraban el acabado. Las 20 mallas no intervenidas y los contornos de planta son iguales en las pruebas; 840 rayos verticales por visor y origen, con dos orígenes, conservan ambas caras. Diferencia máxima frente al original: **5,9 mm**, correspondiente al relieve decorativo suprimido.
- En la prueba WebGL de componente, el Atlas y el material reconstruido a partir del Worker son idénticos píxel a píxel. Las fotos existentes y el nuevo enlace de la parada del graderío alto se comprobaron en los paneles a 390 y 980 px.
- No se añaden rutas, no se cambian cotas, no se toca el modelo anterior a 1990 y no se deduce la geometría de obras orientales o provisionales a partir del presupuesto. No es una prueba de navegación completa ni una medición de lo ejecutado.
