# L’Estany · Los tablones se ven sin una segunda pasarela encima

La [comparación de la visita](paisajes-marjal-estany-dos-superficies.md) encontró que el tablero genérico del Atlas progresivo y Simulador cubría el eje de los tablones ya modelados. En las [fotos de llegada de 2024](https://s0.wklcdn.com/image_291/8731440/165803852/103709205.400x300.jpg) y [de 2025](https://s2.wklcdn.com/image_47/1435658/229074807/137253203.700x525.jpg) se ve una sola tarima. La ortofoto ICV fija el trazado horizontal, no su altura ni el estado de acceso.

## Únicamente cambia el dibujo superpuesto

La reserva se separa sólo para el tramo de la pasarela de l’Estany, con sus dos nodos y cotas digitales exactas. Se oculta cuando los tablones de la misma pasarela ya están montados y visibles; reaparece al apagar Patrimonio o descargar esa malla. No se toca el trazado de marcha, la altura de los pies, el suelo, las barandillas, el agua ni la colisión. Si cambian las anclas del tramo, permanece el dibujo genérico. El corte no se aplica a otras pasarelas ni añade recursos de red.

En las vistas de eje, perfil y encuentro con el Camí se ve ahora la madera transversal sin la franja oscura superpuesta. No apareció un hueco nuevo al inicio: siguen viéndose el borde elevado y la pequeña discontinuidad preexistente del firme. No se ha rellenado ni se ha bajado el tablero para acomodar la marcha. Las capturas con Patrimonio apagado quedaron idénticas a la base, y al restaurarlo volvió la vista sin duplicación. En los nueve puntos observados por visor se conservaron el apoyo de marcha y la decisión de paso; el banco CPU comprobó otros estados de carga y descarga, cinco vías vecinas y cambios de nodos/cotas. En la prueba conjunta se verificaron ocho paradas en ambos visores y sus alternativas en plano.

![Antes y después en Atlas progresivo y Simulador](paisajes-marjal-estany-tablones-visores.webp)

[Comparación al comienzo de la pasarela](paisajes-marjal-estany-tablones-umbral.webp) · [Pruebas reproducibles](paisajes-marjal-estany-tablones-prueba.json). El [diagnóstico previo](paisajes-marjal-estany-dos-superficies.md) explica por qué no se modifica el cálculo de las alturas de paso. No se reconstruye un acceso, ni se afirma el estado del puente físico. Son comprobaciones en WebKit emulado, no Safari físico ni WebGPU.
