# Visita 22 · La cámara del refractario vuelve al interior

**Parada 06, «El refractario».** El Atlas clásico ya sitúa la vista dentro del vaso y apunta hacia arriba. En el Atlas progresivo y en el Simulador se cargaba otro encuadre: quedaba fuera del horno mientras la ficha y el estado de cámara decían «Interior», y la coraza tapaba el revestimiento. No se resuelve abriendo el corte, sino recuperando el punto de vista interior que ya tiene el clásico.

La [fig. 11 de Adrià Besó, fotografía de la Fundació tomada en 2022](https://dialnet.unirioja.es/descarga/articulo/9203735.pdf#page=27) muestra la cara del revestimiento y las cajas que afloran al interior. El [reportaje de restauración, foto 13 de Mariela Apollonio](https://servicios.lacasadelaarquitectura.es/content/imagenes/Documentos/imgsem/30/309b/309b8639-4a25-47c3-8bb1-0a6c1b5f182e/6b73532b-6f1f-4ed8-b776-def979b22b50.jpg) sitúa la pasarela y la vista de la pared desde el interior. Se conservan las fotos y fuentes existentes, sin añadir copias. No se pretende igualar exactamente ninguna toma de campo.

**Encuadre:** sólo se sustituyen los ojos wide y portrait de horno-revestimiento en dist/assets/territory/visit-cameras.json. Se mantienen la diana, el campo de 76°, interiorView, la sección cerrada y las otras 19 vistas. No cambian la cámara clásica, la geometría, el recorrido, la posibilidad de andar ni el acceso real. En coordenadas de la maqueta, ojo anterior a 7,666 m del eje y por fuera del radio exterior nominal de 3,990 m de ese estrato; ojo nuevo a 1,628 m del eje y por dentro del radio interior local de 3,034 m, y=8,30 m. Son posiciones virtuales, no cotas de pasarela. El visor sigue apuntando desde ahí a la cuba.

## Prueba CPU

Sobre el relieve publicado y con las funciones reales de encuadre y estados:

| Aspecto | Rayos cuyo primer impacto lee pared/cajas interiores antes → después (de 169) |
| --- | ---: |
| 1440 × 900 | 0 → 145 |
| 1024 × 768 | 0 → 141 |
| 390 × 844 | 0 → 138 |

Los dos constructores producen el mismo resultado. El rayo central pasa de la coraza al refractario; sólo en el candidato los rayos alcanzan la pared desde dentro. Secuencia «Dentro del horno»→«Etalajes» (corte)→«Refractario» (interior, sin corte)→«Toberas» (exterior): se conservan ambos estados y se comprueba que no queda un corte heredado. Comparación de rayos, no lectura de iluminación o pantalla móvil real.

## Comparativa en los dos visores

![Antes y después en Atlas progresivo y Simulador](visita22-horno-refractario-visores.webp)

**Paso entre paradas.** Con el ojo dentro del refractario, la interpolación de Etalajes a esa parada atravesaba dos caras de la coraza en la simulación CPU. El cambio entre paradas del propio Horno ahora es instantáneo al entrar o salir de la 06: no anima una trayectoria por el acero. Esto no altera la navegación de otras paradas ni añade un acceso. La variante que sólo cambiaba la cámara dejó dos cierres de página en escritorio emulado; no se atribuye la causa del cierre a una geometría concreta.

El encuadre final pasó 4/4 sesiones WebGL2 con la secuencia Refractario → Etalajes → Refractario → Interior → Refractario → Toberas, en Atlas progresivo y Simulador, a 390 × 844 táctil y 1024 × 768. Se comprobó el corte activo en Etalajes y cerrado en Refractario. También pasaron 2/2 pruebas de plano. [Registros y comparación](visita22-horno-refractario-prueba.json). No son pruebas en Safari físico, WebGPU ni del Atlas clásico.

La [prueba conjunta posterior](verificacion-territorial-refractario-almenara.json) pasó ocho paradas por visor tanto en WebGL2 como en plano emulado, incluida la vuelta del Teatro de la vista histórica a la actual. Complementa, no sustituye, la comprobación específica del Refractario.

## Saltos virtuales de la cámara al interior

La llegada normal desde **Acceso** (parada 04) a **Dentro del vaso** (05), y su vuelta, no cruzaron la estructura en las pruebas del Atlas progresivo y Simulador. En dos saltos directos del selector, de **Crisol** (03) a **Dentro del vaso** y de ahí a **Toberas** (07), el segmento entre posiciones de cámara sucesivas sí cruza superficies del modelo. Se registraron dos y seis intersecciones respectivamente, en ambos visores; no describen pasos físicos.

Con el selector real, los fotogramas comprobados durante los saltos y al llegar no mostraron recortes por proximidad a la carcasa. Se verificaron tres y tres fotogramas en movimiento en el Atlas, y tres y uno en el Simulador para los dos saltos directos, además de los destinos. No prueba cómo se ve en todas las tasas de refresco. La transición normal y las cámaras se conservan; no se ha abierto ningún vano ni modificado el recorrido.
