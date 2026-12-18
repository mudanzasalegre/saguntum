# Paisajes · Marjal dels Moros: Observatori de l’Era

La parada `marjal-moros/era` tenía una plataforma baja con pantalla. La sustituye la caseta elevada que se ve al borde de la explanada: entramado abierto por debajo, cubierta de un faldón, entrada alta con escalera frontal y ranuras de observación hacia la laguna. El punto de la visita y las cámaras se mantienen. El centro de la cubierta se sitúa aproximadamente 1,45 m al este y 0,67 m al sur de ese punto, sin cambiar el terreno ni el camino.

## Fuentes y límites

- El [plano del CEACV](https://mediambient.gva.es/documents/20550103/169924854/POSTERS%2BMARJAL%2BDELS%2BMOROS.pdf/80a6c3a4-8363-4c1d-a37d-5395c4c927ec?t=1599818503737#page=2) y el [nodo 10577688108 de OpenStreetMap](https://www.openstreetmap.org/node/10577688108) distinguen l’Era del resto de observatorios.
- La [foto de Ramón Tamarit de agosto de 2025](https://s1.wklcdn.com/image_47/1435658/229074834/137253301.700x525.jpg), atribuida a l’Era en la [ruta original](https://es.wikiloc.com/rutas-senderismo/observatori-de-lestany-mirador-marjal-dels-moros-y-observatori-de-lera-desde-playa-de-puzol-229074799), permite distinguir los soportes altos, la escalera desde la explanada, la franja abierta trasera y los huecos laterales. El cartel exterior se representa como panel, sin facsímil. No se ha copiado la foto.
- La [ortofoto ICV 2025 de 15 cm](https://dadesobertes.gva.es/es/dataset/ortofoto-de-2025-de-la-provincia-de-valencia-en-rgbi-y-de-15-cm-de-resolucion), WMS `2025PVAL0015_RGB`, confirma la huella y la orientación NE–SO de la cubierta. Recorte en EPSG:4326 `-0.26673620,39.62413500,-0.26585620,39.62481500` a 504 × 504 px. La huella medida en planta es aproximadamente 4,3 × 2,2 m. La rasante del patio no se deduce de la imagen.
- Alturas, escuadrías y peldaños de la maqueta son interpretativos. No se afirma la fecha exacta de instalación, la causa de cambios anteriores ni el estado de apertura. No se cartografía el edificio como acceso físico.

## Comprobaciones

`node research/test-marjal-saladar-boardwalk.mjs --worker` comprueba cubierta de 4,30 × 2,20 m, siete niveles de escalera descendente en la maqueta, identidad de malla a más de 6 m, ocho paradas y paridad exacta entre trabajador y Simulador nativo. `--comparison-era <figura.svg>` genera la [comparativa de la geometría](paisajes-marjal-era-visores.webp) sin ortofoto ni vegetación. La prueba no verifica el sitio público ni un dispositivo físico.
