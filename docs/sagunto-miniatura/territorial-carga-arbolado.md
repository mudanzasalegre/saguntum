# Carga territorial · El arbolado se dibuja antes de pedir el detalle

La panorámica fría de Atlas progresivo y Simulador con WebGL2 ya no solicita la textura de detalle de las copas hasta después de su primer dibujo. La silueta lejana usa la misma textura de siempre. Si el usuario se acerca antes de que llegue la imagen, esa silueta sigue visible; se reemplaza sólo al llegar el detalle. Si la petición falla, conserva la silueta. No se modifican las imágenes, el inventario ni la posición de los árboles. Los enlaces directos a una parada, la restauración de visita y el render nativo conservan la carga anterior.

| Arranque local de panorámica | Antes | Con el cambio |
| --- | ---: | ---: |
| Recursos terminados antes del primer dibujo, en cada visor | 230 | 229 |
| Suma del tamaño local de esos archivos, en cada visor | 9.679.592 B | 9.125.490 B |
| Imagen de detalle pedida tras el primer dibujo, en cada visor | No | Sí |

La petición aplazada pesa 555.116 B en disco y se sigue haciendo después. La comparación suma tamaños de ficheros en un banco local, no tráfico comprimido en producción. No demuestra una mejora concreta en segundos ni un ahorro de descarga total.

En un navegador WebKit WPE con emulación táctil, las dos panorámicas y el enlace directo al aditus oriental del Teatro arrancaron sin errores; en este último la textura de detalle se siguió pidiendo antes del dibujo y la parada detallada se cargó. Con la red de la textura retenida a propósito, la cámara se acercó a 11,79 m y el Atlas mantuvo las copas; al llegar la imagen pasó de 0 a 4 copas de detalle sin variar el total de instancias visibles en el sondeo. En el Simulador se simuló un fallo: quedó la silueta lejana. También pasaron los dos controles de plano y seis pruebas CPU (tres con copa del inventario y tres con árbol urbano) que muestran que no se duplica ni desaparece el árbol durante ese relevo.

[Registros de prueba](territorial-carga-arbolado-prueba.json). No son una prueba en Safari físico, WebGPU o la red pública.

En el mismo paquete se repitió la [comprobación conjunta](verificacion-territorial-arbolado.json): ocho paradas en cada visor, con WebGL2 y en plano. Los cuatro recorridos pasaron, y los de WebGL2 conservaron un solo modelo detallado en cada parada, incluidos los bancos compartidos de Santa María y Diana. Es una verificación de navegación, no una validación de Safari físico ni de toda la geometría.
