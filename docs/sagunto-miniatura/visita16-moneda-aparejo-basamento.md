# Visita 16 · Basamento de la Torre de la Moneda

El zócalo cuadrado se distingue mejor del cuerpo curvo. Las hiladas son más amplias, con caras de sillar largas junto a otras cortas y juntas menos uniformes. También se elimina la cuña de la malla de relleno que atravesaba la cara del basamento por debajo de la unión. El apoyo cuadrado, el contorno del cuerpo curvo, sus cotas exteriores y el terreno no se desplazan.

## Qué respalda el ajuste

- [Detalle fotográfico de Murbiter](https://castillodesagunto.blogspot.com/2015/02/una-torre-islamica-construida-con.html), publicado en febrero de 2015. Las dos primeras vistas, especialmente la segunda, muestran la diferencia de escala entre las piezas del arranque cuadrado y los sillares del alzado curvo. En el zócalo alternan vistas largas y cortas sin una modulación regular.
- [Simon Burchell, 24 de marzo de 2017](https://commons.wikimedia.org/wiki/File:Castillo_de_Sagunto_086.jpg) sitúa la unión respecto al lienzo desde poniente. La [vista de la ruta del 4 de noviembre de 2025](https://s2.wklcdn.com/image_331/9933817/238883432/142115906.400x300.jpg) vuelve a mostrar un cuerpo curvo sobre un arranque de bloques más grandes, en parte oculto por el terreno y la vegetación.
- El acabado procede de un patrón nuevo, no de píxeles de las fotos. No asigna posición exacta, cantera, fecha ni profundidad a cada pieza. La forma de la cuña eliminada era una intersección del modelo, no una pieza identificada en las fuentes.

## Comprobaciones

- Sintaxis de las dos implementaciones. El Atlas y el Worker comparten el mismo generador del material. Resolución, repetición y relieve del material no cambian; las juntas y tonos se vuelven a generar de forma determinista. La comprobación de geometría con cotas del terreno del Atlas cambia únicamente los vértices bajos del relleno, sin mover su planta, los sillares curvos ni el basamento. No añade recorrido, saliente o acceso.
- WebKit, 390/1040 px: comparativa y fuente original accesibles desde los dos paneles de galería. [Antes y después](../../dist/assets/visitas/castle/fotos/moneda-aparejo-basamento-visores.webp) son encuadres del modelo, no fotografías.
- Sólo cambia esta parada. Sin publicación del Site.
