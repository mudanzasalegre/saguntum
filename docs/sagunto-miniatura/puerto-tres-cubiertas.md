# Barrio Obrero–Gerencia: tres cubiertas interiores

Revisión de la maqueta de diciembre de 2026 sobre la rama de recopilación, base `8a69c5b61a1b56a5ddddd0c816805c608e6ca9fb`. Se mantienen las modificaciones anteriores y el sitio público no se publica desde esta revisión.

| Cuerpo catastral | Celdas interiores LiDAR | Cubierta de referencia | Ajuste visual |
| --- | ---: | --- | --- |
| 8441619YJ3984A P8 (interior, entorno Pablo Iglesias) | 82 | Plataforma 23,40 m | Se eleva el cuerpo interior y se restaura su silueta lejana ausente. El remate +0,34 m mantiene el criterio del modelo anterior, no es una medición de pretil. |
| 8340722YJ3983G P1 (entorno Luis Cendoya 154) | 57 | Plataforma 12,00 m | Se sustituye la cubierta de 9,00 m por una envolvente ciega más alta, sin crear plantas nuevas o vanos. P2 no se altera. |
| 8339913YJ3983G P3 (interior de Poeta Llombart 45) | 87 | Plano inclinado, pendiente 7,24 % | La cubierta gana altura y adquiere la pendiente observada. P1 y P2 permanecen intactos; el portal 45 identifica la parcela, no la entrada de este cuerpo interior. |

## Evidencias y límites

- [CNIG, modelo digital de superficies 0,5 m](https://centrodedescargas.cnig.es/CentroDescargas/detalleArchivo?sec=13123933), vuelo 2023, hoja 0696-8-1 COB3, ETRS89 huso 30, alturas ortométricas; contraste con [MDT definitivo de 0,5 m](https://centrodedescargas.cnig.es/CentroDescargas/detalleArchivo?sec=13152247) de la misma hoja (SCNE, CC BY 4.0). Los valores son estimaciones visuales de las superficies, no levantamiento de fachadas ni certificación métrica. No se aplica desplazamiento global.
- [ICV, cartografía y ortofotos](https://icv.gva.es/es/), ortofoto 2025 y [viario oficial WFS](https://terramapas.icv.gva.es/0901_Viarias), portales 708597 y 707921; se contrasta la geometría de plantas con Catastro/INSPIRE.
- Error RMS de las alturas en puntos interiores: P8 2,744→0,032 m; Cendoya 3,007→0,063 m; Llombart 2,717→0,034 m, todos con idénticas posiciones de las celdas y manteniendo los valores atípicos. Para Llombart se ajusta un plano a 44 muestras profundas, comprobado sobre 87 celdas y dos cortes separados.
- Se preservan las fachadas, las aperturas, pisos, alturas de alero y contactos de suelo de los cuerpos inferiores. Las superficies adicionales son cierres geométricos neutrales, no ventanas, decoración ni nuevos materiales inferidos. La ortofoto no prueba la terminación de fachadas a pie de calle. No se certifica ninguna calle adicional ni se suma cobertura visual integral.

La prueba CPU de la composición exacta deja 2729 de 2732 filas Street idénticas. Overview: 1991 de 1991 idénticas. Aerial: de 6105 a 6106 filas, dos modificadas y una recuperada (6103 filas restantes exactas). Las imágenes pueden reflejar distintos instantes de carga de texturas; la comparación de cotas usa las mallas activas, no diferencias de píxeles en texturas.

## Resultado real de los visores
24 vistas cercanas correctas, dos poses por ubicación y versión en Atlas y Simulador; cuatro secuencias de alejamiento/retorno sobre todo el sector 16_2. En cada retorno se observan las tres filas cercanas, y el modelo distante pasa de dos a tres, con todas las cotas comprobadas contra las mallas CPU (tolerancia 2 cm de la geometría emitida, no exactitud física). Todas las pruebas sin errores; plano 2D idéntico por visor. [Comparativa](puerto-tres-cubiertas-visores.webp) · [Registro](puerto-tres-cubiertas-qa.json). Sin validación WebGPU o iPhone físico.
