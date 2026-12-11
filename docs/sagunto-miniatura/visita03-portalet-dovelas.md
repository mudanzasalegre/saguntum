# Visita 03 · piedra exterior del Portalet de la Sang

Desde el carrer del Castell se distinguen ahora las dovelas del Portalet con juntas y espesores diferentes y las dos jambas dejan de repetirse como columnas gemelas. Mirando la entrada desde fuera, la piedra de la derecha ocupa un paño más ancho; a la izquierda se conserva más revoco y la piedra sobresale sobre todo cerca del arranque del arco. Se han modelado caras y relieve de poca profundidad. No hay texturas copiadas de las fotografías.

## Fuentes y alcance

- [Joanbanjo, enero de 2011, CC BY-SA 3.0](https://commons.wikimedia.org/wiki/File:Portalet_de_la_Sang,_Sagunt,_Pa%C3%ADs_Valenci%C3%A0.JPG) y [Xavier E. Traité, mayo de 2012, CC BY-SA 2.0](https://commons.wikimedia.org/wiki/File:Sagunt,_Portalet_de_la_Sang.jpg): vistas frontales desde dos ángulos. La [foto municipal de julio de 2020](https://aytosagunto.es/media/lgchv10n/30c_rp-red-juderias-espana-135.jpg) confirma la diferencia entre las jambas y la continuidad del arco hacia Sang Vella.
- Se conserva el vano semicircular, la huella registrada [733421700](https://www.openstreetmap.org/way/733421700), la pendiente y la posición del umbral. No se asigna a cada dovela una edad ni se presupone que los tamaños estimados sean exactos. El acabado de esta iteración corresponde al frente exterior, no al revés de la puerta, a los edificios de la calle ni a otros arcos.

## Comprobaciones

- [Antes y después en Atlas y Simulador](visita03-portalet-dovelas-visores.webp), misma cámara en cada visor.
- Treinta rayos, en ambos sentidos, pasan por el hueco conservado. El trabajador del Simulador recibe las 252 caras nuevas de las dovelas y las 240 caras de las jambas, sin modificar los otros dos arcos ni la rejilla. Se conserva la numeración y la visita sigue teniendo 16 paradas.
- Se conserva la malla móvil de la Judería. La regeneración de prueba adelgazaba el archivo, pero abría huecos visibles en edificios vecinos al simplificar la geometría. Se comprueba Portalet→Dovelas y el cambio entre el plano y la maqueta sin perder el punto elegido en iPhone 13 emulado. El acabado actualizado de la piedra pertenece a los visores 3D completos.

```bash
node research/validation-juderia/validate-portalet-front.mjs
```
