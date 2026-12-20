# Saguntum · qué se pide antes del primer fotograma

Medición local del árbol distribuido `17443aab12231286cf994d3eee921edbbecaaa86` (`6236c99`). WebKit WPE emulado, WebGL2, pantalla de 375 × 664 píxeles CSS con DPR 3, sesión fría y sin service worker. Se registra la primera llamada de render correcta y los recursos que habían terminado para entonces. Son tamaños en disco de los archivos locales, **no** los bytes transferidos por un CDN, ni todas las peticiones estaban en la ruta crítica. Una ejecución por escenario; no es una medición de fluidez, Safari físico ni de la web pública.

| Escenario | Recursos únicos terminados | Tamaño local | Primer render, desde navegación |
| --- | ---: | ---: | ---: |
| Atlas progresivo, panorámica inicial | 230 | 9.679.592 B | 7,19 s |
| Simulador, panorámica inicial | 230 | 9.679.592 B | 7,31 s |
| Atlas progresivo, enlace directo al aditus oriental | 249 | 11.756.815 B | 5,86 s |

El Teatro muestra la primera escena antes de que su modelo detallado se declare cargado; en esta ejecución esa confirmación llegó a 24,28 s. No comparar los tiempos de las filas como si fueran diferencias de rendimiento estable: arranques independientes, GPU y orden de trabajos diferentes. [Trazas resumidas](territorial-primer-fotograma-20261220.json).

En ambas panorámicas ya habían terminado las texturas de la vista lejana de árboles (663.328 B) y del follaje de cercanía (555.116 B), además de varias mallas de relieve. La candidata más pequeña para otro ensayo es aplazar **sólo** el inicio de la textura de cercanía hasta el primer render de una panorámica fría WebGL2, sin sustituir el archivo ni retrasar la textura lejana. Un enlace directo, sesión restaurada o el motor WebGPU conservarían el camino actual. Antes de integrar habría que medir peticiones y comparativas repetidas manteniendo la silueta y la vegetación al acercarse, respetar el fallo de red y no afirmar un ahorro de tiempo sólo por los 555.116 B. Esta nota no cambia el arranque.

### Tiempo dentro de la primera llamada de dibujo

Con la carga diferida de las copas ya incorporada, instrumenté el arranque en el paquete `8da7fc457d29b15ad8ee7123978bd5825af3b8c6`. Cada valor corresponde a una ejecución separada de WebKit WPE, con la misma ventana táctil simulada de 375 × 664, escala 3, contexto nuevo y recursos locales.

| Instrumentación | Atlas progresivo: tiempo dentro del primer dibujo | Simulador: tiempo dentro del primer dibujo |
| --- | ---: | ---: |
| Marcas por fase | 4.132 ms | 4.976 ms |
| Marcas por fase y entrada de sombras | 3.862 ms | 4.862 ms |

En las dos ejecuciones con marcas de sombra, la actualización automática estaba apagada, no había una recalculación pendiente y la llamada de sombras no consumió tiempo medible a la resolución del reloj. La textura de copas cercanas se siguió pidiendo tras el primer dibujo. Esto descarta atribuir ese tramo de espera a **recalcular las sombras o esperar la descarga de esa textura en estas pasadas**. No separa compilación de materiales, subida de geometría/texturas, sincronización ni ejecución de GPU. Tampoco mide la red, descarta costes de sombreado en materiales o permite extrapolar a Safari físico.

[Registros de fases](territorial-primer-render-coste-local.json). El siguiente contraste debe separar preparación de programas y recursos de la carga por resolución, sin quitar la silueta lejana de las visitas ni modificar el arranque público. No se ha aplicado un cambio de render a partir de esta prueba.
