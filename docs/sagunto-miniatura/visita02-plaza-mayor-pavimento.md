# Visita 02 · contorno pintado de la Plaça Major

La calzada de la plaza conserva un trazo amarillo cerrado y estrecho. En la maqueta se veía el adoquinado continuo, pero faltaba ese trazo. Se incorpora como pintura que sigue la rasante, sin inventar una isleta, un bordillo o un obstáculo entre ambos lados.

## Procedencia

- [PNOA anual 2024, IGN/CNIG](https://pnoa.ign.es/web/portal/pnoa-imagen/visualizadores-y-servicios-web): registro del trazado, desde la cabecera estrecha hasta el extremo sur más redondeado. [Ortofoto verdadera ICV 2025, 15 cm](https://datos.gob.es/es/catalogo/a10002983-ortofoto-de-2025-de-la-provincia-de-valencia-en-rgbi-y-de-15-cm-de-resolucion): contraste independiente del contorno con otra iluminación. El recorte de ambos servicios se compara en EPSG:25830 (733367, 4395687, 733425, 4395750).
- [Fotografía de Albertllueca, 16 de marzo de 2023](https://commons.wikimedia.org/wiki/File:Falles_2023_falla_La_Vila_Sagunt.jpg) y [vista de Joanbanjo, 31 de agosto de 2011](https://commons.wikimedia.org/wiki/File:Pla%C3%A7a_Major_de_Sagunt,_Camp_de_Morvedre.JPG): la línea es amarilla y va pintada sobre las juntas, sin un borde elevado. Se consultó también el panorama de agosto de 2022 en ambos sentidos. No se reutilizan imágenes ni geometría del panorama o las fotografías.
- Los ~20,5 m de largo y los 15 cm de ancho de la línea en el modelo son aproximaciones; la ortofoto no resuelve al centímetro el borde de la pintura. No se deduce su función ni se reproducen los coches, contenedores u objetos que aparecen en las fotos.

## Comportamiento y comprobaciones

- La banda deja libre el interior del contorno. Cada cara usa la misma interpolación que su adoquinado, con 9 mm de separación gráfica para evitar parpadeos, sin modificar la rasante, rutas ni colisión.
- [Comparación en Atlas y Simulador](visita02-plaza-mayor-pavimento-visores.webp), WebGL2; misma cámara dentro de cada pareja.
- Prueba de soporte en ambas proyecciones; el detalle se vuelve a apoyar al actualizar el terreno. La maqueta ligera y el catálogo móvil conservan sus bytes originales: no muestran esta pintura fina.
- Se preservan las 16 paradas, el paso de Cavallers y las entradas. El selector del Simulador en modo plano conserva el enlace de vuelta al Atlas en cada parada. Este cambio no certifica el resto de pavimentos y marcas.

```bash
node research/validation-plaza-sur/market-line/validate-market-line.mjs
node research/validation-plaza-sur/validate_southern_porticoes.mjs
node research/test-plaza-santa-maria-ensemble.mjs
node research/test-atlas-order.mjs
```
