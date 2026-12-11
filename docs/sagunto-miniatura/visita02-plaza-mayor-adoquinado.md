# Visita 02 · adoquinado del centro de la Plaça Major

El acabado uniforme claro deja paso en la calzada central a piezas grises irregulares con junta más clara. El contorno amarillo se vuelve a leer sobre las mismas hiladas: coincide con ellas en vez de parecer una línea sobre otra superficie. No se modifican los soportales, la Peixateria ni el acabado de los pasajes vecinales.

## Fuentes y decisiones

La [vista diurna de Joanbanjo, 31 de agosto de 2011](https://commons.wikimedia.org/wiki/File:Pla%C3%A7a_Major_de_Sagunt,_Camp_de_Morvedre.JPG) y [la foto de Albertllueca, 16 de marzo de 2023](https://commons.wikimedia.org/wiki/File:Falles_2023_falla_La_Vila_Sagunt.jpg) muestran el contraste de piedra gris, junta clara y pintura que cruza las hiladas. La foto de 2023 permite leer la forma irregular de las piezas, pero su iluminación nocturna no sirve para fijar el color exacto. Los dibujos de piedra y pintura se generan con código, sin reutilizar las fotos. No se asigna un tipo de roca ni se verifica la medida de cada adoquín.

## Pruebas

- [Antes y después en Atlas y Simulador](visita02-plaza-mayor-adoquinado-visores.webp), cámara fija en cada pareja.
- Prueba de la geometría: 17 856 triángulos de pavimento y posición de la pintura idénticos respecto de la versión anterior; sólo cambian los acabados del centro. La pintura utiliza la misma escala y registro de textura que los adoquines. La Peixateria y el plano no cambian.
- Se verifica la banda a 9 mm del pavimento, sin añadir desniveles. La maqueta ligera conserva el mismo archivo y no incorpora la nueva textura.

```bash
node research/validation-plaza-sur/central-setts/validate-setts.mjs
node research/validation-plaza-sur/market-line/validate-market-line.mjs
```
