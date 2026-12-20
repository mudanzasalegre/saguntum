# Visita 22 · La malla de protección sobre el crisol

**Parada 05, «Dentro del horno». Comprobación de los constructores sobre `a4fded42a60e44a8c3eb8af01f15ddcfed2d1ddd`.** La red se mantiene en su posición digital y sigue dejando leer el vaso por arriba; cambia sólo su representación visual. No es una medición de protección real.

## Contraste

- [Fotografía 13 de Mariela Apollonio para la restauración, La Casa de la Arquitectura](https://servicios.lacasadelaarquitectura.es/content/imagenes/Documentos/imgsem/30/309b/309b8639-4a25-47c3-8bb1-0a6c1b5f182e/6b73532b-6f1f-4ed8-b776-def979b22b50.jpg): campo superior [270,0,1440,530] sobre el JPEG 1688 × 1920. Contraluz junto a los puntos claros; se distinguen una trama fina y la pared por sus huecos. La pasarela en Y está claramente por debajo. SHA-256 de la copia de inspección `8269635e957e2c11f819fa109e964ee93c59b1e61ea83417b6cf4d3f4f64e0ec`.
- [IMG_20250725_191530, María Sanz, reportaje de 23 de octubre de 2025](https://media.traveler.es/photos/68daa0f89bb8d8e4b32fadba/master/w_1600,c_limit/IMG_20250725_191530.jpg): JPEG vertical 1600 × 2844; [700,90,1580,270] muestra muchas celdas pequeñas contra la pared, y [150,420,1550,1450] la relación entre el borde de la malla y los salientes del vaso. SHA-256 de la copia de inspección `7bd5f42195039b209a361a8ea54744ba35d78047d72b7a0c9bb86140e3781a65`. El 25/07 está en el nombre del archivo; la fecha verificable de publicación es 23/10/2025.
- Las fotos no se copian al proyecto ni se usan para deducir medidas, anclajes, perfil o tensión. En ambas la red se ve como un tejido fino y abierto, no como barras separadas un cuarto de metro. Esa última medida pertenece sólo a la maqueta inicial.

## Cambio y límites

Sólo se altera `red-proteccion` en los dos constructores. Se pasa de 26 a 85 líneas por familia en la retícula digital, manteniendo el nivel central y el radio nominal existentes. Dos tiras estrechas cruzadas por hilo conservan lectura lateral y huecos geométricos. La simplificación sigue siendo plana con celdas ortogonales: no cifra el paso, grosor, material preciso, uniones o curvatura reales. No cambia iluminación, petos, salientes del vaso, cámaras, galerías, superficies de paso, barreras ni disponibilidad de acceso.

## Prueba

- Cálculo CPU exacto clásico y worker territorial: sólo cambia un lote de 120, 832 → 680 triángulos. Coinciden los atributos entre constructores; otras 119 geometrías, planta, puertas y cámaras intactas. En malla de CPU, 772 contactos de hilo desde ambas caras, 386 rayos que atraviesan celdas, 36 controles exteriores sin contacto y 77 hilos en una muestra central. 12.698 sondas ortogonales en el disco interior: 90,46% atraviesan la malla vieja y 87,58% la nueva; proporción digital de rayos, no medición fotométrica ni del recinto.
- Worker serializado con relieve real, en procesos separados: 144 objetos y otras 143 geometrías idénticos; las 21.852 coordenadas agrupadas de barrera y las 709.632 celdas de pavimento no cambian.
- [Antes y después en dos encuadres de Atlas y Simulador](visita22-horno-red-crisol-visores.webp). Cuatro sesiones 3D A/B de WebKit emulado y dos recorridos en plano verificaron la vuelta entre el interior y las toberas sin errores. Se mantiene la lectura de la pared a través de los huecos; las capturas no certifican la protección real ni el comportamiento de Safari físico.
