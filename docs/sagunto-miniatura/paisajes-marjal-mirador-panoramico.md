# Paisajes · Marjal dels Moros: Mirador panorámico

![Antes y después de la geometría del mirador, con la posición de la mesa y del tramo sureste en la ortofoto](paisajes-marjal-mirador-panoramico.webp)

## Qué se ha corregido

El contorno de OSM representaba la explanada, pero dibujar un bordillo pétreo sobre todo su perímetro cerraba también los dos encuentros con la senda. El modelo pasa a mostrar sólo el tramo sureste identificado: barandilla de postes y dos travesaños de madera, y mesa inclinada sobre dos patas, de frente claro y cabecera amarilla. El tramo representado supera los 16 m en planta; la altura sobre el suelo, el número de postes, los espesores y las dimensiones de la mesa son interpretativos. La grafía real de la mesa queda en la documentación fotográfica, no se simula el plano. El modelo no garantiza que el recorrido esté abierto al público.

## Contraste

- Dos tomas de autores distintos registran la mesa con la misma cabecera y la misma disposición de la barandilla: [Ramón Tamarit, agosto de 2025](https://s0.wklcdn.com/image_47/1435658/229074830/137253276.700x525.jpg) y [Ezequiel Soriano Ruiz, abril de 2026](https://s0.wklcdn.com/image_385/11554857/259824679/152055627.400x300.jpg). Las imágenes de autor se enlazan, no se redistribuyen.
- La [ortofoto ICV 2025 de 15 cm](https://dadesobertes.gva.es/es/dataset/ortofoto-de-2025-de-la-provincia-de-valencia-en-rgbi-y-de-15-cm-de-resolucion), WMS `2025PVAL0015_RGB`, sitúa la mesa como mancha clara y el tramo sureste como línea oscura junto a la explanada. Recorte en EPSG:4326 `-0.26166,39.62912,-0.26082,39.62976`, 512 × 512. La comparativa incluye un derivado en CC BY del ICV. No permite medir los alzados ni identificar con seguridad si la barandilla continúa detrás de la vegetación.
- Se conservan el relieve, el contorno geográfico, las sendas, cámaras, vegetación procedural, orden y coordenadas de las ocho paradas. No se añade suelo, ningún acceso nuevo ni verja en los lados no comprobados.

## Prueba

`node research/test-marjal-saladar-boardwalk.mjs --worker`: el código real comprueba el centro de la mesa y sus dos superficies, que los tres tramos tienen los dos travesaños, que desaparece el cordón y que la geometría ajena a la explanada no se altera. El digest del worker y el modelo nativo coincide. La comparación visual es una proyección CPU de la misma geometría; no equivale a una captura WebGL. El recorrido ligero, incluyendo la visita al mirador, se prueba con `python research/test-marjal-fototeca-browser.py <servidor-local>`.
