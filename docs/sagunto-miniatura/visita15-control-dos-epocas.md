# Visita 15: cobertura de las dos épocas y condiciones para el cierre

Base: `59c448b002aeeaeba6f888b6ab3c226e59628772`. «Antes de la reforma» es el teatro documentado antes de las obras de 1990, no un teatro imperial restituido ni la vista actual a la que se le ha retirado la cubierta. En particular conserva el tablero de hormigón de 1970. El terreno más allá de la huella no es una restitución histórica.

## Qué muestra la visita

El recorrido de **16 paradas actuales** y los encuadres documentales del modelo anterior son distintos. Los 16 puntos no son 16 accesos históricos. En el modelo histórico la franja entre las gradas es un encuadre virtual contrastado con [la planta de Almagro y dos imágenes de 1979](visita15-preobra-franja-entre-gradas.md), no una senda reconstruida. Acercar desde la parada de conjunto conserva la época en vez de invocar la cámara contemporánea. Abrir una parada contemporánea, en cambio, devuelve a Actual. En el lector opcional de bajo consumo, el modelo pequeño es el actual: la comparación anterior es un plano documental con el álbum de la parada cuando existe, no otra malla 3D.

Inventario reproducible de `dist/assets/data/theatre-visit.json`: 5 ámbitos; 102 registros de fuentes y 26 entradas del archivo general. La tabla cuenta elementos locales de las galerías, **incluidos esquemas y comparativas del modelo**, no solo fotografías. Un cero en la última columna indica que no hay álbum propio anterior a la reforma asociado a esa parada. No implica ausencia de referencias en el archivo general.

| Nº | Parada | Elementos en galería actual | Elementos en galería anterior |
|---:|---|---:|---:|
| 1 | Entre el foro y la ciudad | 7 | 40 |
| 2 | Aditus: entrar a la orchestra | 3 | 7 |
| 3 | Orchestra: el centro del espacio teatral | 7 | 2 |
| 4 | Ima cavea: las primeras filas | 7 | 2 |
| 5 | Media cavea: organizar al público | 8 | 6 |
| 6 | Summa cavea: ganar altura | 3 | 4 |
| 7 | Vomitoria y galerías: circular bajo las gradas | 10 | 5 |
| 8 | El remate superior y sus preguntas | 8 | 0 |
| 9 | Tribunalia: una posición singular | 7 | 0 |
| 10 | Proscaenium: el espacio de los intérpretes | 5 | 6 |
| 11 | Scaenae frons: reconstruir a partir de fragmentos | 31 | 0 |
| 12 | Los laterales: basílicas y cuerpos de escena | 32 | 3 |
| 13 | Hyposcaenium: bajo el escenario | 2 | 0 |
| 14 | El agua bajo la arquitectura | 1 | 1 |
| 15 | 1990–1993: una nueva capa de arquitectura | 9 | 3 |
| 16 | Un teatro que continúa en uso | 1 | 0 |

En total: 141 entradas actuales (132 rutas locales distintas) y 79 anteriores (60 distintas); todas las rutas de esos recursos existen en la base. De las 79 entradas anteriores, 71 están clasificadas como esquemas, 7 como archivo y 1 como grabado. Estos recuentos no miden el grado de fidelidad del edificio ni equivalen a otras tantas pruebas independientes.

## Criterios para cerrar, sin convertir un porcentaje visual en una medición

