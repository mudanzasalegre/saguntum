# Castillo · sección de la rampa de San Fernando hacia Ciudadela

Base exacta `9b9b9a418a9de91215b18a48918b397d9e75fb31`. Comprobación de malla y barreras patrimoniales, sin cambiar ruta, anchura ni relieve. Sólo se comprueba **la rampa A**, no la senda inferior B, el adarve C ni el espacio bajo cubierta.

La [lámina de tres trazas, ortofoto ICV 2025 y eje OSM](https://github.com/mudanzasalegre/saguntum/blob/9b9b9a4/docs/sagunto-miniatura/visita16-san-fernando-rampa-adarve.md) identifica la rampa y su lado de bajada. La [foto de Viajes y Rutas de julio de 2025 y la toma de Samuel Aded, publicada en marzo de 2026](https://github.com/mudanzasalegre/saguntum/blob/9b9b9a4/docs/sagunto-miniatura/visita16-san-fernando-barandilla-rampa.md) distinguen la barandilla y el ribete hacia la roca, pero no aportan escala de ancho ni un perfil levantado de la rasante. No se convierte la lámina ilustrativa en un plano de obra, ni la cámara de visita en una ruta presencial.

## Sección y controles nativos

Tramo 1 de índice cero del eje `82898197`, entre geográficas [−0,2801869;39,6757056] y [−0,28073;39,6758058]; longitud proyectada 47,919 m. Un único perfil central a 30 m desde el primer ancla, **E733243,948/N4395307,126**, EPSG:25830 (t positivo hacia el noreste y la ladera). La rocalla y la cubierta vecinas no entran en la sección dibujada.

- Piso extraído por rayos verticales en componente `caminos`: 145 sondas de paso de 2 cm lo alcanzan entre t = −1,44 y +1,44 m (ancho codificado 2,90 m, no ancho real). Top del piso siempre por encima de la malla de terreno, con diferencia mínima +0,059 m.
- En la ladera, el ribete dibujado aparece sólo en t = +1,32 a +1,36 m; resalte **2,8 cm del modelo**. Barandilla/peto en el lado bajo: primera huella en t = −1,52 m al explorar hacia fuera, fuera del piso, con impacto en el panel gris a 1,901 m del eje en los cortes a +0,30/+0,55 m del nivel de pies nativo. A +1,35 y +2,20 m no hay impactos de arquitectura a ±3 m. El impacto lateral a +0,30 m en t=+0,556 m es el mismo suelo que sube, no un muro o una reja.
- **145/145** apoyos de ese corte (142 con el camino como primera cara y tres con el ribete encima) y **45/45** controles de continuidad corta (s = 29–31 m, t = −1 a +1 m) aceptados por `createHeritageCollision` con radio 0,32 m y nivel de pies de malla pública/pavement/terreno. Es **sólo barrera patrimonial nativa**: no verifica el navegador, el resto de redes, el movimiento, las pendientes reglamentarias ni la accesibilidad presencial.
- El pavimento pasa de 140,806 a 142,005 m entre ambos puntos extremos muestreados, unos 1,20 m de desnivel digital transversal en 2,88 m (41,6% entre los extremos dibujados). No es un valor de obra.

## Qué sitúan los dos vuelos históricos

Bandas alrededor del mismo perfil, ±2,40 m a lo largo y ±2,90 m de costado, nubes ICV [2009](https://descargas.icv.gva.es/dcd/03_mde/01_lidar/2009_CVAL_0005/01_Nube/01_25830_04_RA_00_SAC_13_LAZ/030101_2009CVAL0005_25830_RA_SAC_732-4396.laz) y [2015](https://descargas.icv.gva.es/dcd/03_mde/01_lidar/2015_PVAL_0005/01_Nube/01_25830_05_CP_03_IRG_13_LAZ/030101_2015PVAL0005_25830_CP_IRG_732-4396.laz), existentes en caché, ETRS89/UTM30. Se ajusta `h = h0 + a*s + b*t` por mínimos cuadrados **sólo en el interior apoyado** (t de −0,45 a +1,45) para separar el ascenso longitudinal del transversal. El período, escala y muestreo dan una referencia histórica, no una cota certificada del acabado actual.

| Vuelo | Suelos clase 2 interiores | Ascenso s del suelo | Transversal t del suelo | Transversal del piso digital en los mismos XY | RMS piso digital frente a los ecos |
| --- | ---: | ---: | ---: | ---: | ---: |
| 2009 | 9 | 7,44% | 8,66% | 32,21% | 0,157 m |
| 2015 | 8 | 9,39% | 6,84% | 28,14% | 0,127 m |

En el interior hay siete pares de suelo de campañas diferentes (0,134–0,429 m en planta y diferencia absoluta ≤0,08 m, siete retornos distintos de 2009); fuera, dos pares en el talud (t alrededor de −2,4 a −2,65) confirman un lado bajo separado. **Cero** ecos de suelo entre t = −1,45 y −0,50 en ambos vuelos, justo antes del murete/barandilla. No trazar un plano por todo el ancho, ni situar la barandilla por la cota baja o los ecos altos. La correlación en el interior no elimina incertidumbre de la rasante actual, posterior a la intervención del 2016, y la diferencia de pendiente ajustada no es una altura medida de huecos.

**Decisión:** conservar el paso; no hay una obstrucción nativa comprobada en el único perfil. Sí hay un candidato futuro para mejorar la **sección transversal del firme**: sus mitades no deben heredar automáticamente toda la caída del talud. Sólo con una sección actual a ambos lados de la barandilla, o una fuente contemporánea que distinga grava, murete y roca a la escala de esa franja, plantear un recorte local (no alisar el recinto, levantar el murete ni mover el recorrido). El relieve y las trazas B/C siguen fuera del alcance.

## Reproducir

1. `node research/mobile-atlas/check-san-fernando-rampa.mjs . > native.json` (Node 24; el árbol `dist` debe coincidir con el auditado).
2. Con las nubes ICV enlazadas ya descargadas y `laspy`, `lazrs` y `numpy` instalados: `python research/mobile-atlas/sample-san-fernando-rampa-laz.py native.json <2009.laz> <2015.laz> > lidar.json`.
3. `node research/mobile-atlas/check-san-fernando-rampa.mjs . lidar.json > resultados.json` devuelve los sondeos del modelo y los ecos de suelo en las mismas XY. En [el resumen](../../research/mobile-atlas/san-fernando-rampa-seccion-cpu.json) se separa el conteo del corte de los 45 controles de su entorno inmediato.
