# Paisajes · Marjal dels Moros: Huerto Histórico del CEACV

![Ortofoto del Huerto Histórico y trazado de los dieciséis cuadros reconstruidos sin cerrar los caminos ni el círculo central](paisajes-marjal-huerto-historico-visores.webp)

Al noreste de la Alqueria dels Frares la ortofoto distingue un huerto geométrico, separado del Jardín de los Paisajes Mediterráneos. Antes aparecía con una superficie agrícola continua. El modelo añade los dieciséis cuadros y bandas bajas de tierra/cubierta vegetal orientativa, dejando libres los caminos de la retícula y la rotonda. No se recrean especies concretas, cultivos vivos, medidas exactas de bancales, sistemas de riego ni asignaciones de épocas dentro del huerto. La foto corresponde a 2025. No se altera la malla de terreno, el itinerario, la cámara, la Alqueria ni los dos jardines adyacentes.

## Fuentes

- La [ficha oficial del Huerto Histórico del CEACV](https://mediambient.gva.es/documents/20550103/162192295/HUERTO.pdf#page=1) describe cuatro ámbitos didácticos: romano, árabe, posterior al descubrimiento de América y actual. No permite asignar cada parcela visible a un ámbito. El [plano fotografiado durante la visita del Taller de Empleo del Ayuntamiento en marzo de 2016](https://telagerencia2.wordpress.com/2016/04/06/centro-de-educacion-medioambiental-de-la-comunidad-valenciana-ceacv/) identifica el recinto geométrico junto a la Alqueria y distingue el Huerto Histórico de los jardines contiguos. El plano sólo se enlaza.
- La [ortofoto ICV 2025 de 15 cm](https://dadesobertes.gva.es/es/dataset/ortofoto-de-2025-de-la-provincia-de-valencia-en-rgbi-y-de-15-cm-de-resolucion), WMS `2025PVAL0015_RGB`, recorte EPSG:4326 de 950 × 1030 `-0.26896,39.63030,-0.26390,39.63453`, confirma los dieciséis cuadros. El álbum y esta lámina usan recortes de la ortofoto ICV en CC BY.
- El [camino perimetral en OSM](https://api.openstreetmap.org/api/0.6/way/223352296.json) y la [rotonda de la retícula](https://api.openstreetmap.org/api/0.6/way/223352302.json) respaldan la posición de las capas. Las bandas no representan una rasante medida. La geometría queda por encima de la malla de terreno existente sin modificarla.

## Comprobación

`node research/test-marjal-saladar-boardwalk.mjs --worker` prueba con rayos cada uno de los dieciséis cuadros, los dos ejes de caminos y el perímetro circular que preserva la plaza. Verifica la paridad del modelo nativo y el worker, y que no cambian cámara ni vegetación fuera de la capa. `python research/test-marjal-fototeca-browser.py <servidor-local>` comprueba la foto propia del huerto y las demás referencias de la Alqueria en los lectores planos. El esquema compara huella y composición a nivel de datos, no constituye una captura del render 3D.
