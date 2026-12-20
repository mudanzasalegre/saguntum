# Teatro · farola de tres brazos tras la escena

La farola se encuentra en Carrer d’en Pere Cartagena, detrás del edificio escénico. El detalle se usa en Atlas progresivo y Simulador; no cambia el mobiliario del Atlas clásico. Las dimensiones son una aproximación visual.

## Qué sostiene la forma

- **Ana 78**, [ruta realizada en mayo de 2025 y subida el 21 de mayo](https://es.wikiloc.com/rutas-senderismo/castillo-y-teatro-romano-sagunto-214628686), [foto 130265506](https://s1.wklcdn.com/image_262/7868035/214628690/130265506.700x525.jpg): tres campanas abiertas y pequeñas placas claras bajo el disco. En el recorte 432–588 × 108–225 de la foto de 700 × 525 px se distingue la ménsula entre el fuste y cada cabeza.
- **Recorriendo Europa**, [foto 500 del reportaje publicado el 17 de junio de 2026](https://www.recorriendoeuropa.es/2026/06/sagunto-valencia-comunidad-valenciana.html): otros tres discos, dos altos y uno bajo, en el recorte 388–475 × 290–386 de la copia de inspección de 1.024 px. No se conoce la fecha de cámara; que se publicara en junio no documenta una intervención de marzo en este objeto. Las fotos sólo se enlazan.
- **PNOA 2024**, [ortofoto del IGN](https://www.ign.es/wms-inspire/pnoa-ma): material de contraste en planta, no topografía del poste. Recorte orientado a ocho píxeles por metro (820 × 820), punto de OSM identificado en (597,42; 642,84). En la imagen 2024 hay tres centros oscuros alrededor: (594,15; 639,23), (594,60; 648,99), (604,17; 643,66). La ortofoto ICV verdadera 2025 queda en sombra en este punto y no aporta otra medida del herraje.

El nodo `11166861807` de `assets/network/3_-1.json` conserva `x=3458.67, z=−481.27` (E733458,67 / N4395481,27) y el mismo apoyo y obstáculo del modelo. Los brazos se orientan con los indicios en planta. Las alturas y el perfil son aproximaciones; no se atribuyen al modelo de catálogo ni una fecha de montaje. El proxy de iluminación sigue siendo uno y queda donde ya estaba. La intervención duplica cero postes y suma 850 triángulos de una sola instancia en Actual.

## Comprobaciones

La comprobación CPU del sector (462 objetos, 310 aportaciones a obstáculos o luces) deja sin cambios las demás instancias. En el modelo Actual se dibuja un solo poste, con 1.008 triángulos en lugar de 158 y con el mismo punto de apoyo del modelo. Los tres brazos no añaden nuevos emisores.

![Comparación al mediodía y al atardecer en los dos visores](visita15-farola-pere-cartagena-visores.webp)

Las cámaras de comprobación, a la misma posición y luz en cada par, no se incorporan a las visitas. En WebKit emulado con ventana de 390 × 844 se comprobó el ciclo Actual → Antes de la reforma → Actual en ambos visores; el poste nuevo no aparece en el estado histórico y al volver se recupera la parada «Los laterales: basílicas». Al cambiar de época se actualiza el lote del mobiliario con la máscara del recorte histórico: antes podía quedar visible un poste genérico y hasta tres componentes de un mismo árbol pese a estar ya tapados por esa máscara. En CPU se comprobó el sector real en los tres niveles de calidad; en ambos visores se comprobó que el poste junto a la escena no se muestra dentro del recorte. Al volver se restituye el mobiliario actual. Sin validación en Safari físico ni medición de rendimiento.

## Dos faltas de evidencia próximas a la misma entrada

- **Actual: bordillo y superficie del islote alargado de aparcamiento.** PNOA 2024 permite delimitar la banda central orientativa (aprox. x=425–572, y=628–649 en el mismo recorte; no un contorno acotado). La red no aporta un anillo de superficie en esa banda: el área más próxima es un parque distinto, a ≈25 m del centro de la banda. No se fijan altura ni continuidad del bordillo: en ICV 2025 prevalece la sombra, y en las dos fotos a pie coches y vegetación interrumpen la lectura. Una vista oblicua sin coches que muestre ambos extremos y la entrega al asfalto permitiría contrastar ese contorno, no repintar la calzada a partir de las sombras.
- **Antes de 1990: mobiliario y arista de la explanada en ese punto.** El registro histórico real convierte el nodo a (x papel 20,622; z −39,609), dentro del recorte de contexto histórico y del halo. En el ICV «1977» incluido (700 × 700, marca de control (345,192)) el píxel y su entorno no permiten afirmar ni negar la misma farola o el mismo islote. La ausencia en el recorte es una decisión de representación del Atlas, no un dato de 1977. Para incluir mobiliario histórico identificado hace falta una foto a pie anterior a 1990 encadenada con una oblicua registrada en Almagro/ICV, anclada en dos bordes estables al norte de la escena. La malla antigua y sus cotas permanecen intactas.
