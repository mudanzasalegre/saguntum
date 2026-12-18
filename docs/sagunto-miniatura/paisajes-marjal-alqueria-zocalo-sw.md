# Alqueria dels Frares · zócalo al pie del testero SW

Dos tramos de revoco bajo y su remate discreto en torno a la puerta exterior. El del lado de la esquina continúa hasta ese encuentro; al otro lado sólo se representa el tramo inmediato que aparece en las fotografías, sin atribuir un final físico al borde del encuadre. **El umbral queda libre.** No se añade peldaño, rampa, bordo transversal ni acceso al interior.

![Antes y después de la base del muro, calculado a partir de las dos geometrías en CPU. El zócalo se interrumpe a ambos lados de la puerta.](paisajes-marjal-alqueria-zocalo-sw-cpu.webp)

- La [foto municipal de la presentación del Plan Director](https://aytosagunto.es/es/actualidad/el-ceacv-acoge-la-presentacion-del-plan-director-de-la-marjal-dels-moros/) deja ver el encuentro con la esquina y el corte junto a las dos jambas. El [frontal publicado por ADEAC/Bandera Azul](https://www.banderaazul.org/centro-de-educacion-ambiental-de-la-comunitat-valenciana) repite esa discontinuidad. La [guía del CEACV, p. 5](https://mediambient.gva.es/documents/20550103/91057945/Gu%C3%ADa%2Bde%2Brecursos%2Bdel%2BCEACV/dd051f58-1d7e-47e4-8973-de972ed532ca?version=1.1#page=5) muestra más cerca la franja, su remate y el umbral.
- Se añade un relieve aproximado de **4,2 cm**, hasta **0,42 m** de alto, anclado al pie del paramento que ya existe. Los dos segmentos se mantienen a unos **15 cm de cada borde de vano** para no cubrir el marco de ladrillo. El lado sin esquina tiene un límite conservador de **1,56 m** a partir de la jamba, con pérdida gradual del relieve. Son dimensiones de la maqueta, no mediciones de obra ni un diagnóstico de accesibilidad.
- La puerta, vanos, cubierta, huella de los edificios, terreno y entorno se conservan. No se asigna al zócalo un color histórico exacto ni se reproducen carteles, insignias o inscripciones.

`node research/test-marjal-ceacv-zocalo.mjs` prueba 18 intersecciones positivas en ambos tramos, ausencia de elementos sobre el umbral, barreras y firme navegable idénticos, y paridad exacta nativo/worker del relieve. Para generar el alzado: `node research/test-marjal-ceacv-zocalo.mjs . prefijo-de-salida`. El alcance es local y no se modifica la franja de pavimento existente.

## Comprobación en los visores

![Comparativa del zócalo junto a la puerta: cámara frontal y oblicua, en el Atlas progresivo y en el Simulador 3D.](paisajes-marjal-alqueria-zocalo-sw-visores.webp)

A/B en los dos visores por la ruta real de Marjal → CEACV, con cámara e iluminación idénticas entre fases. En los cuatro pares se aprecian ambos tramos, junto al pavimento y sin tapar la jamba ni cerrar el umbral. El extremo izquierdo se dibuja como un límite interpretativo, no como una junta documentada. Entre 19.205 y 22.848 píxeles cambian más de 12 niveles en al menos un canal; **ninguno** en los polígonos interiores de puerta (14.005–19.500 px) o de firme delante del muro (25.555–28.489 px), y entre 0 y 35 fuera del recuadro del zócalo ampliado 10 px. Se conservan las barreras, la sustitución sólo visual de un duplicado, dos fotos y el enlace oficial. No hubo errores de JavaScript o HTTP. [Resultados A/B](paisajes-marjal-alqueria-zocalo-sw-qa.json).

Verificado en WebKit con WebGL2, no en Safari físico ni WebGPU.
