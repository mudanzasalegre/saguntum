# Visita 01 · Santa María: tamaño del Cimboriet

El remate de hierro del Campanar de la Vila conserva el **Cimboriet**, una campana pequeña de misa fundida en 1768. La [ficha de campo de Campaners](https://campaners.com/php/campana1.php?numer=1784) registra **29 cm de diámetro**. No es el antiguo [campanón de las horas](https://campaners.com/php/campana1.php?numer=22361), hoy desaparecido. La [fotografía de Joanbanjo del remate](https://commons.wikimedia.org/wiki/File:Remat_del_campanar_de_l%27esgl%C3%A9sia_de_santa_Maria,_Sagunt.jpg) es contraste visual, no una toma métrica ni una textura de la maqueta.

El diámetro del perfil genérico anterior era de unos 50 cm. Ahora el perfil de la campana superior mide 29 cm; se conserva su centro, el hierro del remate, las demás campanas y la silueta del edificio. No se pretende reproducir las inscripciones, los herrajes de suspensión ni el sonido. No se mueven las 16 paradas ni la cámara de visita.

[Comparativa Atlas y Simulador](visita01-santa-maria-cimboriet-visores.webp). Se compararon dos encuadres por visor en WebGL2. La boca del bronce mide 0,4992 → 0,2900 m en Atlas y aproximadamente 0,5000 → 0,2905 m en Simulador, con 744 vértices en la pieza y las mismas 8820 caras del hierro. La diferencia de redondeo entre los dos sistemas de coordenadas no implica una precisión de levantamiento. El trabajador distribuido se recompiló desde su base reproducible `b5ff9c40`, con **esbuild 0.25.12**: solo cambia el factor de escala de esa llamada. Se probó también la carga del conjunto Plaza Mayor–Santa María a través del trabajador, sin cambiar el código de otras visitas.

Pasaron las 81 comprobaciones de arquitectura antes existentes y el [control de diámetro del buffer](../../research/santa-maria-v48/validate-cimboriet.mjs). La regeneración dirigida de la maqueta simplificada móvil devuelve la misma malla de 728 triángulos y el mismo catálogo, byte a byte; no hay cambios que llevar a ese recurso simplificado.

Es el primer ajuste del 01, que sigue abierto. Quedan, entre otros, la estructura de suspensión, las piezas de fábrica y los encuentros del templo con las calles. No se modifican el Site, `main` ni Unreal.
