# Marjal dels Moros · qué representa cada contorno de agua

El Atlas clásico interpreta 16 láminas interiores a partir de contornos de OSM; sus cotas son editoriales. El Atlas progresivo y el Simulador representan en 3D únicamente la cubeta piloto `osm-1134806034-0`, al oeste-noroeste del observatorio de l’Estany. No es la lámina de l’Estany, que se lee en la ortofoto, como el resto del agua interior. **Este inventario no añade, mueve ni eleva agua**.

La [ficha de la Generalitat para el humedal](https://mediambient.gva.es/documents/20550900/175086211/Ficha-05.pdf/c69e530d-3561-eff4-05e9-d679a1f0bf75?t=1670930539078#page=1) describe un sistema con aporte subterráneo, retornos de riego y regulación por canales, golas y bombeos. Ver agua en tres vuelos no establece su cota, su profundidad, un borde permanente ni que ocupe todo el contorno. El infrarrojo/rojo ayuda a leer agua y vegetación, pero no se usa como clasificación automática.

## Jardín y entorno de la Alqueria

![Siete contornos del Atlas clásico en cuatro ortofotos. Las láminas del jardín cambian entre vuelos y no tienen la misma lectura que la alberca al norte del huerto.](paisajes-marjal-inventario-agua-ceacv.webp)

- **Alberca al norte del Huerto Histórico (`223352307`).** La [guía del CEACV, p. 2](https://mediambient.gva.es/documents/20550103/91057945/Gu%C3%ADa%2Bde%2Brecursos%2Bdel%2BCEACV/dd051f58-1d7e-47e4-8973-de972ed532ca?version=1.1#page=2) la distingue del huerto y de los estanques del Jardín de los Paisajes Mediterráneos. El vaso rectangular con curvas sigue en los vuelos; dentro se ven sombras, claros y vegetación, no una superficie homogénea en las tres tomas. La cota del Atlas clásico y el terreno nativo sólo dejarían un 0,62% a la vista.
- **Estanque alargado al este del huerto (`223352301`).** Se reconoce el núcleo oscuro en las tres fechas, y el remate sur no tiene toda la misma lectura. El relieve territorial no deja ver una lámina a la cota editorial de 2,88 m (mediana nativa de 3,014 m). No se tapa la vegetación de orilla ni se copia la cota a 3D por aproximación.
- **Estanque al norte del anterior (`223352297`).** Contorno bien situado entre paseos y copas, superficie parcialmente oculta. La profundidad no se documenta y el relieve nativo oculta por completo la cota clásica.
- **Islas y ramales del jardín (`2998825`).** En 2021 se distinguen algunos tramos oscuros alrededor de las islas; en las tomas posteriores se ve más cubierta vegetal y suelo. Hay una [foto a pie de marzo de 2026](https://s2.wklcdn.com/image_203/6119967/253200803/148932104.400x300.jpg) con agua somera junto a una pasarela, pero no fija un punto único del jardín ni la extensión del agua.
- **Piezas pequeñas (`226441792`, `226441794`, `226441795`).** Las dos del sur muestran cobertura y borde variable; la última mide sólo unos 18 m² al lado de los tablares del huerto. No se puede inferir su cota o estado a partir de una retícula de 5 m ni confundirla con la alberca, el aljibe o el pozo.

## Complejo sur, separado de las aguas de jardín

![Nueve contornos, con el piloto marcado en rosa. L’Estany y las cubetas vecinas se distinguen, pero los distintos vuelos no reproducen la misma línea mojada.](paisajes-marjal-inventario-agua-sur.webp)

- **Piloto `1134806034`.** La cubeta se distingue en los tres vuelos y 98,58% de su huella editorial queda por debajo de la cota 0,12 m en el modelo territorial. Es la única que supera el filtro conservador completo. [Comparación 3D y alcance](paisajes-marjal-agua-piloto.md).
- **Cubeta vecina `1134806029`.** Hay un núcleo de agua corroborado en 2021, 2024 y 2025. Deja 95,03% de huella continua bajo la cota 0,12 m, pero sólo 70,69% de borde bajo ella. Se mantiene la ortofoto: ni ampliar la lámina ni mover el borde o el terreno para superar el filtro.
- **L’Estany de Puçol `1134806026`.** Es otro contorno, no el del piloto. La cota clásica 0,88 m dejaría visible sólo el 23,00% de su huella y 23,15% del borde. Ni los islotes ni el borde de l’Estany se sustituyen.
- **Cubetas `1134806025` y `1134806035`.** Alternan amplios sectores de agua, zonas someras y vegetación entre fechas. El soporte interior a la cota clásica es del 38,54% y 31,87%, respectivamente.
- **Láminas estrechas junto al cordón y la Gola (`1134806030`, `1134806031`, `1134806032`, `15355508`).** El infrarrojo muestra agua en las zonas bajas pero también vegetación y cortes de ribera. Cada geometría tiene entre 20,71% y 43,73% de soporte interior; no se convierten en un corredor inundado continuo.

## Cómo se verificó

- `node research/audit-marjal-water-footprints.mjs . resultado.json` proyecta los contornos con la misma función que usa el escenario territorial y muestrea el relieve de `makeSampler(loadElevation(world.terrain))` cada **0,5 m**. La malla nativa en esta zona es de **5 m**; 0,5 m es sólo un paso analítico dentro de ese relieve interpolado, no una observación extra. Se comprueba área visible, continuidad y borde. [Resultados para cada ID](paisajes-marjal-inventario-agua-qa.json).
- Ortofoto color del [IGN/PNOA 2021 y 2024](https://pnoa.ign.es/pnoa-imagen/ortofotos-pnoa-anuales), licencia CC BY 4.0, y [ICV 2025 en RGB e IRG](https://dadesobertes.gva.es/es/dataset/ortofoto-de-2025-de-la-provincia-de-valencia-en-rgbi-y-de-15-cm-de-resolucion), licencia CC BY. WMS 1.1.1, EPSG:4326, norte arriba: CEACV `-0.2673,39.63065,-0.26465,39.63400` 1240 × 1240; sur `-0.26735,39.61604,-0.25490,39.62542` 1840 × 1840. Contornos [© colaboradores de OpenStreetMap](https://www.openstreetmap.org/copyright), ODbL. La composición recorta, rotula y comprime, sin alterar los contenidos de los vuelos.
