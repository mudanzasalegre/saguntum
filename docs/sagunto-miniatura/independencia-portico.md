# Barrio Obrero — pórtico occidental Tipo XII (23-12-2026)

Corrección visual del frente a la plaza de la Independencia, no apertura de una ruta física. El modelo anterior (rama 2474df849fceb8cc65f6df7fdc24046c16da44a6) representa el frente de una planta como un paño ciego con ventanas rectangulares. La observación del contexto patrimonial cargado confirma ese resultado en Atlas y Simulador.

## Fuente y alcance

- [Catálogo municipal de protección del patrimonio del Puerto, página 118](https://aytosagunto.es/media/u1ip2u2f/03-97_catalogo_proteccion_patrimonio_puerto_sagunto_2-de-9_opt.pdf#page=118): alzado del Tipo XII, con siete arcos casi de medio punto y cuerpo residencial más alto detrás. El cociente aproximado entre luz y paso de las siete arcadas es 0,74–0,79; la flecha equivale aproximadamente a 0,45–0,50 de la luz. Se usa el ritmo 0,76 y flecha/luz 0,46 como interpretación del dibujo, no como levantamiento in situ. Las vistas históricas corroboran los vanos; no hay una vista contemporánea independiente que permita certificar celosías o accesibilidad.
- RC 8141401YJ3984A, parte 1, frente de aproximadamente 24,905 m, con extremos [-0.2251691,39.6624821] y [-0.2253325,39.6622968]. Guardas de identificación, anclas, altura de representación (5,8 m), contorno y ausencia de agujeros limitan la operación a esa arista. Los otros dos cuerpos, el fondo del pórtico, la cubierta y el remate permanecen. La parte 2 se conserva en el vano central; la parte 3 se mantiene como fondo; no se horada ninguna pared posterior.
- Se sustituyen únicamente los vanos y el frente visual: siete huecos con jambas e intradós (190 caras brutas; 380 triángulos brutos, área mínima en prueba CPU 0,02486 m²). Las dimensiones interpretativas son luz 2,704 m, arranque 2,03 m y flecha 1,244 m. No se altera planta, altura, viario, pavimentos, árboles, colisión ni ruta.

## Comprobaciones

- Transformación local reversible limitada a `barrio-context.js` y la rama homóloga en el worker de patrimonio; el resto del bundle permanece intacto. Ambos archivos superan la prueba de sintaxis de Node. CPU: guardas positivas en los dos sentidos y negativas para otro ID, otra arista o altura distinta; geometría finita.
- Atlas 3D progresivo y Simulador WebKit en nube, cámara equivalente con contexto Barrio Obrero realmente cargado, sin fallos de página. Antes / después: mismo número de mallas (18), edificios (370), pavimento (15.602 m²), +150 triángulos netos (148.574 → 148.724). La cámara no cambia. Los cuatro arcos visibles fuera del panel se verifican en ambos; los píxeles de la zona local sólo difieren hasta 2 niveles de color entre candidatos de ambos visores. El plano 2D queda idéntico píxel por píxel en ambos modos.
- La referencia de versión publicada v91 se ha cotejado mediante datos y código exactos, no mediante una sesión de render público que completase el contexto. Al integrar en `main`, conservar las exclusiones propias de esa versión y portar sólo el cambio semántico que corresponda. Ninguna prueba en Safari físico ni WebGPU; no se afirma rendimiento en dispositivo ni acceso habilitado.

## Comparativa completa

![Antes y después en Atlas y Simulador](independencia-portico-visores.webp)

En la fila del Atlas se oculta únicamente el panel informativo mediante CSS durante la captura, manteniendo el contexto patrimonial activo y la cámara idéntica. Así pueden contarse los siete arcos completos, frente a las seis ventanas rectangulares anteriores. La fila del Simulador conserva el panel tal y como aparece durante una visita. Ambos contextos están cargados y sin errores; los tres trabajos de fondo pendientes no impiden la comprobación local. La puerta, galería lateral y los acabados requieren todavía evidencia del estado actual; no se ha modificado la navegación.
