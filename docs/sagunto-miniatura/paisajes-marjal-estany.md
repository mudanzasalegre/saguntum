# Paisajes · Marjal dels Moros: Observatori de l’Estany

![Geometría antes y después; la torre abierta se ajusta al lado sureste del final de la pasarela](paisajes-marjal-estany-visores.webp)

## Qué cambia

Se alinea el rellano bajo con el último tramo de la pasarela trazada y, a su sureste, se sitúa la torre abierta de cuatro postes y barandilla a tres alturas. En las fotos se reconoce el acceso a la escalera desde el tablero continuo y la mesa de identificación de aves al otro lado. Sólo se abre la barandilla del borde sureste junto al rellano, no la del resto de la pasarela. El tablero conserva cota y trazado; no cambian laguna, terreno, vegetación, posición de cámara, paradas ni indicaciones de acceso. Los nueve peldaños, la elevación de 1,78 m sobre el rellano y la sección de la carpintería son aproximaciones; la señal de aves no se reproduce literalmente.

## Fuentes

- La [toma de llegada de Btt MonoPlato, abril de 2024](https://s0.wklcdn.com/image_291/8731440/165803852/103709205.400x300.jpg) y la [vista próxima de Ramón Tamarit, agosto de 2025](https://s2.wklcdn.com/image_47/1435658/229074807/137253203.700x525.jpg) muestran la misma torre sin cubierta, a la izquierda según se llega, con el arranque lateral de la escalera desde la plataforma. La imagen de 2025 permite identificar las riostras vistas y los tres travesaños del nivel elevado.
- La [foto de la mesa ornitológica, octubre de 2025](https://s1.wklcdn.com/image_23/714430/236576682/140921260.400x300.jpg) documenta la forma inclinada y el borde amarillo. Las tres fotos de autor sólo se enlazan.
- [Ortofoto ICV 2025 de 15 cm](https://dadesobertes.gva.es/es/dataset/ortofoto-de-2025-de-la-provincia-de-valencia-en-rgbi-y-de-15-cm-de-resolucion), WMS `2025PVAL0015_RGB`, recorte EPSG:4326 de 512 × 512: `-0.25730,39.61862,-0.25647,39.61924`. Permite reconocer el tablero y el desplazamiento lateral de la torre respecto al extremo cartografiado, no levantar los alzados de madera. La comparativa incluye un derivado en CC BY del ICV. No debe inferirse que la torre o la pasarela estén abiertas al público.

## Prueba

`node research/test-marjal-saladar-boardwalk.mjs --worker` mide la unión del tablero y el rellano, cuatro controles de altura de la barandilla previa al cambio y los nueve peldaños del tramo añadido. También comprueba las coordenadas de las ocho paradas, el encuadre del observatorio y la malla ajena al conjunto; navega por el álbum propio de l’Estany en `python research/test-marjal-fototeca-browser.py <servidor-local>`. Se verifica la paridad del worker con el Simulador nativo. La figura es una proyección CPU, no una captura WebGL.
