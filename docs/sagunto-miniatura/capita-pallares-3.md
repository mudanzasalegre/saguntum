# Capità Pallarés 3 — acabado de planta baja (Sagunto)

Revisión B31, sector 21-B. Base de trabajo `7e66a02eb9b0affe93a7ee6a597af222cb2a5a34`; contraste v91 `135e0abf64cab3ed1169c412b163d8a2b34328e3`.

## Documentación y alcance

Una observación manual de [Street View desde el nº4 de Capità Pallarés](https://www.google.com/maps?layer=c&cbll=39.6803334,-0.2792480) (agosto de 2022) permite reconocer el frente del nº3 entre el edificio de ladrillo del lado del nº1 y el nº5, y distinguir los paños azul verdoso de la planta baja, el zócalo de piedra beige y los marcos claros. La [figura 10 del estudio de Carme Rosario Torrejón, publicado en junio de 2023](https://carmerosariotorrejon.wordpress.com/2023/06/02/lart-de-leclecticisme-i-les-petjades-del-modernisme-a-sagunt/) confirma las familias cromáticas y los detalles de la fachada. No hay fecha de captura acreditada de esta última imagen. Las tonalidades elegidas son aproximadas y la división vertical de los paños es interpretativa dentro de la planta baja existente, no un levantamiento de cotas; no se ha copiado, descargado ni incorporado ninguna imagen de Google ni material fotográfico de terceros al modelo.

La corrección se limita al plano de revoco de la cara de calle de `cat-3460808YJ3936A_part1-0`, borde 6 del anillo autoral de Glorieta (coincide con la cara f9 de la huella). La capa detallada ya posee los tres cuerpos del edificio; no se modifica el modelo genérico ni el fallback de edificios al apagar Patrimonio. El Atlas clásico tiene otra implementación y no se cambia aquí. El original observado tiene tres huecos bajos y el modelo autoral existente dos: esta mejora cromática conserva esos dos y no pretende reconstruir la fachada completa. No se alteran marcos, vidrio, huecos, alturas, tejados, medianeras, señales, huellas, ruta ni colisión.

## Validación

CPU sobre datos Glorieta exactos y 36 mallas: sólo varía la malla de revoco del caserío (2.188 → 2.192 triángulos); +4 triángulos, +8 vértices, sin nuevas llamadas de dibujo o texturas. Posiciones/normal/UV/color de vecinos y los materiales y geometría de cubierta, calzada, vidrio y marcos conservados. Guarda por ID, anillo, arista, puntos exactos y cotas válidas; prueba en plano y relieve sintético, la guarda falla cerrada en una pendiente imposible.

Pruebas WebKit/WPE con WebGL2 en los visores progresivo y Simulador, no en un iPhone físico. Planos 2D antes/después ambos visores listos sin errores y capturas idénticas. La visualización de la capa Glorieta se contrasta con Patrimonio montado; no se atribuye paridad a Classic ni fallback.

[Comparativa Atlas y Simulador](capita-pallares-3-visores.webp).

Se completaron ocho capturas 3D (dos cámaras por visor, antes/después). Las cuatro parejas estaban listas con `pending=0`, sin errores, y con el recurso `glorieta-buildings.js` servido correctamente. Cámara inicial: 20.784 píxeles cambian más de diez niveles RGB en el rectángulo (332,182)–(678,444), en ambos visores; 3.292.147→3.292.159 triángulos de escena. Cámara inversa: 38.689 píxeles, rectángulo (0,160)–(514,471); 1.669.557→1.669.565 triángulos. Las llamadas de dibujo, geometrías, texturas, catálogo, recorrido y cámaras se conservan dentro de cada pareja. El pavimento gris liso y discontinuidades de borde ya estaban en la base; son una incidencia distinta de la capa de calzada de Glorieta, no una consecuencia del revoco. Se deja sin cambios aquí. Las cuatro capturas 2D también son idénticas por píxel.
