# Resolución de la primera pintura: ensayo en WebKit emulado

En una ventana móvil de 375 × 664, el Atlas progresivo y el Simulador se probaron con el límite normal de resolución (1,7) y con resolución 1 solo durante la primera pintura. El ensayo restaura 1,7 inmediatamente antes de dibujar el segundo cuadro, de modo que no deja la calidad reducida durante la navegación. No se modificó el renderizador de producto.

| Visor | Primera imagen, normal → reducida | Triángulos del primer cuadro, normal → reducida |
| --- | ---: | ---: |
| Atlas progresivo | 5,51 s → 5,75 s | 627.895 → 836.975 |
| Simulador | 6,87 s → 6,96 s | 841.391 → 632.311 |

Los cuatro recorridos descargaron los mismos bytes locales antes de la primera imagen. La textura de copa se pidió en ese momento o hasta 2 ms después. El tamaño del área dibujada pasó de 637 × 1128 a 375 × 664 píxeles, pero el número de sectores y la geometría del primer cuadro variaron entre ejecuciones. **No se ha demostrado una mejora atribuible a la resolución reducida.** Tampoco se ha probado que la reducción empeore por sí sola el arranque.

Para decidir un cambio hace falta repetir con contenido equivalente en el primer cuadro, medir su composición y comprobar el coste del segundo a resolución normal. Estas son mediciones de WebKit emulado en la nube, no de Safari en un iPhone. [Datos de las cuatro ejecuciones](arranque-resolucion-primera-pintura-prueba.json).
