# Sector 21 · Niveles y escalones de Plaça de l’Hospital

La plaza no es una superficie uniforme. En la [vista a pie de diciembre de 2021](https://s1.wklcdn.com/image_43/1302911/90373989/59017984.jpg) se distinguen al menos dos cantos de ladrillo a distintas distancias: uno entre el primer plano y la zona enlosada, y otro más al fondo, junto a la zona arbolada. Documentan cambios de plano localizados, no el número de peldaños de una escalera continua. El arbolado y la perspectiva impiden seguir completos los extremos y distinguir qué empalmes son planos, en pendiente o escalonados. No deben confundirse con la escalera exterior del CEAM.

La [ortofoto ICV 2025 y las tomas PNOA 2021/2024](sector21-hospital-pavimento-norte.md#registro-de-la-franja) acotan el recinto y su contacto con la calzada diagonal, pero no resuelven suficiente planta o altura de cada canto. Las [notas de movilidad del Ayuntamiento, incidencia 28](https://aytosagunto.es/media/pdzduti4/edusi_join_sagunt_anexos.pdf#page=120) registraron un problema histórico de recorridos accesibles. No son un plano, una certificación actual ni una prueba de qué acceso tiene rampa.

## Cotas de contraste, no cotas de los peldaños

Muestreo común de 36 puntos ETRS89/UTM 30N sobre [MDT ICV 2015 de 1 m, hoja 0668](https://descargas.icv.gva.es/dcd/03_mde/02_mdt/2015_PVAL_0100/01_Malla/01_25830_01_Hoja_CV50_03_TIF/030201_MDT_2015PVAL0100_25830_01_Hoja_CV50_0668.tif), control con [MDT IGN de 5 m](https://www.ign.es/web/ide-area-nodo-ide-ign) y consultas sobre el relieve base local en Atlas y Simulador WebGL2. La tabla indica la diferencia entre extremos; un perfil mayor incluye además variación interior. Las alturas cartográficas no son obra medida.

| Perfil | Recorrido | ICV 2015 | Atlas | Simulador |
| --- | --- | ---: | ---: | ---: |
| A | Borde norte, oeste → este, 26 m | −1,36 m | −0,93 m | −0,90 m |
| B | Llegada desde el sur, sur → norte, 20 m | +0,18 m | +0,20 m | +0,20 m |
| C | A través del interior, oeste → este, 25 m | −1,29 m | −0,90 m | −0,90 m |

En A y C el extremo occidental ronda 50,9 m en las tres series, pero en el extremo oriental el MDT histórico queda 0,38–0,44 m por debajo de ambos visores. El IGN de 5 m coincide en el sentido de la caída en A y C, sin resolver el borde. No bajar la plaza 0,4 m de forma uniforme: la discrepancia está concentrada en la llegada oriental de estos perfiles y no acredita una altura de escalón. En B los perfiles no son monótonos; representar ese acceso como una rampa continua sería una deducción injustificada.

## Comprobación focal de los bordes

Una [segunda vista frontal publicada por Levante-EMV en mayo de 2023](https://estaticos-cdn.prensaiberica.es/clip/c21ad8d4-91c7-42f0-b2d1-e09a0d33f62f_alta-libre-aspect-ratio_default_0.jpg) muestra un canto continuo de ladrillo en el primer plano, delante del enlosado que llega al CEAM. Los huecos del centro y la medianera con el número 11 registran la orientación, no el extremo de la arista ni su altura. No consta la fecha de captura y la publicación es de la fase de licitación, no una prueba posterior a la obra. La foto de 2021 sigue siendo el contraste de la plaza desde otro punto; las otras dos tomas de ese recorrido muestran [la placa](https://s0.wklcdn.com/image_43/1302911/90373989/59017980.400x300.jpg) y [un coche en primer plano](https://s1.wklcdn.com/image_43/1302911/90373989/59017990.400x300.jpg), no los empalmes del suelo.

Las mayores caídas entre puntos adyacentes de los dos perfiles hacia el este acotan dos bandas que conviene **verificar por separado**, no unir como una arista:

| Banda (UTM 30N) | Caída ICV 2015 | Atlas / Simulador | Situación en el modelo |
| --- | ---: | ---: | --- |
| A11–A12, E733256–258 / N4395800 | −0,352 m en 2 m | 0 / 0 m | Fuera del enlosado: a 1,08 m de su perímetro y a 4,37 m del eje hacia n’Abril. |
| C07–C08, E733251,5–254 / N4395796 | −0,266 m en 2,5 m | −0,039 / −0,025 m | Cruza el perímetro: 1,775 m dentro del enlosado; el extremo oriental queda fuera. |

Entre B03 y B04, junto al borde sur modelado, la diferencia del MDT es +0,105 m en 2 m. Su coincidencia con el desplazamiento del material no demuestra un escalón. Los recortes a igual extensión en PNOA 2021/2024 e ICV 2025 no permiten asignar las bandas a los cantos de las fotos. En la siguiente pasada, comprobar primero el borde frente al CEAM desde arriba y desde abajo, y por separado el encuentro hacia n’Abril. No trasladar ninguna caída del MDT a la altura de una tabica.

### Contraste con retornos de suelo de 2015

Se descargó la [nube clasificada ICV, hoja 732-4396](https://descargas.icv.gva.es/dcd/03_mde/01_lidar/2015_PVAL_0005/01_Nube/01_25830_05_CP_03_IRG_13_LAZ/030101_2015PVAL0005_25830_CP_IRG_732-4396.laz) localizada por [el índice de distribución](https://terramapas.icv.gva.es/0301_2015PVAL0005_hojas?service=WMS&request=GetCapabilities). [ICV documenta vuelo entre octubre y noviembre de 2015, cotas ortométricas y ETRS89/UTM 30N](https://datos.gob.es/es/catalogo/a10002983-lidar-2015-de-05-puntos-por-metro-cuadrado-de-la-provincia-de-valencia), atribución ICV / PNOA-LiDAR 2015 CC BY 4.0. El LAZ completo contiene 4.776.112 puntos (SHA-256 `dd8e6a53b6f9afd7b8cd266780fff6371cf209281f50366a548561dfe2d3a5a8`). En el recorte E733230–265/N4395783–5805, 369 de 1.186 retornos pertenecen a la clase suelo (2); no se incluyen retornos de vegetación ni edificios. Es un contraste **sin interpolación**, pero de la misma campaña histórica que el MDT de 1 m, no una observación reciente ni un segundo vuelo.

| Entorno de banda | Ventanas contiguas en E/N (m) | Puntos de suelo | Diferencia entre medianas |
| --- | --- | ---: | ---: |
| Oeste → este amplio | E733234–242 vs. E733253–261, N4395794–5802 | 48 / 52 | −1,115 m |
| A11 → A12 | E733255–257 vs. E733257–259, N4395798–5802 | 8 / 6 | −0,295 m |
| C07 → C08 | E733250,25–252,75 vs. E733252,75–255,25, N4395794–5798 | 4 / 8 | −0,155 m |
| B03 → B04 | N4395788–5790 vs. N4395790–5792, E733243–247 | 2 / 1 | No concluyente |

Al mover las ventanas 0,5 m al oeste o este, la diferencia en A varía entre −0,23 y −0,36 m; sus mitades norte y sur conservan el signo (−0,30 y −0,33 m, solo 4/3 retornos cada una). Eso refuerza el descenso histórico en A, no registra dónde está el canto de ladrillo. C tiene cobertura irregular y la señal es menor; las dos mitades dan −0,08 y −0,21 m, esta última comparando con un solo punto al oeste. No unir A y C. B no sustenta una rampa ni escalón.

**Criterio para la tercera cobertura.** La [tabla del IGN](https://pnoa.ign.es/pnoa-lidar/especificaciones-tecnicas) distingue el objetivo de RMSE vertical del vuelo (≤10 cm) del modelo de elevaciones (≤15 cm en el resumen); las [especificaciones de clasificación de marzo de 2026, §2.6, pp. 3–4](https://pnoa.ign.es/resources/archivos/EspTec/Especificaciones_tecnicas_clasificacion-LID3.pdf#page=3) establecen un máximo de producción de 30 cm RMSE para el modelo interpolado. Son especificaciones distintas, no cotas certificadas en esta plaza. La cuadrícula de 0,5 m servirá para contrastar la rasante y priorizar cubiertas, no para fijar tabicas. La [nube de tercera cobertura](https://pnoa.ign.es/pnoa-lidar/productos-a-descarga) se distribuye por km: seleccionar la celda UTM 30N E733000–734000/N4395000–4396000. Su archivo concreto y retornos no están comprobados. Antes de cambiar la malla caminable: comparar puntos de suelo a ambos lados en varias secciones, comprobar continuidad y extremos con una vista a pie fechada o un levantamiento, y probar ambos sentidos de paso. Si falta evidencia, no mover la rasante ni la colisión.

## Diferencia con lo que hay y criterio de la intervención

El [enlosado](sector21-hospital-pavimento-norte.md) es una malla adaptada al relieve con un desplazamiento visual nominal de 0,105 m. En los puntos donde el rayo la alcanza ese desplazamiento coincide en ambos visores, dentro de la tolerancia de triangulación; **no es la altura de una tabica ni añade un escalón transitable**. El relieve ya cae hacia el este, pero la malla de enlosado no dibuja los bordes a saltos de la toma a pie. La red de la plaza conserva su diagonal, no se abre otra calzada ni se extiende automáticamente el recorrido peatonal.

Pendiente para modelar: registrar en planta los cambios de plano, ver extremos opuestos desde abajo y desde arriba, y comprobar en particular el encuentro con el vial diagonal y la salida hacia n’Abril. Separar luego los tramos con peldaño de los accesos que realmente mantienen continuidad. En la revisión del Simulador comprobar subida y bajada, continuidad del suelo y colisión en ambos sentidos, antes de considerar cerrados los accesos. En esta pasada se documenta el contraste; no se cambian geometría, accesibilidad ni navegación.

![Perfiles y puntos de control](sector21-hospital-niveles.webp)

[36 consultas en TSV](sector21-hospital-niveles.tsv). La elevación de la malla solo se anota donde se identificó un impacto sobre el enlosado; una casilla vacía no demuestra por sí sola que allí falte pavimento.
