# Paisajes · Marjal dels Moros: pasarela del saladar

En la parada «Pasarela · a baja altura» (`marjal-moros/pasarela`), la curva sobre el saladar pasa de tener postes y travesaños genéricos de aproximadamente un metro a dos listones bajos de madera. Se conservan el tablero, sus apoyos inferiores, la trayectoria y el encuadre. El perfil se limita a los segmentos 1–8 del trazado `164647482` de OpenStreetMap (del extremo sureste hasta el cambio de dirección junto al vial); no se extrapola al tramo recto noroeste ni a las pasarelas del Senillar, del Estany y de la Gola. No se modifican las lagunas, la vegetación, las barandillas de los observatorios ni el itinerario.

## Qué permite distinguir la documentación

| Fuente | Verificación |
| --- | --- |
| [CEACV, panel interpretativo y plano, p. 2](https://mediambient.gva.es/documents/20550103/169924854/POSTERS%2BMARJAL%2BDELS%2BMOROS.pdf/80a6c3a4-8363-4c1d-a37d-5395c4c927ec?t=1599818503737#page=2) | La pasarela del saladar y el observatorio del Estany son elementos distintos. |
| [Puçol Turismo, ficha municipal](https://pucolturismo.es/es/lugares-de-interes/marjal-dels-moros) y [fotografía original de la curva](https://pucolturismo.es/images/figma/home/explora-cta/1.jpg) | Se ven los dos listones, los apoyos bajo los tablones y la regla de nivel en el borde interior. No consta la fecha de toma. |
| [Mil y una rutas, visita del 4 de enero de 2023](https://milyunarutas.com/marjal-dels-moros-valencia) | Confirma el mismo tramo: concuerdan la curva, los apoyos y la regla interior. La galería distingue el Estany, que sí tiene tramos con barandillas altas. |
| [ICV, ortofoto de 2025 de 15 cm de la provincia de Valencia](https://dadesobertes.gva.es/es/dataset/ortofoto-de-2025-de-la-provincia-de-valencia-en-rgbi-y-de-15-cm-de-resolucion), WMS `2025PVAL0015_RGB`, y [eje de OSM](https://www.openstreetmap.org/way/164647482) | Coinciden la curva y su desembocadura a escala de inspección. La ortofoto no permite medir el listón ni confirmar el estado del tramo recto. |

La sección de 6 × 12 cm es una aproximación visual: no hay cotas de detalle ni se han comprobado presencialmente el estado o la apertura. La regla de nivel se usa para identificar la fotografía, no como permiso para deducir sus cifras o copiar la imagen al Atlas. El terreno del Atlas y el tablero del modelo anterior se conservaron; esta ronda no recalibra profundidades ni niveles de agua.

## Verificación

- Atlas: `/#marjal-moros/pasarela`. Simulador: `/#simulador/marjal-moros/pasarela`. El catálogo, los enlaces al lector progresivo y el orden de las ocho paradas se conservan; se actualiza sólo el texto y las fuentes de la visita.
- `node research/test-marjal-saladar-boardwalk.mjs`: geometría real del constructor del Atlas y del constructor nativo del Simulador. Comprueba el perfil de la curva, identidad exacta del tablero y de la carpintería exterior a la curva, vegetación, posición de cámara y enlaces. El cambio ahorra 3640 triángulos.
- `node research/test-marjal-saladar-boardwalk.mjs --worker`: exige que el trabajador del Simulador envíe exactamente las mismas posiciones que el modelo nativo. Una compilación completa usa `node research/build-territory-heritage.mjs` con `esbuild@0.25.12`. Si hay visitas aún no sincronizadas, `node research/build-marjal-worker-live.mjs <base.js> <salida.js>` sustituye exclusivamente la entrada conocida de Marjal, sin reconstruir otras visitas. Copiar el bundle base a otro archivo antes de sustituirlo y repetir la prueba sobre el fichero distribuido.
- La [comparativa de la geometría](paisajes-marjal-pasarela-saladar-visores.webp) usa el mismo tramo y cámara para ambos estados. No reproduce el agua ni la vegetación y no es una captura del sitio público.
