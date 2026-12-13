# Visita 16 · Revoco y placa del reverso de Almenara

Al mirar el arco bajo desde la plaza de Almenara, a mano derecha se distingue un paño de revoco entre el ladrillo parcialmente visto y el retorno del muro. Ahora ese paño y la placa de obra se leen sobre el mismo frente en ambos visores. La placa queda junto al arco, no encima. El rótulo pintado dentro de la bóveda es otra pieza y no se modifica.

## Fuentes y límites

- [SEGIPSA, foto de conjunto](https://www.segipsa.es/wp-content/uploads/2025/05/CASTILLO-DE-SAGUNTO-1.jpg) y [detalle de la placa](https://www.segipsa.es/wp-content/uploads/2025/05/CASTILLO-DE-SAGUNTO-2.jpg). La primera sitúa el arco bajo, el pavimento claro y el paño. La segunda distingue el revoco, una placa con cuatro fijaciones y otro cartel azul exento, con dos patas. Se publicaron en la [ficha de la consolidación](https://www.segipsa.es/proyecto/consolidacion-y-restauracion-del-castillo-de-sagunto/); no consta fecha exacta de las tomas. Las originales se enlazan, no se incorporan al modelo.
- [Vista de Ricsol desde Almenara, publicada en 2022](https://castillosricsol.es/wp-content/uploads/2022/03/sagunto-20.jpg). Permite identificar el mismo arco segmental y el paño, a la derecha y bajo el conjunto de escaleras. No se usa para fechar la placa ni para afirmar que ese encuadre se tomó en 2022.
- La forma del paño, el tono y la posición relativa de la placa son interpretaciones. No se reproduce el texto ni se calcan los logotipos. No se ha situado en 3D el cartel azul sobre el firme, porque no se ha verificado su posición en planta.

## Comprobación

El módulo compartido `dist/js/castle-almenara.js` añade un paño superficial y una placa de poco vuelo. No modifica la fábrica base, la bóveda, los dos accesos, el firme, el rótulo pintado ni las hojas de madera. Los dos ensambladores producen geometría idéntica en los tres niveles comprobados. Sus 816 intersecciones de prueba a través del paso no cambian (272 por nivel); las medidas de 9 rayos sobre el paramento confirman el pequeño resalte y que el borde exterior no se desplaza. La [captura comparativa](../../dist/assets/visitas/castle/fotos/almenara-revoco-placa-visores.webp) usa el mismo encuadre, iluminación y fondo simplificado. Galería y enlace de la foto comprobados en los dos visores para 390 y 1040 px; no aparecen en la parada del Foro. La lámina se mantiene sin WebGL.
