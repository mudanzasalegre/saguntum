# Teatro Romano: acabado del intradós en los dos visores

Las fotos del [pasaje de acceso en 2011](https://commons.wikimedia.org/wiki/File:Passad%C3%ADs_d%27acc%C3%A9s_a_les_grades%2C_teatre_rom%C3%A0_de_Sagunt.JPG) (Joanbanjo) y del [corredor en 2020](<https://commons.wikimedia.org/wiki/File:Sagunto_-_Roman_Theatre_-_Corridor_20200225_PvE_(Q3896297).jpg>) (Pieter van Everdingen) permiten distinguir las juntas que siguen el eje de la bóveda y su encuentro con los muros laterales. Ya están en la parada «Vomitorios». No asignan cada foto a una boca numerada ni confirman la apertura de los pasos.

El Atlas ya representaba esas juntas. El Simulador hacía continuar la textura plana del muro por el techo. Ahora ambos generan las mismas hiladas sobre la cara interior curva, con la orientación de sus juntas y el relieve del Atlas. La textura es procedural: no incorpora píxeles de las fotos. En el Simulador se refina la curva sin cambiar sus dimensiones de partida, el suelo, las bocas ni el sentido de paso. No cambia la versión anterior a 1990.

![Dos capturas del mismo pasadizo en el Simulador: trama plana antes y juntas longitudinales en la bóveda después](visita15-vomitoria-intrados-visores.webp)

Izquierda, Simulador anterior; derecha, Simulador con el intradós compartido. Capturas diagnósticas del pasaje aislado, con cámara e iluminación iguales, no fotos del monumento ni un recorrido presencial.

## Comprobaciones

En los constructores reales del Atlas y del trabajador del Simulador, con terreno plano de prueba, coinciden vértices, normales, coordenadas de la textura, color y mapa del intradós. La textura de 512 × 512 se transfiere una sola vez y sirve para color y relieve. La sección de referencia difiere en menos de 1 mm en los puntos muestreados, sólo por discretizar la curva actual con más piezas; no es una precisión topográfica. Comprobados 560 rayos de techo y suelo, 80 de paso libre, las cuatro entradas y los 87 lotes ajenos a los vomitorios. El Atlas queda igual que antes en la prueba de geometría y material. Se verificó también la vista WebGL aislada. No se actualizó el Site.
