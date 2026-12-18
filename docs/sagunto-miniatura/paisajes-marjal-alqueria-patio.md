# Paisajes · Marjal dels Moros: patio de la Alqueria dels Frares

La parada `marjal-moros/ceacv` mostraba un bloque continuo donde la Alqueria dels Frares tiene un patio abierto. Se conserva la huella exterior y la altura provisional del volumen anterior, y se abre una parte interior de aproximadamente 109 m². El bloque genérico de OSM `164651541` se excluye cuando está activo el modelo de detalle para que no vuelva a cubrir el patio. Siguen sin reproducirse en detalle las pendientes y alturas de cada cubierta ni la distribución interior.

## Evidencias

- La [guía del CEACV, páginas 5 y 6](https://mediambient.gva.es/documents/20550103/91057945/Gu%C3%ADa%2Bde%2Brecursos%2Bdel%2BCEACV/dd051f58-1d7e-47e4-8973-de972ed532ca?version=1.1#page=5) identifica el patio central, el pozo, el abrevadero y el lavadero. Su esquema distingue el patio, cocina, horno, estancias y aljibe; no es un levantamiento acotado. No se modelan aún utensilios o recorridos interiores a partir de ese diagrama.
- La [ortofoto ICV 2025 de 15 cm](https://dadesobertes.gva.es/es/dataset/ortofoto-de-2025-de-la-provincia-de-valencia-en-rgbi-y-de-15-cm-de-resolucion), WMS `2025PVAL0015_RGB`, confirma el hueco sobre el recinto. Recorte en EPSG:4326 `-0.26696000,39.63206000,-0.26590000,39.63300000` a 720 × 828 px. La huella [OSM 164651541](https://www.openstreetmap.org/way/164651541) queda como referencia exterior. Se trazó un hueco prudente dentro del claro visible; la cifra de área describe el modelo, no una medición topográfica del patio.
- [Comparativa en planta](paisajes-marjal-alqueria-patio.webp). Gráfico de la huella antes/después, sin fotogramas de la ortofoto ni otras fotografías copiadas.

`node research/test-marjal-saladar-boardwalk.mjs --worker` comprueba cinco rayos que atraviesan el patio, uno que se detiene en una crujía, exclusión del bloque genérico, guías sincronizadas y posiciones idénticas entre el modelo nativo y el trabajador del Simulador. No se afirma que la visita física esté abierta ni que el interior esté terminado.
