# Huerto Histórico del CEACV: desajuste de la corona central

**Diagnóstico, sin cambio en 3D ni galería.** Runtime contrastado: `9b9b9a418a9de91215b18a48918b397d9e75fb31`. No es la planta solar ni el jardín de estanques; corresponde al mismo recinto de dieciséis cuadros de huerto ya representados.

## Lo que sí puede afirmarse

El [dibujo del CEACV, p. 2](https://mediambient.gva.es/documents/20550103/91057945/Gu%C3%ADa%2Bde%2Brecursos%2Bdel%2BCEACV/dd051f58-1d7e-47e4-8973-de972ed532ca?version=1.1#page=2) distingue el círculo en medio de las cuatro entradas de la retícula. No es un levantamiento y su color no acredita agua. En el mismo recorte de [PNOA 2021/24](https://pnoa.ign.es/pnoa-imagen/ortofotos-pnoa-anuales) e [ICV RGB 2025](https://dadesobertes.gva.es/es/dataset/ortofoto-de-2025-de-la-provincia-de-valencia-en-rgbi-y-de-15-cm-de-resolucion), el disco se reconoce como una forma distinta del firme en las tres tomas. Al menos 2021 y 2025 muestran porciones claras del borde; no se deducen altura, vegetación, depósito ni función. WMS en los recortes guardados del inventario de agua: `-0.2673,39.63065,-0.26465,39.63400`, EPSG:4326, norte arriba, 1.240 × 1.240, ≈0,183 × 0,300 m/píxel (del recorte, no nativo). Ventanas de inspección manual en píxeles desde cero, formato oeste,norte,este,sur: 2021 `669,352,703,372`; 2024 `670,354,704,374`; 2025 `668,351,706,373`. El núcleo interior se recorta unos píxeles para no convertir el borde fotográfico en una medida de precisión. Capas originales IGN/SCNE CC BY 4.0, ICV CC BY. La lámina es un dibujo nuevo y no incluye píxeles de los vuelos.

El centro medio de los nodos de [`223352302` OSM](https://www.openstreetmap.org/way/223352302) está en X/Z `[4648,840;4401,837]` de la escena. El centro leído en los vuelos está **1,40–1,99 m más al norte** (ICV 2025 `[4649,207;4399,842]`). No se traslada directamente esa diferencia al modelo porque ambas representaciones no son el mismo objeto: los nodos son el eje de un paseo, no el perímetro material del disco. La evidencia negativa se obtiene al comparar la **faja de pavimento** con los píxeles de borde.

| Vuelo | Muestras de borde y pavimento clásico (ancho 1,60) | Muestras de borde y `streetGeometry` territorial (ancho 1,65) |
| --- | ---: | ---: |
| PNOA 2021 | 193 / 950 | 201 / 950 |
| PNOA 2024 | 12 / 588 | 13 / 588 |
| ICV 2025 | 385 / 972 | 394 / 972 |

Classic: distancia al eje menos semiancho genérico, no un render. Territorial: rayo vertical contra malla construida por el constructor real con 13 subtramos de `dist/assets/network/4_4.json` para la corona y sus cuatro entradas. En 2025 hay además 14/1.645 y 15/1.645 impactos en el núcleo conservador. La malla de camino territorial está ≈0,196 m por encima de la rasante nativa donde cruza el borde de 2025; no es una altura medida del pavimento real. Trasladar sólo la corona 2025 deja las cuatro conexiones a 0,42/1,10/1,83/1,54 m de su eje en `223352269`,`223352286`,`223352309`,`223352311`, respectivamente (en las coordenadas originales las cuatro comparten nodo). No se tapa ni se recorta el trazado existente, no se mueve el agua, no se sugiere un acceso.

**Decisión:** retener la forma actual. Para intentar un acabado localizado posterior hay que trazar en la ortofoto el contorno exterior de la corona **y las cuatro transiciones** al mismo tiempo, preservando los conectores, los anchos practicables del escenario y la ruta real. Comparar ambos visores y no convertir un borde de color en un resalto o vaso. No se toca el Camí ni se amplía el huerto. [La figura diagnóstica](./paisajes-marjal-huerto-corona-diagnostico.webp) muestra la intersección en la maqueta, no en el camino real. Los esquemas reutilizan sólo geometría OSM atribuida y envolventes propias.

## Reproducir

Desde la raíz, `node --input-type=module < research/mobile-atlas/check-marjal-corona.mjs` genera los [resultados](../../research/mobile-atlas/marjal-corona-cpu.json). `python research/mobile-atlas/draw-marjal-corona.py --repo . --output <archivo.webp>` dibuja la lámina. No representa circulación o agua en la isla.
