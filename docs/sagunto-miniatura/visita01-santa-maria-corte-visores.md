# Santa María · corte didáctico en los dos visores territoriales

La iglesia conserva las tres vistas interiores con su cubierta a la vista. «Corte del interior» permite alternar en la misma parada, en órbita, el mismo corte didáctico que ya conocía el Atlas clásico. Oculta la cubierta, la fachada occidental, parte del cerramiento norte y ciertos paños de bóvedas, conservando el resto de la maqueta. No es una reconstrucción histórica, un acceso, ni un corte del terreno. El modo a pie, el vuelo, una parada nueva o salir del lugar devuelven el edificio a su aspecto habitual. En plano no aparece una acción sin efecto.

## Pruebas

- `node research/test-santa-maria-section-control.mjs`: 47 de 131 mallas desaparecen y se restauran sin tocar poses, planta ni parches de terreno. Los pilares, arcadas, portada sur, torre, campanas y reloj permanecen.
- Recorrido en plano con WebKit de nube: 16/16 paradas tanto en el Atlas progresivo (1060 px) como en el Simulador (375 px), 23 imágenes, 29 enlaces normales, un estudio 3D separado. Se puede avanzar/retroceder; no se muestra el corte en ninguno de los dos modos planos ni en Plaça Major. Sin errores ni recursos 404.

![Atlas progresivo y Simulador, con la misma cámara en las vistas entera y cortada](visita01-santa-maria-corte-portada-visores.webp)

Con las hojas occidentales integradas, el modelo tiene 134 mallas y el control oculta y restaura 50. En WebKit/WebGL 2 se recorrieron las 16 paradas en ambos visores; el corte conserva la cámara, se cierra al andar o cambiar de parada y no se arrastra a la Plaça Major. El mismo lote superó las 16 paradas en plano, con 24 imágenes y 30 enlaces de archivo por visor. No se probó Safari físico en este lote.
