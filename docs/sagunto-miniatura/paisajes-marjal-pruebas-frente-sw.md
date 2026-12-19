# Marjal · Regresión del frente suroeste de la Alqueria

La prueba del Saladar comparaba toda la Alqueria al habilitar o quitar `swEntry`, pero su lista de piezas excluidas no incluía los dos materiales del zócalo ni el empedrado añadidos después. La nueva aserción exige exactamente una malla de cada uno de esos tres nombres con `swEntry`, ninguna sin él, y mantiene la comparación del resto.

Pruebas reproducibles: `node research/test-marjal-focal-fixture-parity.mjs --worker`, `node research/test-marjal-ceacv-zocalo.mjs`, `node research/test-marjal-ceacv-pavimento.mjs`. Incluyen la curva del Saladar, las ocho paradas y paridad nativo/worker de carpintería, conjunto y huerto; los ensayos separados comprueban zócalo, textura y firme. La ejecución monolítica terminó por límite de memoria (137) en este entorno y no se da por superada. El ajuste es sólo de pruebas; no cambia ninguna malla de producción.
