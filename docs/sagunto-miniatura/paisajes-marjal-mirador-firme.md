# Marjal dels Moros · firme del mirador panorámico

La explanada de grava y tierra del mirador desaparecía en buena parte dentro de la loma en el Atlas progresivo y el Simulador. El área cartografiada ya existía: no se añade otro sitio, un mirador, una rampa ni un acceso. No se toca el relieve ni se afirma una cota o pendiente de obra.

## Qué se pudo comprobar

- Dos autores fotografiaron la misma explanada con grava y suelo mezclado antes del borde de madera: [Places Bonitos, abril de 2022](https://placesbonitos.wordpress.com/2022/04/20/marjal-dels-moros-pucol-sagunto/) y [foto de campo del 30 de octubre de 2026](https://s1.wklcdn.com/image_479/14381784/293862800/169835644.700x525.jpg), atribuida a [su itinerario](https://es.wikiloc.com/rutas-senderismo/marjal-dels-moros-sagunto-293862787). La [Societat Excursionista de València](https://societatexcursionistadevalencia.org/ruta-marjal-dels-moros/) también sitúa el punto junto al ramal que continúa hacia el CEACV. Las fotos externas sólo se enlazan.
- [PNOA 2021/2024](https://pnoa.ign.es/pnoa-imagen/ortofotos-pnoa-anuales) e [ICV 2025 RGB e IRG](https://dadesobertes.gva.es/es/dataset/ortofoto-de-2025-de-la-provincia-de-valencia-en-rgbi-y-de-15-cm-de-resolucion), WMS 1.1.1 EPSG:4326, extensión `-0.26175,39.62905,-0.26075,39.62982` 512 × 512. La ortofoto permite contrastar los dos encuentros con la senda y la mancha clara de la explanada, pero las sombras y la vegetación impiden medir la prolongación exacta de la barandilla. No se añaden tramos de barandilla ni se deducen especies o accesibilidad de estas tomas.
- La geometría general asignaba losas al [contorno de la explanada en OSM](https://www.openstreetmap.org/way/164648414), aunque la ficha cartográfica dice suelo y las fotografías muestran árido. De 4.517 puntos muestreados, 4.386 quedaban bajo el MDT nativo de 5 m (desviación máxima 1,094 m). Contra la malla realmente dibujada, quedaban enterrados 4.226 de 4.517 en detalle alto y 3.516 de 4.517 en detalle medio. El tramo vecino de bajada este tiene un diagnóstico separado: hasta 10,2 cm enterrado en el modelo, pero no se modifica con la explanada.

## Cómo se representa

Sólo la ficha territorial exacta `w164648414`. La misma huella de aproximadamente 282 m² se recorta contra las caras de la tesela que se dibuja en ese momento; en detalle alto y medio queda a 1,8 cm de éstas como separación visual, sin cambiar ninguna rasante. Al alejarse permanece la ortofoto, sin paño flotante. La textura de grava es procedimental, sin copiar juntas ni fotografías, y se funde en medio metro antes del borde. Se mantienen los caminos, el umbral topográfico de la loma, las barandillas, el panel, las ocho paradas y la navegación. No se usan estos metros como levantamiento del terreno ni como información sobre acceso físico.

`node research/test-marjal-panoramica-ground.mjs`: mide la explanada anterior y las dos densidades de la malla visible; comprueba el identificador, la huella exacta, el exterior, las teselas contiguas y que el terreno y la red no se alteran. [Resultados CPU](paisajes-marjal-mirador-firme-qa-cpu.json). El Atlas clásico no usa este paño territorial.


## Comparativa y límite de tinta

![La explanada desde cerca y en vista semicenital, en el Atlas progresivo y el Simulador: antes, prueba V1 retenida y acabado V2.](paisajes-marjal-mirador-firme-visores.webp)

V1 devolvía la superficie a la cota que se dibuja, pero la cinta marrón ya existente destacaba demasiado contra la grava. V2 modula sólo el tono del paño entre 1,58 y 3,15 m del eje existente. Set de 30.456 texels visibles: cambia el RGB de 12.184, todos a menos de 3,15 m del eje; el resto del color y todo el alfa se conservan. Es una transición interpretativa de grava a tierra, no una textura del camino ni una medición de color. [Control CPU del tono](paisajes-marjal-mirador-firme-qa-tono.json).

En ambos visores, la prueba de cerca y a media distancia conserva el encuentro sin pintar fuera del contorno ni levantar una pieza. Las dos muestras de contraste cercano bajan de 98,6 a 79,9 y de 93,7 a 62,1 en distancia RGB; a distancia media las muestras son mixtas, con el efecto restringido al borde. No son valores fotométricos de la explanada real. La prueba 150 → 60 → 24 → 6 → 150 confirma que se retiran geometría, textura y material al alejarse y que vuelven al acercarse. De lejos no se añade suelo sobre la ortofoto. Repetidos cuatro controles de firme y navegación, galería del mirador y cuatro rutas en plano/ligero, sin errores de JavaScript o HTTP. [Resultados, cámaras y niveles](paisajes-marjal-mirador-firme-qa-visores.json).

Probado en WebKit con WebGL2; no se ha verificado en Safari físico ni WebGPU.
