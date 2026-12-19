# Alto Horno n.º 2 · despiece de la fachada norte del pabellón

**Visita 22, Pabellón y alrededores (parada 19).** El frente corto del voladizo tiene cuatro calles por cinco filas. Al mirar de oeste a este, las juntas oblicuas de las dos primeras calles ascienden y las de las dos últimas descienden. Las juntas de cada fila y los anclajes remetidos se leen en dos vistas opuestas: [foto 10 de Mariela Apollonio, La Casa de la Arquitectura](https://servicios.lacasadelaarquitectura.es/content/imagenes/Documentos/imgsem/30/309b/309b8639-4a25-47c3-8bb1-0a6c1b5f182e/e2531777-e926-4bfb-89b6-b5217de81bfd.jpg) y [foto 07 de 19Tarrestnom65, 2 de junio de 2023](https://commons.wikimedia.org/wiki/File:Alto_Horno_n2_Puerto_Sagunto_07.jpg). No se incluyen las imágenes ni se usan como texturas.

## Registro de las dos vistas

Rectificación proyectiva a 580 × 440 píxeles, eje x oeste→este, y descendente, origen arriba izquierda. Esquinas de origen, en píxeles orientados según EXIF:

| Vista | NO superior | NE superior | NE inferior | NO inferior |
|---|---:|---:|---:|---:|
| Apollonio, 1920 × 1208 | (787, 441) | (530, 539) | (477, 773) | (729, 729) |
| Commons, 3456 × 4608 | (1072, 2048) | (616, 1989) | (632, 2293) | (1091, 2327) |

En la imagen rectificada, se lee cada junta diagonal en x = 22/125, 165/267, 313/415 y 455/557, sobre las filas centrales. En ambas fotos, los 24 pares observados dan pendiente en píxeles de signos `− − + +`, entre 0,282 y 0,314 en valor absoluto. Ejemplo en la tercera calle, X 313→415: Y 203→232 en la primera foto y 205→236 en la segunda. Se distingue de las juntas horizontales: en X=88 cortan Y≈88/174/260/348 y 91/177/266/353, respectivamente. Son controles de **dirección y despiece visible**, no de pendiente física, espesor o distancias as-built. Las líneas que se intuyen después de las esquinas quedan fuera.

SHA-256 de originales inspeccionados: Apollonio `c7a5ad454ba0f3df1bfa2e9e4c75857206c5303081cec21d6c4697133221a426`; Commons `16322712b089feacbfec93c476464df6561ecbf8694e2563da00d98c22afbdd2`.

## Alcance y prueba

En `2f03622` este frente usaba 5 × (5 + 3) celdas, todas con línea oblicua en el mismo sentido. Aquí sólo cambia el despiece de ese frente, de `main[0]` a `main[1]` (ETRS89 / UTM 30N E738490,09/N4393111,13 → E738497,92/N4393112,45). Se conservan plano, materiales, medidas de la junta y del anclaje en la maqueta, cubierta, intradós, pilares, otras caras, pasarela, colisiones y ruta. No se afirma un conteo real de pernos.

El [control CPU](../../research/validation-v22/check-horno-reception-north-skin.mjs) compara la malla nativa y la serializada, confirma 20 centros sólidos, 31 juntas libres, las 60 lecturas positivas de las diagonales y 40 negativas en sentido contrario. El encuadre de revisión en metros del Atlas toma `[4954.26955, cotaBaseHorno+7.54580, 2720.44373]` con normal exterior `[-.13630750, 0, -.99066658]`: vista ortográfica de 13 × 10 m desde 20 m en esa normal. La captura en aplicación con WebKit/Safari no forma parte del control CPU.

Aplicación al worker sin regenerar el conjunto: `python3 research/validation-v22/sync-horno-reception-north-skin-worker.py`. Luego, desde raíz, `node research/validation-v22/check-horno-reception-north-skin.mjs . 2f03622f4d71889bab1c60c29829faa30098a097` (Node 24 y canvas CPU del entorno).

[Comparativa frontal y oblicua](visita22-horno-pabellon-norte-visores.webp) con la misma cámara en cada par. [Seis sesiones en WebKit emulado](../../research/mobile-atlas/horno-north-skin-webkit-qa.json): cuatro comparativas 3D y dos recorridos en plano de Entorno a Memoria. Atlas progresivo y Simulador muestran las dos direcciones sin cambiar el volumen del pabellón. Quedan fuera de esta prueba Safari físico, WebGPU y la apariencia del Atlas clásico.
