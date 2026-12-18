# Paisajes · Marjal dels Moros: Observatori del Senillar

La parada `marjal-moros/senillar` mostraba una plataforma baja sin techo. Se sustituye por una atalaya de madera con cubierta a dos aguas, parte inferior abierta con riostra en X y escalera lateral al sureste. La cámara, el punto de la parada y su enlace son los mismos. No se modifican el terreno, las láminas de agua, el recorrido físico ni otros observatorios.

## Identificación y geometría

- El [plano del CEACV](https://mediambient.gva.es/documents/20550103/169924854/POSTERS%2BMARJAL%2BDELS%2BMOROS.pdf/80a6c3a4-8363-4c1d-a37d-5395c4c927ec?t=1599818503737#page=2) y el [nodo 1762583846 de OpenStreetMap](https://www.openstreetmap.org/node/1762583846) distinguen el Senillar del Estany y de les Fotges.
- La [foto de campo de 2022](https://s2.wklcdn.com/image_67/2010491/120233286/77170310.400x300.jpg) muestra la estructura elevada, el frente abierto con balaustres verticales, la riostra, el cartel fijado bajo el tablero y la escalera lateral. La [imagen de 2024](https://s2.wklcdn.com/image_291/8731440/165803856/103709924.400x300.jpg) confirma el panel y los apoyos bajo el tablero. Las fotos externas se enlazan, no se incorporan al repositorio.
- La [ortofoto ICV 2025 de 15 cm](https://dadesobertes.gva.es/es/dataset/ortofoto-de-2025-de-la-provincia-de-valencia-en-rgbi-y-de-15-cm-de-resolucion), WMS `2025PVAL0015_RGB`, muestra la cubierta de dos faldones y el arranque lateral junto al camino. Recorte en EPSG:4326 `-0.25667840,39.62623310,-0.25579840,39.62691310` a 504 × 504 px. La lectura aproximada de cuatro esquinas da 4,0 × 3,35 m, con cumbrera NE–SO. El centro queda a menos de un metro del punto cartografiado, que no se mueve.
- La ortofoto permite acotar planta y orientación, no el vuelo exacto, la altura de tablero, el número real de peldaños ni el estado de apertura. Las cotas verticales, la sección de madera y el escalonado son interpretativos. La maqueta no debe usarse como referencia de accesibilidad física.

## Comprobaciones

`node research/test-marjal-saladar-boardwalk.mjs --worker` compara las posiciones del trabajador frente a las del Simulador nativo. También verifica la cubierta de 3,96 × 3,38 m, diez niveles descendentes en la escalera modelada, geometría idéntica más allá de 6 m, ocho paradas y dos copias de la guía en sincronía. `--comparison-senillar <figura.svg>` genera una [comparativa de la geometría](paisajes-marjal-senillar-visores.webp) sin imágenes externas, relieve ni vegetación. La prueba no verifica la web pública ni un dispositivo físico.
