# Visita 31 · La tolva del Pantalán, desde tierra

A distancia ya se distinguen la boca abierta, el bastidor y el brazo naranja de la **tolva recuperada**, que antes sólo aparecía al cargar el detalle del Paseo. La silueta se añade a la misma malla de reserva que las siete pérgolas. No cambia la [tolva de cerca](visita31-paseo-pantalan-tolva.md), las huellas transitables ni los apoyos y tableros del Pantalán marítimo.

[**Antes y después en Atlas y Simulador**](visita31-tolva-silueta-visores.webp) · [Recibo de pruebas](visita31-tolva-silueta-prueba.json)

La [foto municipal de apertura, IMG4474](https://aytosagunto.es/media/dzub0bxf/img_4474-c.jpg) documenta la pieza instalada en tierra y el brazo que apunta hacia la escollera. La [ficha de la Autoridad Portuaria de Valencia](https://www.valenciaport.com/el-origen-del-puerto-de-sagunto/tolva-del-pantalan-de-la-compania-minera-de-sierra-menera/) da el contexto de la máquina original. La [planta de la visita](../../dist/assets/data/pantalan-paseo-plan.json) registra la pieza existente y la punta visible a partir de las ortofotos ICV 2024/25 y las fotografías de apertura. La reserva reutiliza ese anclaje y la envolvente del modelo de cerca; no es un levantamiento nuevo. Alturas finas, arriostramiento y tono exacto son interpretativos. No se recrea el mecanismo, su funcionamiento ni una segunda máquina en el mar.

## Verificación dirigida

WebKit emulado, 390 × 844. Resultado igual en Atlas progresivo y Simulador:

| Distancia virtual a la base | Píxeles con mayor contraste naranja | Lectura |
| --- | ---: | --- |
| 364,7 m · desde la playa | +309 de 331 en la máscara de la pieza | Se distinguen boca, bastidor y brazo. |
| 745,6 m · vista elevada desde tierra | +77 de 78 | Se distingue la silueta junto a la línea de pérgolas. |

El signo **+** indica aumento del contraste del rojo frente a verde y azul, no una ganancia de resolución. El recuento utiliza sólo la proyección común de la pieza en los fotogramas originales. En la lámina el contexto se amplía ×2 y el detalle ×3, con el mismo recorte y escala para antes y después.

- **Tolva, parada 4:** la reserva cede al modelo de cerca sin dibujarse a la vez. El recorte de la malla cercana resulta idéntico antes y después.
- **Cinta, parada 10:** mientras se carga el detalle puede verse la reserva actual. Al entrar en el estado de hacia 1984–1987, queda dibujada la Cinta histórica y se ocultan tanto la reserva como la tolva actual. Al volver a Tolva reaparece el modelo de cerca. En Cinta, el recorte original coincide píxel a píxel.
- **Plano 2D:** Tolva → Cinta → Atrás vuelve a Tolva, con las diez paradas en ambos visores; los tres lienzos de plano son idénticos entre versiones y no se inicia la escena 3D.

Son 16 sesiones dirigidas y ocho pares A/B sobre `4ae951e`, sin errores ni recursos ausentes. La reserva añade 128 triángulos y conserva sus tres llamadas de dibujo, sin texturas o solicitudes nuevas. No se probó Safari en un dispositivo físico ni WebGPU.

La regresión conjunta del mismo candidato también pasó seis sesiones en WebKit emulado con perfil móvil: Atlas y Simulador en 2D y 3D, con vuelta de la vista histórica al estado actual del Teatro. El recibo incluye esa comprobación por separado.
