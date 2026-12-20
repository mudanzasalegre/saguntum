# Paseo del Pantalán · encuentro del carril con la plaza del mirador

El rojo del carril se terminaba en la maqueta más allá del punto pintado real. La ortofoto verdadera del ICV de 2025 y dos tomas de la obra terminada distinguen un **STOP en la mitad de entrada** junto al final de la pintura roja, hacia **s=428,25** en el eje del Atlas. A continuación se ve el pavimento claro de la plaza.

Se retira sólo el color rojo más allá de ese punto y se rehacen las marcas del último tramo. La línea del centro, la geometría y anchura de la senda y su rasante continúan: **fin de pintura no significa cierre del itinerario**. El alcance del juego de datos es la posición longitudinal, con anchura y forma de las letras aproximadas. El encuentro físico y su posición transversal exacta no se replantean.

## Fuentes

- [Institut Cartogràfic Valencià, vuelo de 2025](https://terramapas.icv.gva.es/0202_2025PVAL0015?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetCapabilities), `2025PVAL0015_RGB`. Se cotejaron s=409…444 y c=3…13 al rotar el recorte sobre el eje local. El final del rojo se lee entre s=428 y s=429.
- [Ayuntamiento de Sagunto: vista del carril desde la plaza, 19.07.2024](https://aytosagunto.es/media/yb3hbcnh/img_4494-c.jpg). Distingue entrada, marcas y pavimentos.
- [COMSA: toma aérea de la obra terminada](https://www.comsa.com/wp-content/uploads/elementor/thumbs/DJI_0464-scaled-rcv05w07tx5dzs85gtxeptt2fceejwbrtangxp6q2o.jpg). Se reconoce la inscripción y la junta de materiales en la mitad de entrada.

## Aparcabicis y señal vistos desde la plaza

En [una fotografía de Samuel Aded tomada en enero de 2026](https://es.wikiloc.com/rutas-a-pie/puerto-de-sagunto-paseo-maritimo-del-pantalan-del-puerto-de-sagunto-248147692), la que figura como [«Carril bici»](https://s0.wklcdn.com/image_79/2378511/248147698/146811585.700x525.jpg), se distinguen al menos cuatro pares de aros curvos de metal sobre el pavimento, junto a la barandilla del lado del puerto, después del final pintado. También se ve un poste naranja con una «P»; la foto municipal de apertura muestra allí una señal de bicicleta. Las dos fotos no fijan el pie del poste ni permiten asegurar que las caras se mantuvieran sin cambios. No se han determinado el número total ni la posición de cada anclaje de los aros.

La maqueta conserva seis formas rectangulares provisionales entre s≈438…442 y c≈−1,73…−0,57, hacia la tarima, no junto al borde portuario. En la ortofoto ICV de 2025 se distingue el borde de la plaza después del rojo, alrededor de c≈8,9…9,7 en el recorte, pero no los apoyos individuales. En el modelo, 0 de 405 rayos verticales en esa franja (s=429…449, paso 0,25 m; c=8,9…9,7, paso 0,20 m) encontraron una superficie pública de la malla del Paseo. No se trasladan los aros, se abre ningún paso ni se recalifica el carril: primero hay que fijar el pavimento del lado portuario y sus cotas.

## Comprobación

`node research/check-pantalan-aparcabicis-window.mjs`: repite el muestreo local de la franja del lado portuario y el control junto a los soportes del modelo. Es una prueba de cobertura de malla, no de transitabilidad real.

`node research/validate-costa-paseo-carril.mjs HEAD^`: cotejo de ambos lados del corte de color, continuidad de la superficie marcada como transitable, nuevo STOP en la mitad de entrada, igualdad exacta del eje y coordenadas del carril y comprobación de alturas del suelo cada 53 cm alrededor del encuentro. Las mallas fuera del carril y los estados históricos no cambian.
