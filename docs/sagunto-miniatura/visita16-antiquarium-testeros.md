# Visita 16 · Los testeros del Antiquarium

En la nave del museo epigráfico, el enlucido rojizo de los extremos no forma mamparas sueltas. Se aplica sobre el muro y deja a la vista mampostería al pie, junto a la ventana y en la parte alta. Se sustituyen cuatro piezas exentas del modelo por superficies finas adosadas a los dos testeros. El contorno irregular y el tono se estiman a partir de las fotos; no son un levantamiento ni fechan el revoco. Se conservan muros, rasante, huecos, carpintería, rejas, tabique arqueado, piezas y encuadres de la visita.

## Referencias

- [TRIKINEITOR, enero de 2018](https://s0.wklcdn.com/image_1/43512/21984231/13874313.400x300.jpg) y [reydepikas, diciembre de 2021](https://s0.wklcdn.com/image_43/1302911/90374013/59018286.700x525.jpg), en Wikiloc. Los paneles y ventanas laterales quedan a la derecha al mirar este testero. Las dos fotos dejan ver piedra alrededor de la ventana y una línea irregular bajo el enlucido. No se reproduce el balizamiento temporal.
- [Red de Juderías de España, guía reproducida en 2023, pág. impresa 31](https://caminosdesefarad.com/wp-content/uploads/2023/05/Sagunto-Portugues.pdf#page=16). Los paneles y ventanas laterales quedan a la izquierda; se ve el testero opuesto. La fecha de toma no figura.
- [Sagunto Turismo, mayo de 2020, foto de portada de la visita](https://saguntoturismoblog.wordpress.com/wp-content/uploads/2020/05/antiquarum.jpg). Vista de la nave a través del arco. Se enlaza la foto fija publicada por Turismo: la visita interactiva mostró un aviso de WebGL en el navegador de comprobación. No se extrae ni incorpora el modelo de Matterport.

Los originales se enlazan, no se redistribuyen. La parada «La nave y las inscripciones romanas» mantiene sus fotos licenciadas y suma las referencias del otro testero y de la vista desde el arco.

## Comprobación

![Comparación de la ventana de poniente. Antes hay dos paneles separados; ahora se ve el enlucido rojizo pegado al muro con un borde inferior irregular.](./visita16-antiquarium-testeros.webp)

Vista del modelo, no una foto. Comprobación local en WebKit a 390 y 980 px: se dibujó la nave con su malla y materiales de Atlas y se ejecutó el constructor de la nave extraído del worker del Simulador con el mismo terreno de prueba. En calidad completa y reducida, las posiciones trianguladas del acabado coinciden entre ambos. Sólo cambian las dos partes previstas de la nave: 48 triángulos menos en las piezas rectangulares y 128 más en las superficies de dos caras del enlucido. El resto de la malla, los encuadres, las posiciones de los epígrafes y las 25 paradas no cambian. Las dos referencias nuevas aparecen en las galerías de ambos componentes. No se ha actualizado ni probado a partir del Site público.
