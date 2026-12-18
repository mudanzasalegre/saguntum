# Teatro actual · El apoyo de la barandilla de Castell

En la subida baja, la barandilla rojiza del lado del Teatro estaba apoyada sobre el relieve de la ladera, no sobre la calzada que el propio Atlas dibujaba delante. En parte del tramo, el adoquín tapaba las placas negras y el pie de los postes. Se ha ajustado el zócalo y la altura de los apoyos para que se lean junto a la banda de adoquín claro sin mover la traza, las cotas del firme ni la ladera.

- [Ayuntamiento de Sagunto, 2017: vista hacia el Teatro](https://aytosagunto.es/media/2gjikiew/73-acceso-castillo.jpg) y [vista hacia el casco](https://aytosagunto.es/media/hbdmrtwl/73-acceso-castillo-2.jpg). Los dos encuadres muestran las placas oscuras a ras de la banda clara de la misma calzada. El vial superior y el muro al otro lado son distintos.
- [Melissa Molina Soria, TFG UPV, fig. 74 inferior, p. 70 del PDF](https://riunet.upv.es/server/api/core/bitstreams/0605b555-9fb5-410d-9fe7-096d2c8677e4/content#page=70). La autora fotografió desde otro ángulo la misma relación entre pavimento, anclajes y fachada. 2020 es la fecha del trabajo, no una fecha de toma verificada.
- [Recepción municipal de marzo de 2026](https://aytosagunto.es/es/actualidad/2026-03-30-el-ayuntamiento-de-sagunto-finaliza-las-obras-para-mejorar-el-entorno-monumental-del-castillo-y-del-teatro-romano/) y [parte de la dirección de obra, febrero de 2026](https://www.atgenginyers.com/avanzan-obras-accesibilidad-entorno-castillo-y-teatro-romanos-de-sagunto): las fotos muestran, entre otros puntos, las escaleras junto a los contrafuertes del Foro. No aportan un plano de recepción de los anclajes de la subida baja de Castell. El ajuste no certifica el estado construido en 2026 ni la accesibilidad presencial, y no reutiliza imágenes externas.

![Antes y después en el Atlas. Las placas del pie de la barandilla, enterradas antes, se distinguen en la banda clara tras el ajuste.](visita15-castell-apoyo-barandilla-visores.webp)

## Verificación

En una rejilla de 136 rayos verticales sobre placas y calzada del Atlas, 95 puntos quedaban antes enterrados más de 8 cm. El peor enterramiento rondaba 56 cm. Ahora la cara superior de las placas queda de 2,2 a 3,3 cm sobre la superficie de rodadura en los puntos controlados. Son diferencias **de la maqueta**. Los apoyos se ajustan sólo a los triángulos ya dibujados de la vía OSM `82322788` y su borde inmediato; si la separación al borde supera 44 cm no se extrapola. El zócalo conserva el pie en la ladera, la barandilla no se extiende y el ajuste no se acumula al recalcular.

El Simulador usa una malla de calle y un relieve distintos. Las 21 comprobaciones en la línea de los postes de su geometría de control dieron diferencias de aproximadamente −6 a +6 cm. No se le aplica la elevación del Atlas: desplazarlo igual enterraría o levantaría piezas que ya siguen su calzada. Se conservan ambos itinerarios y la presentación anterior a la reforma.

En WebKit 26.5, perfil iPhone 13 mini emulado, se abrió el Atlas 3D desde Media cavea, se capturaron los dos fotogramas del lienzo con la misma cámara de inspección y se verificó el retorno a esa parada después de alternar las épocas, sin errores de aplicación. El lector ligero retuvo el álbum de mayo de 1979 sin cargar Three.js. No se comprobó Safari físico.

Base: `c7252d1d8bf21a731b90ed1ee737ac5e168c6b1b`. Prueba geométrica: `node research/validation-v49/castell-railing-contact.mjs`.
