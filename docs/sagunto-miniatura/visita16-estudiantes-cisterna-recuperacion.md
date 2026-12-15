# Castillo · Recuperar la vista de la cisterna central

Si el navegador pierde WebGL, el estudio muestra la lámina de las tres cisternas. Antes, aunque se restableciera la representación 3D, la lámina seguía tapando el visor. Ahora se vuelve a dibujar el volumen desde la vista que se estaba usando, sin perder la elección de planta, sección o vista oblicua. Si el navegador no recupera la representación, la lámina sigue disponible.

La prueba provoca una pérdida y restauración real del contexto gráfico en anchos de 390 y 1060 píxeles. La sección recuperada coincide píxel por píxel con la imagen anterior; después se puede volver a la planta. No cambian el modelo, las medidas, los recorridos ni la representación general del Castillo.
