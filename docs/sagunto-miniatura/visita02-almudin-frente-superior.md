# Visita 02 · frente estrecho del Almudín

Sobre la puerta del Almudín, el modelo mostraba dos balcones salientes, un tercer hueco alto casi igual y un revoco uniforme. El paño estrecho del nº 17 tiene ahora dos antepechos de hierro muy próximos al muro, carpintería de madera y un hueco más corto junto al alero. El revoco salmón se distingue del de la galería. No se modifican la puerta, el escudo, el soportal, la altura ni la cubierta.

## Referencias

- [Catálogo municipal del Plan Especial, tomo I, página 133](https://aytosagunto.es/media/y1zhyqmy/04-95pl_tomoi_opt.pdf#page=133) y Catastro: nº 17, parcela 3459611YJ3935H. La ficha conserva la altura existente: no aporta un alzado reciente medido.
- [Vista de Joanbanjo, 9 de abril de 2018](https://commons.wikimedia.org/wiki/File:Pla%C3%A7a_Major_%28Sagunt%29.jpg): se distinguen los huecos estrechos con antepecho y el hueco superior corto, entre el nº 16 blanco y el cuerpo de esquina. Se contrastó visualmente en dos posiciones de calle de agosto de 2022, sin incorporar imágenes ni calcar datos del panorama.
- La [ortofoto verdadera ICV 2025](https://datos.gob.es/es/catalogo/a10002983-ortofoto-de-2025-de-la-provincia-de-valencia-en-rgbi-y-de-15-cm-de-resolucion), PNOA anual 2024 y las huellas ya registradas distinguen el paño estrecho de la pieza salmón de esquina, en el entorno de la parcela 3459610YJ3935H. No reproducimos los huecos, alturas o terraza de ese cuerpo vecino como si pertenecieran al paño del portal. Las dimensiones menores y el color del nuevo frente son aproximaciones visuales, no mediciones.

## Comprobaciones

- [Antes y después en Atlas y Simulador](visita02-almudin-frente-superior-visores.webp), misma cámara dentro de cada pareja.
- Los rayos verifican huecos reales, el cierre bajo el nuevo hueco alto y las rejas poco salientes. Las 292 mallas ajenas al frente conservan vértices, posición y color base; se conservan huella, puerta, acceso y focos del recorrido.
- La regeneración produce la misma malla ligera y el mismo catálogo, byte por byte: los herrajes finos no se incorporan a esa versión.

```bash
node research/validation-plaza-sur/n17/validate-almudin-upper.mjs
node research/validation-plaza-sur/validate_southern_porticoes.mjs
node research/test-plaza-santa-maria-ensemble.mjs
node research/test-atlas-order.mjs
```