- **Forma actual y entorno inmediato:** superponer, desde al menos dos vistas documentadas no colineales, silueta de la cávea, frente de escena y contactos de pasarelas/muros con el Carrer Vell. Para un contacto sin cota de obra o lectura LiDAR inequívoca, documentar incertidumbre y conservar la posición. [Balance previo de arquitectura y sus límites](visita15-teatro-revision-a-fondo.md).
- **Estado anterior:** contrastar registro con ICV y Almagro, traza del graderío, dos aditus, museo y plataforma de 1970 desde puntos reconocibles en las fotos. Separar dibujo, restitución y foto, y no mostrar cimentaciones expuestas tras el desmontaje como si fueran visibles antes. [Control histórico](visita15-teatro-anterior-registro.md) y [contacto de la cávea](visita15-teatro-contacto-cavea-preobra.md).
- **Navegación:** Actual → parada → Antes de la reforma → encuadre histórico → conjunto → Actual debe restaurar la parada; nunca situar una cámara peatonal moderna dentro de la escena histórica. En el Simulador confirmar también que la navegación a pie se explica como actual.
- **Circuito probatorio:** probar Atlas, Simulador, modo plano sin WebGL y lector ligero; comprobar fotos, pies y fuentes por separado. Repetir en Safari físico (iPhone 13 mini), no sustituirlo por emulación. Mantener el cierre pendiente mientras falte una de esas pruebas o subsistan discrepancias relevantes.
- **Archivo:** revisar la especificidad de las cinco paradas sin álbum anterior; solo añadir una imagen si se reconoce el lugar/elemento y están claros procedencia y derechos. No forzar fuentes antiguas para una parada sobre el uso contemporáneo.

Prueba local, sin desplegar: `python research/mobile-atlas/theatre-epoch-near.py local lite` (o `atlas`, `sim`). El script abre un servidor solo en localhost. Se puede fijar el ejecutable de WebKit con `SAGUNTUM_WEBKIT_EXECUTABLE`. Un fallo de GPU o una validación de dispositivos pendiente se comunica como tal.

### Controles ejecutados en esta revisión

- `node research/mobile-atlas/theatre-epoch-fabric.mjs`: 126 rayos alcanzan la superficie del tablero en su cota, con los cinco peldaños a alturas crecientes; 24 comprobaciones de luz y coronación en tres perfiles del aditus. Entrar y salir del terreno histórico restituye posiciones e índices originales del terreno actual. Los ocho rayos que primero interceptan el resto pétreo sobre el escenario no se leen como un fallo del tablero.
- Atlas 3D, WebKit en iPhone 13 mini emulado con perfil seguro: Media cavea → Antes de la reforma → primera parada de conjunto → franja entre las gradas → conjunto anterior → Actual recuperó Media cavea; cero errores de página. Esto verifica interacción y mallas activas, no Safari físico ni una datación exacta de cada piedra.
- Lector ligero, WebKit en iPhone 13 mini emulado: del buscador a Media cavea, se decodificaron el plano y la panorámica de HJPD de mayo de 1979 con su atribución. El cambio entre plano y maqueta retuvo el panel. En el frente de escena, sin álbum anterior propio, no apareció ninguna imagen moderna presentada como antigua. No se cargó Three.js.
- En ambos visores se recorrieron las 16 paradas actuales en modo plano y se hicieron las 15 transiciones de vuelta sin errores de página. En el Simulador sin WebGL, al abrir el estado anterior aparecen planta y corte (no botones que requieran 3D); al volver a Actual se restaura la parada.

- Simulador WebGL2 en el perfil móvil emulado: los controles nativos, activados por teclado, permitieron ir de Media cavea al conjunto anterior, acercarse a la franja, volver al conjunto y recuperar la parada actual; 1.518.337 triángulos en el fotograma de control y cero errores de página. Esto no es una prueba táctil de Safari físico.

[Fotograma del acercamiento histórico en el Atlas](visita15-franja-lectura-directa.webp): lectura directa del lienzo 3D en WebKit emulado, 991 colores distintos en el muestreo. No es una fotografía del lugar ni una captura de Safari físico. La vista usa la malla ya existente de Saguntum, sin cambiar el número de gradas, su cota ni la geometría de la franja. Referencias del conjunto: levantamiento de Almagro (1979), fotografía de HJPD (mayo de 1979), ICV (vuelo de 1977) para el terreno.
