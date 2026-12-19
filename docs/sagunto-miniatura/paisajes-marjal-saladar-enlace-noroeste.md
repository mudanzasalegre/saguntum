# Marjal dels Moros · unión noroeste de la pasarela del saladar

**Diagnóstico, sin cambios de modelo.** El listón bajo de la curva y la carpintería alta posterior no se extrapolan. La pasarela larga termina en un giro; otro paso conecta con Pas de les Egües. Cerca de esa unión la baranda de la maqueta atraviesa parcialmente la traza de salida, pero ninguna toma comprobada fija el hueco, el remate de baranda ni el acceso físico de ese punto.

![PNOA 2024 e ICV 2025, con los dos pasos diferenciados y el nodo común de la malla.](paisajes-marjal-saladar-enlace-noroeste-ortos.webp)

- **Planta:** [PNOA 2024](https://pnoa.ign.es/pnoa-imagen/ortofotos-pnoa-anuales), IGN/SCNE, CC BY 4.0, y [ICV 2025 de 15 cm](https://dadesobertes.gva.es/es/dataset/ortofoto-de-2025-de-la-provincia-de-valencia-en-rgbi-y-de-15-cm-de-resolucion), CC BY. WMS 1.1.1, EPSG:4326, extensión `-0.25489,39.62500,-0.25429,39.62540`, 600 × 515 píxeles solicitados. El extremo de [164647482](https://www.openstreetmap.org/way/164647482) y los tres trazados de [214434149](https://www.openstreetmap.org/way/214434149), [214434154](https://www.openstreetmap.org/way/214434154) y [214434173](https://www.openstreetmap.org/way/214434173) forman un quiebro sobre dos pasos, no un solo puente recto. El enlace mide 12,32 m por los tres segmentos redondeados de la red de la maqueta; no se ha medido a pie.
- **Fotos:** [Places Bonitos, abril de 2022](https://placesbonitos.wordpress.com/wp-content/uploads/2022/04/9.jpg?w=600) y [Btt MonoPlato, abril de 2024](https://s1.wklcdn.com/image_291/8731440/165803855/103709839.400x300.jpg) muestran carpintería alta en un paso del entorno. Ninguna de las dos muestra de forma inequívoca los dos cruces y el giro intermedio en un solo encuadre. Sólo se enlazan, sin redistribuirlas. No se asigna toda la recta a ese acabado, ni se abre un tramo privado a partir de la cartografía.

## Comprobación de las mallas reales en CPU

| Ruta | Resultado en el eje del enlace al final del primer segmento de 1,06 m |
| --- | --- |
| Atlas clásico | 8 de 101 rayos alcanzan la baranda entre 0,977 y 1,050 m. Corresponde a una baranda 1,03–1,05 m por encima del tablero clásico. |
| Atlas progresivo y Simulador (constructor territorial compartido) | 9 de 101 rayos alcanzan la baranda entre 0,978 y 1,063 m. En el arranque, las mallas gráficas del tablero patrimonial y de la cinta territorial solapan a cotas 1,55014 y 1,40000 m, respectivamente: 15,0 cm de diferencia **del dibujo**, no un peldaño levantado. |

El recorrido guiado cambia de cámara entre las ocho paradas; no cruza ese enlace a pie. En marcha libre, la red interna contiene esos enlaces con `foot: true`, sin que eso certifique condiciones sobre el terreno. El colisionador patrimonial no rechaza ninguno de los 102 controles del eje de los dos primeros subtramos (radio 0,32 m, modelo a pies de 1,40 m, sin tablero patrimonial sobre el enlace). Esa prueba aislada no reproduce el teclado ni todas las condiciones de marcha. [Mediciones CPU](paisajes-marjal-saladar-enlace-noroeste-qa.json).

El giro es real, pero recortar la barandilla ahora haría parecer abierto un hueco que no se ha podido localizar en foto. Se conserva la malla; no se cambian cotas, agua, pasos ni colisión. Hace falta una toma geolocalizada desde uno de los extremos del quiebro que muestre ambos encuentros, o un plano que marque el final de la baranda.
