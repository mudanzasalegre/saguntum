# Visita 31 · Travesaño de la barandilla de mar en la tarima

## Qué se ve y qué simula el Atlas

La [foto municipal IMG4486 de la apertura (19.07.2024)](https://aytosagunto.es/media/u1ub2olz/img_4486-c.jpg), a nivel del peatón, muestra paños con barrotes verticales, pasamanos superior y travesaño inferior pegado a la tarima, sin una viga a media altura. La [aérea DJI_0464 de COMSA de obra terminada](https://www.comsa.com/wp-content/uploads/DJI_0464.jpg) identifica el mismo frente de mar desde fuera; su perspectiva no da alturas métricas. Ninguna de las dos se copia ni sirve para certificar la barandilla física.

En la base `3b37df057c1051038e4f3b676ab96d4f8ebaa314`, la malla `Paseo construido · 2024 · barandillas · rail` usa una viga de centro a `1,1 × 0,48 = 0,528 m` sobre el firme. El ensayo baja **sólo los cuatro travesaños del frente marítimo en s410–420, 420–430, 430–440 y 440–450**, situados en `c = paseoCentre(s) − 12` (aprox. −14,90…−15,04 m), a un centro interpretativo de +0,060 m. Son 96 vértices trasladados sólo en Y, sin variar anchura, pendiente, barrotes, pies, pasamanos ni el resto de la malla. No alcanza las barandillas interiores, el remate ni otros paños de la tarima.

## QA CPU: descartado, no integrado

- Nativo y worker producen el mismo resultado. Sin cambios en el resto de las mallas, era histórica, tramo marítimo, plano, pavimento, firme dibujado ni itinerario de bicicleta.
- Relieve territorial: `walkBarriers` **12.913 → 12.909**: se pierden 12 segmentos y aparecen 8. Con cuadrícula plana: **20.209 → 20.206**. No son los mismos obstáculos. Los travesaños siguen la pendiente; el muestreador no descarta todas sus caras por delgadas. Los barrotes estrechos no sustituyen por sí solos la protección continua.
- De **45.255** consultas de paso virtual en el borde, **5.991** cambian: **5.485** pasan de bloqueadas a libres y 506 de libres a bloqueadas. **Las 1.112 diferencias a la cota del paseo son todas aperturas nuevas**. Con la cuadrícula plana también aparecen 857 nuevas respuestas libres a esa cota. Son muestras del simulador, no huecos físicos. El modelo base queda intacto.

**Reproducción CPU:** `COSTA_TEST_TERRAIN=1 node --max-old-space-size=300 research/check-costa-baranda-tarima.mjs` desde la raíz; quitar `COSTA_TEST_TERRAIN` para cuadrícula plana. El ensayo usa el import vivo del worker y el nativo y cambia cuatro vigas sólo en memoria. Las comprobaciones virtuales muestrean el borde con radio de 0,32 m en cinco alturas, de −0,40 a +0,40 m sobre el piso. No se toca el producto ni se certifica una barandilla física.
