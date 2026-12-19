# Siluetas patrimoniales del motor territorial

Piloto para Atlas compatible y Simulador. No cambia el Atlas clásico, la selección de motor o calidad, ni la carga detallada de las visitas.

- **Santa María:** anclaje, huella y campanario de `landmarks.json`; rasante de las dos bases y bandas de cubierta de `santa-maria.js`. Capitel de hierro ligero. Pertenece a la residencia de su modelo compartido con Plaça Major.
- **Teatro Romano actual:** centro, giro y secciones de `theatre-plan.json` y `theatre.js`. El fondo de la cávea de esta silueta se adapta superficialmente al MDT existente, para que sea visible sin excavar ni cambiar las colisiones. La visita detallada conserva su verdadero tratamiento de terreno, piezas, niveles y estados anterior/actual.
- **Casa dels Berenguer:** cuatro cuerpos del núcleo en `berenguer-context.json`; patio abierto y cubierta en faldones según `berenguer.js`. Los anexos de Catastro y los edificios vecinos no se reclaman.

El catálogo de arranque está en `territory-heritage-silhouettes.js`. Las sustituciones genéricas se hacen por ID de la propia pieza registrada, no por el rectángulo o la huella vecina. Las siluetas no son suelo, barrera ni modelo de visita, y sólo reclaman la representación urbana, no su colisión. La selección conserva la silueta durante la carga; si se expulsa la malla detallada, vuelve el mismo grupo del catálogo.

El piloto suma 1.318 triángulos, tres materiales/llamadas de dibujo y ningún recurso de imágenes. No introduce solicitudes de modelos de visita. Permanecen la carga de inventario y reglas de preparación existentes; esta entrega no mide un tiempo de arranque en Safari físico.

`node research/mobile-atlas/territorial-silhouettes.mjs` valida sin GPU los anclajes, mallas, alturas, orquesta/escena, patio abierto y correspondencia con los IDs de los paquetes genéricos. `node research/mobile-atlas/territorial-silhouette-collision.mjs` comprueba con `safeToWalk` y dos sectores reales que el reemplazo visual no abre pasos ni oculta la parcela vecina.

[Comparativa Atlas a 519 m y 111 m](../../docs/sagunto-miniatura/siluetas-territoriales-piloto.jpg). QA en WebKit emulado para ambos visores; transición Santa María → Berenguer y mapa 2D comprobados.

Para ampliar el piloto, conservar una fila por modelo (alias de visitas incluidos) con origen de geometría, propiedad visual y presupuesto. Comparar una huella y alzado comprobables antes de admitir un nuevo grupo. Una cobertura territorial más amplia necesitará priorizar por tamaño proyectado, usar histéresis y presupuestos de triángulos/draws/red, y probar tanto la selección como la expulsión. Crear los 37 modelos completos al inicio no es el objetivo.
