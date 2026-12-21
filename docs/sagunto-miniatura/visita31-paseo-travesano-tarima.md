# Visita 31 · Travesaño de la barandilla de mar en la tarima

## Qué se ve y qué simula el Atlas

La [foto municipal IMG4486 de la apertura (19.07.2024)](https://aytosagunto.es/media/u1ub2olz/img_4486-c.jpg), a nivel del peatón, muestra paños con barrotes verticales, pasamanos superior y travesaño inferior pegado a la tarima, sin una viga a media altura. La [aérea DJI_0464 de COMSA de obra terminada](https://www.comsa.com/wp-content/uploads/DJI_0464.jpg) identifica el mismo frente de mar desde fuera; su perspectiva no da alturas métricas. Ninguna de las dos se copia ni sirve para certificar la barandilla física.

En la base `3b37df057c1051038e4f3b676ab96d4f8ebaa314`, la malla `Paseo construido · 2024 · barandillas · rail` usa una viga de centro a `1,1 × 0,48 = 0,528 m` sobre el firme. El ensayo baja **sólo los cuatro travesaños del frente marítimo en s410–420, 420–430, 430–440 y 440–450**, situados en `c = paseoCentre(s) − 12` (aprox. −14,90…−15,04 m), a un centro interpretativo de +0,060 m. Son 96 vértices trasladados sólo en Y, sin variar anchura, pendiente, barrotes, pies, pasamanos ni el resto de la malla. No alcanza las barandillas interiores, el remate ni otros paños de la tarima.

## QA CPU: descartado, no integrado

- Nativo y worker producen el mismo resultado. Sin cambios en el resto de las mallas, era histórica, tramo marítimo, plano, pavimento, firme dibujado ni itinerario de bicicleta.
- Relieve territorial: `walkBarriers` **12.913 → 12.909**: se pierden 12 segmentos y aparecen 8. Con cuadrícula plana: **20.209 → 20.206**. No son los mismos obstáculos. Los travesaños siguen la pendiente; el muestreador no descarta todas sus caras por delgadas. Los barrotes estrechos no sustituyen por sí solos la protección continua.
- De **45.255** consultas de paso virtual en el borde, **5.991** cambian: **5.485** pasan de bloqueadas a libres y 506 de libres a bloqueadas. **Las 1.112 diferencias a la cota del paseo son todas aperturas nuevas**. Con la cuadrícula plana también aparecen 857 nuevas respuestas libres a esa cota. Son muestras del simulador, no huecos físicos. El modelo base queda intacto.

**Reproducción CPU:** `COSTA_TEST_TERRAIN=1 node --max-old-space-size=300 research/check-costa-baranda-tarima.mjs` desde la raíz; quitar `COSTA_TEST_TERRAIN` para cuadrícula plana. El ensayo usa el import vivo del worker y el nativo y cambia cuatro vigas sólo en memoria. Las comprobaciones virtuales muestrean el borde con radio de 0,32 m en cinco alturas, de −0,40 a +0,40 m sobre el piso. No se toca el producto ni se certifica una barandilla física.

## Contravista de Valenciaport: el encuentro con la madera

La [vista a pie publicada por Valenciaport el 24 de julio de 2024](https://www.valenciaport.com/wp-content/uploads/Nuevo-paseo-Valenciaport-visitantes-3.jpg), de su [reportaje de los primeros días](https://www.valenciaport.com/vecinos-y-turistas-disfrutan-del-nuevo-paseo-del-puerto-de-sagunto/), aporta un segundo ángulo a la altura de los asientos. Los tres asientos sobre las tablas y la línea de playa al otro lado identifican el frente marítimo de la tarima, no el cierre hacia los pilotes. En el extremo derecho de la imagen, libre de visitantes, se distinguen el pasamanos, los barrotes y una franja clara estrecha al pie, junto a la madera. En el paño visible no hay travesaño a media altura. No se puede medir esa franja ni determinar desde la foto si es el perfil bajo de la baranda o parte de su apoyo. La fecha es la de publicación, no la hora o día de captura.

Esta vista revela un problema distinto de la altura del travesaño. En la escena actual `e8052a6`, diez cortes entre **s=410,50 y 454,15 m** confirman que el borde de la madera está en **c=−11,15 m**, mientras que el eje de la barandilla está entre **c=−14,90 y −15,05 m**. La separación digital es de **3,75 a 3,90 m**. En los cuarenta sondeos entre ambos se encuentra pavimento gris en la malla del simulador, no madera: ésa es una franja del modelo, no una cota real deducida de la foto. Se comprobaron diez intersecciones con el pasamanos existente y otras diez con el travesaño intermedio.

Para corregirlo no basta con bajar la viga ni desplazar por separado la barandilla. Hace falta registrar en el mismo tramo dos puntos fijos del borde de madera y del pie de baranda, con una sección que distinga su apoyo, el pavimento contiguo y su desnivel. Tampoco se debe prolongar hasta los encuentros de la tarima lo que se ve entre esos asientos. No se modifican la planta, la rasante, los obstáculos ni el recorrido.

[Datos de los sondeos de la malla](visita31-paseo-travesano-tarima-contacto.json).
