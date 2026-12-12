# Castillo · Aparejo de los restos bajos al oeste de la Torre de la Moneda

![Comparación del tramo bajo antes y después](../../dist/assets/visitas/castle/fotos/moneda-restos-bajos.webp)

## Referencias

- [Simon Burchell, vista amplia de marzo de 2017](https://commons.wikimedia.org/wiki/File:Castillo_de_Sagunto_087.jpg) y [vista más cerrada, misma fecha](https://commons.wikimedia.org/wiki/File:Castillo_de_Sagunto_086.jpg): contrastan la posición de los restos bajos respecto al camino, la vegetación y el pie de la torre. La primera se añade a la galería en WebP, sin recorte, CC BY-SA 4.0.
- [Frank Rutas Senderismo, ruta del 4 de noviembre de 2025](https://es.wikiloc.com/rutas-senderismo/arte-urbano-iglesia-de-santa-maria-ermita-de-la-sangre-y-castillo-de-sagunto-desde-sagunto-238883396), grupo Torre de la Moneda: [foto 142115906](https://s2.wklcdn.com/image_331/9933817/238883432/142115906.700x525.jpg) y [foto 142115907](https://s0.wklcdn.com/image_331/9933817/238883432/142115907.400x300.jpg). Las vistas distinguen juntas, bloques intercalados, roca y cotas variables. Se enlazan, sin incorporar las fotografías a la maqueta.
- [Ortofoto del ICV de 2025](https://datos.gob.es/es/catalogo/a10002983-ortofoto-de-2025-de-la-provincia-de-valencia-en-rgbi-y-de-15-cm-de-resolucion), EPSG:25830, ventana 733348 / 4395286 a 733452 / 4395340. Se usa para contrastar la traza ya modelada; no aporta el contorno de cada piedra ni su altura. No es el documento de recepción de una obra.

## Alcance

La modificación está limitada a la traza occidental preexistente (`centralTraces[3]`), próxima al camino bajo la torre. Se mantienen los dos tramos de planta y sus cotas generales. El núcleo queda detrás de hiladas cortas, con rebajes y juntas en el borde y en la parte alta. La posición, forma y número de piedras son interpretativos. No se completa un recinto arqueológico, no se asigna fecha a la mampostería y no se añade mobiliario a partir de una única foto.

## Comprobaciones

Con la malla de terreno del repositorio, los dos constructores emiten exactamente los mismos vértices y tonos en el fragmento modificado, tanto en detalle alto como bajo. Pasó de 156 a 2.688 triángulos; el nivel lejano conserva los 156 anteriores. Comparados los demás grupos y el vano de 3,05 m del paso de San Fernando sin diferencias de datos. Probada la apertura de la fototeca y la carga de las dos nuevas láminas/fotos con los componentes del Atlas y del Simulador en WebKit, a 390 y 980 px. Sin cambios en la torre, el terreno, las rutas ni el Site público.
