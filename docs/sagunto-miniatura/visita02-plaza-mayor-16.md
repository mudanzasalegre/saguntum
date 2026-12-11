# Visita 02 · Plaça Major 16

El frente blanco estrecho junto al Almudín tenía tres huecos de proporción casi idéntica. Ahora los dos balcones tienen carpintería de madera cálida y losas más finas, mientras que el hueco de arriba es bajo, va junto al alero y no tiene balcón. La diferencia se construye en el muro y en la carpintería: no es una fotografía colocada sobre la fachada.

## Referencias y alcance

- [Catálogo municipal del Plan Especial, tomo I, página 134](https://aytosagunto.es/media/y1zhyqmy/04-95pl_tomoi_opt.pdf#page=134): identifica el nº 16 (parcela 3459612YJ3935G) y su soportal. Los 9 m y PB+2 de la ficha son parámetros de intervención, no un levantamiento del alzado, por lo que se conserva la altura del edificio de la maqueta.
- [Vista de Plaça Major, Joanbanjo, 9 de abril de 2018](https://commons.wikimedia.org/wiki/File:Pla%C3%A7a_Major_%28Sagunt%29.jpg): permite distinguir los dos balcones y el pequeño hueco alto en el paño claro entre el nº 15 y el Almudín. La toma oblicua no basta para certificar la división exacta de las hojas. Consultada como referencia; no se reutiliza la imagen en el modelo.
- La altura de 0,72 m del hueco nuevo, la carpintería, la profundidad de los balcones y los acabados son estimaciones visuales. Se conservan huella, altura global, cubierta, soportal y arco transversal. No se representa el interior doméstico.

## Comprobaciones

- [Antes y después en Atlas y Simulador](visita02-plaza-mayor-16-visores.webp), WebGL2, cada pareja con el mismo punto de vista y proyección.
- La prueba de rayos verifica tres huecos, el muro repuesto bajo el hueco superior, los dos balcones y el paso por el soportal. En comparación con la versión anterior, las 291 mallas ajenas al frente conservan geometría, materiales y posición. Pasan las 34 comprobaciones de soportales, las 32 del conjunto y el catálogo de 37 visitas. No se mueven las 16 paradas de esta visita.
- Se regenera la maqueta ligera sin cambiar el radio ni la ficha de visita. La simplificación móvil no conserva toda la carpintería fina.

```bash
node research/validation-plaza-sur/n16/validate-plaza-mayor-16.mjs
node research/validation-plaza-sur/validate_southern_porticoes.mjs
node research/test-plaza-santa-maria-ensemble.mjs
node research/test-atlas-order.mjs
```
