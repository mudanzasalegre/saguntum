# Observatori de la Mar · el camino oculta el umbral mineral

La [foto exterior de Ezequiel Soriano, abril de 2026](https://s1.wklcdn.com/image_385/11554857/259824672/152055373.400x300.jpg) muestra una franja mineral clara delante del vano, distinta de la tierra a ambos lados. La [ortofoto verdadera del ICV de 2025, 15 cm](https://datos.gob.es/es/catalogo/a10002983-ortofoto-de-2025-de-la-provincia-de-valencia-en-rgbi-y-de-15-cm-de-resolucion), capa `2025PVAL0015_RGB`, confirma la cubierta y el corredor adyacente. El alero y la sombra impiden medir toda la pieza. Ninguna de las dos fuentes fija la cota exacta, un escalón visible o el estado actual de acceso.

La maqueta ya contiene la pieza en el frente de `marHide()`. En el modelo mide 1,95 × 0,62 m; no son medidas de campo. La línea cartografiada de [OSM 78613703](https://www.openstreetmap.org/way/78613703) pasa a 0,74 m del centro del umbral en territorial y se dibuja con 3,2 m de ancho, aunque el eje de OSM no se puede tratar como línea de contacto física. La [lámina de controles](paisajes-marjal-la-mar-umbral.webp) distingue la cubierta, la pieza mineral y las muestras de la solera. Ortofoto ICV RGB, CC BY; la foto de campo sólo se enlaza.

| Motor | Camino sobre la pieza, 56/56 controles | Camino sobre la solera, 15/15 controles |
|---|---:|---:|
| Atlas progresivo y Simulador | +9,74 a +14,87 cm | +6,87 a +9,66 cm |
| Atlas clásico, relieve ancho | +11,72 a +14,61 cm | +8,86 a +10,70 cm |
| Atlas clásico, relieve de retrato en saladar | +9,96 a +11,99 cm | +7,16 a +9,00 cm |

La carretera aparece más alta que la pieza y la solera en todas las muestras. Los cinco controles exteriores no golpean piedra. Se comprobó la geometría de los constructores reales con sus rasantes y sin navegador: `node research/check-marjal-la-mar-umbral.mjs`, Node 24, datos de `7fd7385`.

**Prueba de una corrección local (descartada).** Un selector de diagnóstico, activo sólo con la caseta cargada, deja ver la piedra en los 56 puntos sin actuar fuera de su huella. Los 26 pares de control en cada motor, separados 1,5 cm a cada lado de la junta, muestran el problema: el labio frontal pasa de una diferencia de hasta 1,1 mm a **13,59–14,82 cm** en Atlas progresivo y Simulador, **13,34–14,61 cm** en clásico ancho y **10,06–11,99 cm** en clásico de retrato. En los laterales que corta la pista aparecen diferencias de hasta 14,76 cm. La prueba no cambia el modelo y no acredita que exista un escalón real. No se integra ese recorte. Una prueba posterior tendría que conservar el trazado y la circulación, devolver prioridad visual sólo a la pieza existente mientras carga la caseta y descartar cualquier agujero o resalte nuevo con vistas del encuentro. No hay cambio en el terreno, el agua ni el acceso.
