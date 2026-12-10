# Visita 01 · Cartela de la portada barroca

La cartela sobre el dintel de poniente aparecía como un aro regular y liso. El marco ahora tiene un perfil lobulado, grupos de hojas talladas y un campo de piedra rehundido. Se conserva el lugar, la escala aproximada y la relación con el dintel. No cambia la hornacina superior ni el acceso.

![Antes y después de la cartela en Atlas y Simulador](visita01-santa-maria-cartela-poniente-visores.webp)

## Referencias

- Joanbanjo: [detalle cercano del dintel](https://commons.wikimedia.org/wiki/File:Portada_barroca_de_l%27esgl%C3%A9sia_de_santa_Maria_de_Sagunt%2C_detall.JPG) y [vista de los dos cuerpos](https://commons.wikimedia.org/wiki/File:Esgl%C3%A9sia_de_santa_Maria_de_Sagunt%2C_portada_barroca.JPG), del 31 de agosto de 2011; ambas CC BY-SA 3.0. Son referencias, no texturas del modelo.
- [Historia publicada por la parroquia](https://santamariasagunto.wordpress.com/historia/): el texto conmemora el inicio del templo en 1334 y el encargo de concluirlo en 1700. Como las letras de la cartela apenas se leen en la fotografía, esta versión no simula una inscripción recién tallada. Tampoco reconstruye un escudo u ornamento no identificable.

El relieve vegetal reproduce la composición general, no cada hoja o golpe de cincel. El hueco entre el campo y el marco se verifica con rayos en la maqueta, no como cota medida sobre la piedra.

## Verificación

- Atlas y Simulador WebGL2 muestran el relieve en los mismos encuadres antes y después.

- [Prueba del cartucho de piedra](../../research/santa-maria-v48/validate-west-cartouche.mjs): campo rehundido y marco reales, umbral y 16 paradas conservados.
- 81 comprobaciones de arquitectura, 19 de espacio público y pruebas de la cruz, el latón y el paso de Cavallers. En el Worker se conserva la posición de la portada y los componentes adyacentes. Se regenera también la malla móvil con los módulos de esta revisión: 735 triángulos, mismo radio de 67 m, mismos enlaces y catálogo sin cambios. No se ha probado en un teléfono físico.
