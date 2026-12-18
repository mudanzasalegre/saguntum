# Paisajes · Marjal dels Moros: Observatori de les Fotges

La parada `marjal-moros/fotges` mostraba una plataforma baja y abierta. La sustituye la caseta que aparece en dos series de campo de 2025: tablones horizontales, dos paños cerrados en el frente, entrada en el extremo NE, cubierta de un faldón y pantallas de cañizo a ambos lados. Sólo se recrea el cañizo inmediato; no se ha medido la longitud total. Se mantienen los enlaces, camino, coordenadas y cámara de esta parada, además de los restantes observatorios.

## Fuentes y límites

- El [plano del CEACV](https://mediambient.gva.es/documents/20550103/169924854/POSTERS%2BMARJAL%2BDELS%2BMOROS.pdf/80a6c3a4-8363-4c1d-a37d-5395c4c927ec?t=1599818503737#page=2) y el [nodo 1762583848 de OpenStreetMap](https://www.openstreetmap.org/node/1762583848) sitúan el observatorio frente a la laguna de les Fotges.
- [Febrero de 2025, vista desde el acceso](https://s2.wklcdn.com/image_185/5570345/200812265/123195830.700x525.jpg) y [agosto de 2025, vista desde el otro extremo](https://s0.wklcdn.com/image_47/1435658/229074823/137253258.700x525.jpg). Ambas vistas distinguen dos paños cerrados de tablón, una entrada abierta y los cañizos longitudinales. El [interior visto desde la propia puerta](https://s0.wklcdn.com/image_385/11554857/259824677/152055609.400x300.jpg) confirma el banco y la ranura de observación; no confirma todos los tabiques ni las cotas interiores. Se enlazan las imágenes, sin copiarlas.
- En la [ortofoto ICV 2025 de 15 cm](https://dadesobertes.gva.es/es/dataset/ortofoto-de-2025-de-la-provincia-de-valencia-en-rgbi-y-de-15-cm-de-resolucion), WMS `2025PVAL0015_RGB`, el recorte EPSG:4326 `-0.25785070,39.63087770,-0.25697070,39.63155770` a 504 × 504 px distingue la cubierta de aproximadamente 6,3 × 3 m, alargada NE–SO y con el camino al SE. No se corrige la altura del terreno ni se afirma el estado actual de apertura.

## Comprobaciones

`node research/test-marjal-saladar-boardwalk.mjs --worker` comprueba techo de 6,30 × 3,00 m, el frente izquierdo cerrado y la entrada del extremo NE abierta por rayos, identidad de malla a más de 6 m y paridad exacta entre trabajador y Simulador nativo. `--comparison-fotges <figura.svg>` genera la [comparativa de la geometría](paisajes-marjal-fotges-visores.webp) sin ortofoto ni vegetación. No se trata de una captura del sitio público.
