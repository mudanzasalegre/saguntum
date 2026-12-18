# Paisajes · Marjal dels Moros: Observatori de la Mar

![Comparación exterior, huella de la caseta en la ortofoto y lectura interior de las ranuras](paisajes-marjal-observatori-mar-visores.webp)

Al pie de la pista litoral se pasa de un tablero abierto genérico a la caseta baja de tablones que aparece en las fotografías. La fachada del camino tiene un frente cerrado a la izquierda y una entrada abierta a la derecha, con dos riostras superiores y un umbral corto. La cubierta de teja coincide en huella y orientación con la ortofoto. Se materializa una sola cubierta: la del modelo sustituye el duplicado cartográfico `1134646147`; no se excluye ningún otro edificio vecino.

En el interior se distinguen la ranura larga hacia el humedal, el poste que la divide, dos aperturas laterales, la cara interior del tablero ornitológico y los apoyos vistos de la cubierta. El texto y los dibujos de aves no se replican. Los alzados, la anchura de las aberturas, la posición de las maderas menores y la pendiente de la cubierta son interpretativos. No se toca el relieve, no se añade una novena parada ni se confirma el paso presencial; las imágenes se ofrecen como contexto de la parada del saladar.

## Fuentes

- [Exterior, Ezequiel Soriano Ruiz, abril de 2026](https://s1.wklcdn.com/image_385/11554857/259824672/152055373.400x300.jpg). Muestra el acceso derecho desde la pista, el revestimiento frontal, las riostras y la teja.
- [Interior, Pedro de Castro, noviembre de 2026](https://s0.wklcdn.com/image_77/2310721/298507352/172477023.700x525.jpg), su [encuadre del tablero de aves](https://s0.wklcdn.com/image_77/2310721/298507355/172477047.700x525.jpg) y la [toma de bigmombee, enero de 2022](https://s2.wklcdn.com/image_21/634113/92066101/60148028.400x300.jpg). Las imágenes coinciden en la disposición de los huecos; sólo se enlazan, no se redistribuyen.
- [Ortofoto del ICV de 15 cm de 2025](https://dadesobertes.gva.es/es/dataset/ortofoto-de-2025-de-la-provincia-de-valencia-en-rgbi-y-de-15-cm-de-resolucion), WMS `2025PVAL0015_RGB`, recorte EPSG:4326 de 512 × 512: `-0.25254,39.62449,-0.25165,39.62521`. Cubierta representada ≈4,98 × 3,34 m en planta, no un levantamiento. El recorte de la figura deriva de la ortofoto ICV en CC BY.

## Comprobación

`node research/test-marjal-saladar-boardwalk.mjs --worker` comprueba los vanos con rayos, el poste, el tablero bajo la ranura, la huella de la cubierta, la exclusión del duplicado, y que no cambie la carpintería fuera de la caseta ni el orden de las ocho paradas. Digest idéntico en el Simulador nativo y el worker. Las vistas de la figura son proyecciones CPU, no capturas WebGL. `python research/test-marjal-fototeca-browser.py <servidor-local>` verifica las referencias de exterior e interior en el álbum de la parada pertinente, incluido el lector ligero.
