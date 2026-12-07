# Núcleo de Sagunto: primera tanda de 12 sectores

Orden original: **20, 21, 22, 23, 27, 28, 29, 14, 15, 16, 17 y 11**. Desde el 6 de diciembre, el **20 queda en pausa, abierto**; la prioridad activa es el **21 completo**. La numeración se conserva de oeste a este y de norte a sur. Con la cuadrícula original, número = `1 + (columna − 4) + 6 × (fila + 5)`. El mapa incluye ambas riberas; Puerto y litoral quedan fuera. Este fichero acompaña futuras revisiones locales de Atlas y Simulador; no implica cambios en main ni en el Site.

| N.º mapa | ID de cuadrícula | Entradas de partes Atlas | Entradas de red | Estado |
|---:|:---:|---:|---:|---|
| 20 | `5_-2` | 822 | 176 | En pausa, sin cerrar. Trabajo previo: [Santa Anna, Plaça del Pi y bordes](#sector-20--santa-anna-y-ladera); [ajuste de Gilet](sector20-gilet-contacto.md) y [ajuste de Crist Rei y Mestre](sector20-crist-rei-contacto.md); [Santa Anna y Plaça del Pi](sector20-santa-anna-tanda.md); [Creu, Pi y Petrés](sector20-manzanas-creu-pi.md); [escalera de Pedres Blaves](sector20-pedres-blaves.md) y [control de cotas](sector20-perfiles.md); [cubiertas y patios de Petrés](sector20-petres-cubiertas.md); [pasada de toda la cuadrícula](sector20-pasada-integral.md); [Pedres Blaves y enlaces de Crist Rei](sector20-crist-rei-enlaces.md); [plataforma y escalera B4](sector20-ladera-b4.md); [control de costura y frentes](sector20-costura-21.md); [encuentro de Gilet con José Lerma](sector20-gilet-encuentro.md); [cubierta baja de Emili Llopis](sector20-emili-llopis.md); [glorieta de Sants de la Pedra](sector20-sants-de-la-pedra.md); [rampa al Palancia](sector20-palancia-rampa.md); [frentes de Crist Rei y Gilet](sector20-crist-rei-frentes.md); [azud de Pedres Blaves](sector20-assut.md); [frentes por manzanas](sector20-frentes-manzanas.md); [volúmenes de Doctor Palos](sector20-doctor-palos.md); [cinco fachadas de Crist Rei](sector20-crist-rei-frentes-catastro.md); [peldaños del tramo alto](sector20-pedres-blaves-tramo-alto.md); [seis fachadas de Gilet](sector20-gilet-tramo-73-83.md); [frente este de Gilet 63](sector20-gilet-63.md); [portada de Santa Anna y referencias de Pi](sector20-santa-anna-portada.md) |
| 21 | `6_-2` | 3319 | 337 | En curso: [pasada de las 25 celdas y contraste inicial de red](sector21-arranque.md); [pavimento de l’Hospital](sector21-hospital-pavimento.md) y [fachada del Castell 38](sector21-castell38-fachada.md) verificados en ambos visores; [calzada de Plaça del Districte](sector21-districte.md) ajustada en Atlas; [tres fachadas de Bon Succés y Na Marcena](sector21-bon-succes-na-marcena.md) en ambos visores; [portada de la parroquia del Bon Succés y contraste del borde norte](sector21-districte-norte.md); [acera de Sant Francesc e índice de fichas](sector21-sant-francesc-acera.md); [cuatro fachadas de Darrere l’Escola](sector21-darrere-escola.md); [cinco frentes más de la manzana 32595](sector21-manzana32595.md); [cubierta oriental de Darrere l’Escola 2](sector21-escola2-cubierta.md); Plaça Major n.º 9 trabajado de forma puntual |
| 22 | `7_-2` | 3329 | 296 | En revisión: [Camí Reial, 88–118](cami-reial-39588.md) |
| 23 | `8_-2` | 407 | 159 | Inventariado |
| 27 | `6_-1` | 83 | 154 | Inventariado |
| 28 | `7_-1` | 1011 | 267 | Inventariado; Sendra y [corredor exterior](corredor-28-29-estacion.md) |
| 29 | `8_-1` | 178 | 207 | Inventariado; [estación, andenes y pasarela](corredor-28-29-estacion.md) contrastados por pieza |
| 14 | `5_-3` | 223 | 213 | Inventariado |
| 15 | `6_-3` | 980 | 125 | Inventariado; [contraste de huella, cubierta e interior del Trinquet](sector15-trinquet.md), sin cierre |
| 16 | `7_-3` | 86 | 198 | Inventariado |
| 17 | `8_-3` | 37 | 144 | Inventariado |
| 11 | `8_-4` | 47 | 56 | Inventariado; actuación puntual en la Alquería de l’Aigua Fresca |

Base: [partes](inventario-partes.tsv) y [red](inventario-red.tsv) de la rama. Son entradas de inventario, no edificios físicos únicos, ni número de calles o puentes. **Avance de cierre: 0/12.** Los cambios puntuales no cierran una cuadrícula. Para cerrarla en esta iteración: identificar y recorrer todos los subtramos de la cuadrícula, también sin nombre, cotejar la base contra ICV/Catastro y foto real, aplicar solo cambios fundamentados, comprobar Atlas y Simulador a pie y desde arriba, y dejar visibles las lagunas que no se puedan verificar. Distinguir cubierta, frente, patio, medianera, rasante e infraestructura; no extrapolar atributos por contigüidad.

## Sector 20 · Santa Anna y ladera

**Sector de 500 m**: E 732500–733000, N 4395500–4396000 (ETRS89 / UTM 30N). [Ficha previa del convento](santa-anna-placa-del-pi.md). Consulta oficial [Callejero ICV](https://datos.gob.es/es/catalogo/a10002983-callejero-digital-normalizado-de-la-comunitat-valenciana): WFS `https://terramapas.icv.gva.es/0901_Viarias`, `Callejero.Calles` y `Callejero.Portales`, BBOX `732500,4395500,733000,4396000,EPSG:25830`, salida GPKG. Intersección exacta: 80 ejes con longitud positiva dentro del sector, 20 rótulos distintos, 360 registros de portal. No se presupone que los 96 registros adicionales de la red Atlas sean omisiones o duplicados del callejero: su segmentación es diferente e incluye 33 trazos de tipo sendero, 21 peatonales tipo footway y 8 escaleras.

**Ortofoto del sector entero revisada**: [ICV 2025, CC BY](https://datos.gob.es/es/catalogo/a10002983-ortofoto-de-2025-de-la-provincia-de-valencia-en-rgbi-y-de-15-cm-de-resolucion), WMS `https://terramapas.icv.gva.es/0202_2025PVAL0015`, capa `2025PVAL0015_RGB`, mismo recorte sin el CRS final, 1800 × 1800. Se distinguen huerta y trazas del cauce al NO, corredor diagonal y glorieta, manzanas de Gilet/Crist Rei con terrazas y cubiertas inclinadas intercaladas, jardín y patios del convento en el borde este, y una ladera sur con senderos y una plataforma rectangular que no aparece como calle. No dibujar volúmenes o cotas por su sombra, ni considerar vacías las celdas que no tienen ejes ICV.

### Cuadrícula de campo de 100 m

Columnas A–E de oeste a este y filas 1–5 de norte a sur. Cada par es `ejes ICV con longitud positiva / portales`. Los ejes que atraviesan varias celdas se repiten en esta tabla.

| Norte a sur | A | B | C | D | E |
|---|---:|---:|---:|---:|---:|
| 1 | 0 / 0 | 0 / 0 | 3 / 0 | 9 / 5 | 7 / 40 |
| 2 | 0 / 0 | 5 / 0 | 8 / 17 | 9 / 17 | 7 / 33 |
| 3 | 0 / 0 | 14 / 41 | 12 / 41 | 13 / 73 | 16 / 43 |
| 4 | 0 / 0 | 0 / 0 | 0 / 0 | 4 / 14 | 6 / 35 |
| 5 | 0 / 0 | 0 / 1 | 0 / 0 | 0 / 0 | 0 / 0 |

- **B3–D3:** recorrer las fachadas de Gilet y [Crist Rei](sector20-crist-rei.md) por ambas aceras; enlazar D2 por Emili Llopis, Hort del Marqués y Petrés. Separar las terrazas de azotea de los tejados de teja que comparten manzana. La ortofoto no distingue los huecos de fachada.
- **E2–E4:** Creu de Santa Anna y Dos de Maig (E2), entrada y ala del convento, Plaça del Pi y Hort d'Ais (E3), salida hacia Aqüeducte y Pare Maresme (E4). Ver el entorno completo, no sustituir la plaza por una pieza aislada.
- **A/B y filas 4–5:** contrastar caminos, pendientes y bancales (sin atribuir función a la plataforma por la imagen sola). Verificar el único portal ICV de B5 antes de inferir que existe un camino omitido.

### Contraste a pie y continuidad 20 → 21

Fotos originales de Joanbanjo, 9 abril 2018, CC BY-SA 4.0, inspeccionadas como referencia, sin copiar al repositorio:
- [Creu de Santa Anna](https://commons.wikimedia.org/wiki/File:Carrer_de_la_Creu_de_santa_Anna%2C_Sagunt.jpg): la foto contiene las dos alineaciones, distintos zócalos y vuelos, balcones puntuales, aceras estrechas y la escalera al fondo. Mantener el cambio de rasante y distinguir cuerpos en lugar de aplicar una fachada continua de catálogo. No acredita pavimento o instalaciones en 2026.
- [Casa de Santa Anna](https://commons.wikimedia.org/wiki/File:Casa_al_carrer_de_santa_Anna%2C_Sagunt.jpg) y [cruce del Bon Succés](https://commons.wikimedia.org/wiki/File:Carrers_i_ermita_del_Bon_Succ%C3%A9s_de_Sagunt.jpg): la barandilla, la composición de huecos y el remate de la cubierta permiten reconocer la misma casa blanca en ambas fotos. La segunda añade la forma estrecha del encuentro y el volumen ocre de la ermita. Usarlas como pareja para replantear el cruce al pasar al sector contiguo, sin copiar vehículos ni afirmar un portal que no se ha identificado.
- [Torre de Santa Anna, señal](https://commons.wikimedia.org/wiki/File:Panell_informatiu_de_la_torre_de_santa_Anna%2C_Sagunt.jpg): confirma la denominación y la vista de relación con el casco; no proporciona un alzado completo.

En los portales 3–8 de Plaça del Pi que se anotaron en un recorte anterior de ambos sectores, solo el **3** cae dentro de esta cuadrícula: E 732987,67, N 4395784,09, dentro de `cat-3160227YJ3935G_part2-0`. La pieza OSM `1425386115` queda al este del límite (E 733017,93–733032,90), en el **21**. En geometría proyectada tiene unos 94,8 m², con 78,2 m² de intersección con `cat-3159901YJ3935G_part1-0` y otros 7,0 m² con la parte 2. Revisar duplicación visual y alturas en ambos motores antes de suprimirla; las intersecciones parciales no autorizan un borrado.

### Pavimento posterior al vuelo y continuidad con el sector 21

El [Ayuntamiento anunció el fin de las obras el 26 de noviembre de 2025](https://aytosagunto.es/es/actualidad/2025-11-26-finalizan-las-obras-en-las-calles-caballeros-jose-lerma-y-gilet/), después del vuelo ICV de primavera. Describe adoquines renovados y plataforma única en la intervención. El [alcance adjudicado](https://aytosagunto.es/es/actualidad/el-ayuntamiento-de-sagunto-invertira-626-717-euros-en-las-obras-de-repavimentacion-de-las-calles-caballeros-jose-lerma-mariano-mestre-y-gilet) enlaza Plaça Major con la intersección de Algar a través del corredor Cavallers–José Lerma–Mariano Mestre–Gilet. Ese alcance es una pista, no un plano de obra ejecutada por portal.

**Las fotografías del propio parte no muestran una sección uniforme.** En [3996](https://aytosagunto.es/media/5mvnswgq/img_3996_c.jpg) y [4009](https://aytosagunto.es/media/fvvjww24/img_4009_c.jpg) se ve adoquinado casi continuo de fachada a fachada, con bandas y sin bordillo alto, pero no queda fijado el tramo de cada toma. En [4012](https://aytosagunto.es/media/yfeicu5d/img_4012_c.jpg) se lee la placa «Carrer de Gilet» sobre el muro curvo de mampostería; la imagen muestra una franja lisa oscura en el centro y pavimento claro lateral, con borde bajo visible. No copiar el patrón de adoquín continuo a ese frente ni eliminar todos los bordillos por el nombre de la calle. La publicación no indica fecha individual ni coordenadas de las tomas. Usar las imágenes como referencia, no como texturas. Para modelar: localizar el quiebro del muro y sus dos frentes contra el parcelario/ortofoto, fijar los extremos de cambio de sección y comparar capturas desde el suelo en ambos sentidos en Atlas y Simulador. No deducir espesor, alturas ni pendientes exactas a partir de una perspectiva.

**Control de costuras.** El ID original `22922669` (Gilet) cruza la divisoria 20/21 cerca de E 733000, N 4395731, EPSG:25830 (interpolación del eje, no punto topográfico). En esa costura comparten 15 identificadores originales y ningún ID de tramo, entre ellos Gilet, Plaça del Pi, Aqüeducte, Llopis y Doctor Palos. 20/14 también tiene 11 originales y cero tramos iguales; 21/22 tiene 15 originales; 22/28, 18; 28/29, 21; y 17/11, 11. Comparar por tipo de red e ID original y después comprobar extremos, cota y superficie; ni un ID común acredita un paso compartido ni cero IDs de tesela acredita una discontinuidad. Revisar también senderos y piezas sin nombre. Los 12 prioritarios suman 10.522 entradas de parte y 2.332 entradas de red (92,0 % y 60,2 % de sus inventarios respectivos); esto dimensiona el trabajo, no mide el porcentaje completado.

**Prueba de geometría de red.** El [auditor de uniones](../../research/geospatial/audit_core_seams.py) lee la red que carga el Simulador y cruza cada par de cuadrículas por coordenada, conservando el ID original. Uso: `python research/geospatial/audit_core_seams.py 20 21`. En las costuras 19/20, 14/20, 20/21, 21/22, 22/28, 28/29 y 11/17 encontró respectivamente 8, 12, 16, 16, 23, 21 y 11 contactos de eje con continuación del mismo origen en el lado opuesto (tolerancia de 25 cm a lo largo del borde). Son posiciones, no identificadores únicos: un vial puede cruzar un borde varias veces. No incluye encuentros de esquina, no une IDs diferentes y no sustituye una prueba a pie. En Gilet, las piezas `22922669:1` y `22922669:0` llegan a la misma coordenada de tesela, (3000, −731,2); la red no aporta cota de tablero para ese punto. Hay continuidad horizontal en los datos servidos, no una prueba de rasante, pavimento ni pasos peatonales. Cuatro pruebas unitarias cubren teselas, eje sin partir, discontinuidades y cotas explícitas; falta validación visual en los dos modos.

**Edificios en el límite.** La [prueba de huellas](../../research/check-sagunto-building-seam.mjs) encuentra 34 partes con superficie construida a ambos lados de E 733000 m, 15 servidas por el 20 y 19 por el 21. Comprueba los patios como huecos, no encontró IDs duplicados entre ambas teselas y verifica que los límites de geometría contienen las huellas enteras. La política de carga del Simulador selecciona las dos teselas desde cada uno de cuatro puntos de aproximación, con los tres presupuestos de carga (12, 24 y 42 teselas). Ejecutar `node research/check-sagunto-building-seam.mjs`. Caso visual de control: `cat-3161213YJ3936A_part3-0`, servida por el 20, se extiende de E 732980,5 a 733040. No cortarla ni duplicarla en el otro lado. Falta observar la malla, los patios y las fachadas durante el cambio de nivel de detalle en el navegador; estas pruebas no certifican el render.

**Recorrido de comprobación en Gilet.** Tomando como origen el encuentro con José Lerma en la malla territorial (x 3007,2, z −731,3), el límite aparece a ~7,2 m; Pare Maresme a ~7,9 m; el cambio de dirección intermedio a ~69,8 m; Dos de Maig a ~123,5 m y Algar a ~183,2 m. Medidas a lo largo del eje entregado hacia el oeste, no de replanteo. Repetir el recorrido al revés para comparar pavimento y bordillo de las fotos; no fijarles automáticamente estas posiciones. El expediente [17/23-C](https://contrataciondelestado.es/wps/poc?idEvl=mtdnAUGcAMBVkTabT%2FRM8A%3D%3D&uri=deeplink%3Adetalle_licitacion) indexa un proyecto con nombre «01 Proyecto.pdf»; en esta comprobación no se pudo abrir el documento. Si se recupera, separar secciones proyectadas y evidencia de ejecución.

### Escaleras, rasantes y espacio libre de Hort d’Ais

Puntos de contraste en los datos servidos por el Simulador, en EPSG:25830 del sector 20. Las diferencias de nivel son lecturas de la superficie interpolada de la app (capa Sagunto de 2 m y mezcla con capas más gruesas en sus bordes), **no** mediciones entre peldaños ni prueba de acceso. Los ocho registros etiquetados como escalera en el 20 se concentran en cuatro grupos:

| Sector de campo | Registros y continuidad | Qué comprobar a pie |
|---|---|---|
| B3–B4, ladera | `733198256:0` y `:1` son una misma traza; desde E 732615/N 4395740, pasa por E 732630/N 4395705 y llega a E 732629/N 4395665. | La superficie actual sube ~51 m a lo largo de los dos segmentos; confirmar escalones, descansillos y pasos, no derivar una escalera uniforme de la pendiente. |
| E3, junto a Santa Anna | `670291896:0`, camino `670291897:0` y `670291898:0` comparten los nodos 6277125269/6277125270. | La malla cae ~1,1 m, ~1,2 m y ~0,7 m respectivamente en la secuencia indicada; conservar el sendero intermedio como pieza distinta hasta verificar el detalle. |
| E3, costura 20/21 | `1421545163:1` y `:0` llegan a **(3000, −739,2)** en ambas teselas, con el mismo nodo de corte. El corte está ~8 m al norte del de Gilet. | Una sola traza, no dos. La malla toma ~55,22 m en el nodo por ambos lados (extremos ~55,40 y 54,98 m); tomar una captura que incluya las dos mitades. La igualdad en el nodo no certifica que los peldaños estén dibujados. |
| E4, Aqüeducte | `1357547424:0`, `1357547427:0` y `1357547429:0`. La segunda enlaza con la calle en los datos. | Diferencias de ~−2,34 m, +2,63 m y −0,09 m entre extremos según el orden de cada eje. La última es casi plana en la malla, no evidencia suficiente para borrar la etiqueta ni inventar peldaños. |

[**Hort d’Ais cruza la misma costura**](sector20-hort-ais.md) por E 733000, N 4395801,4, con el ID original `163560116` y el mismo extremo en las dos teselas. El [expediente municipal 3073215E, pp. 33–35](https://aytosagunto.es/media/wjiofjv1/3073215e-resoluci%C3%B3n-n%C2%BA-11203-de-02_11_2026-_3073215e-resoluci%C3%B3n_-tr%C3%A0mite-consultas_-segra-1257128.pdf#page=34) distingue seis plantas consolidadas en parte de dos manzanas, una transición de tres plantas y un aparcamiento existente por debajo del espacio libre. No trasladar el garaje al paisaje como un volumen visto ni convertir la propuesta urbanística en un levantamiento actual.

En el modelo, una consulta de huellas con al menos un vértice a 25 m o menos de ese eje localiza partes de `3160210YJ3936A` descritas con entre cinco y ocho niveles. Hay diferencias incluso entre piezas contiguas: `part25-0` figura con ocho niveles y altura de 21,4 m de LiDAR, mientras que `part22-0` tiene ocho niveles pero altura LiDAR de 10,6 m. Son casos para comparar con la rasante, los cuerpos de cubierta y el Catastro por planta, **no** una razón para igualar todo a seis niveles. No se asignaron todavía las dos zonas del plano municipal a referencias concretas.

### Dos de Maig y Mestre En Marià: separar obra, restos soterrados y calle actual

La obra **89/19-C** de acondicionamiento de Dos de Maig y parte de Mestre es distinta del corredor 17/23-C de 2025. El [balance municipal de abril de 2023, p. 12](https://aytosagunto.es/media/zbofzaio/trasllat-acord-n-10-jgl-de-28-04-2023-sefycu-4073592.pdf#page=12) da la primera por ejecutada y recibida; el [listado de obras](https://aytosagunto.es/media/vjnihkyo/obras-p%C3%BAblicas-m%C3%A1s-importantes-en-ejecuci%C3%B3n-y-finalizadas.pdf#page=1) aporta un punto de referencia, no su perímetro. Que Mestre aparezca también en el itinerario adjudicado en 2024 no prueba una superficie uniforme entre estos dos trabajos.

En la red actual, no hay dato de superficie en cuatro segmentos de Dos de Maig (`162957590:0–1`, `162957599:0–1`, ~192 m de eje) ni en cinco de Mestre (`163061717:0–4`, ~269 m). No inferir el acabado a partir de `residential`, `living_street` o `pedestrian`. Usar cuatro cruces de foto, mirando en ambos sentidos:

| Cruce | E / N · EPSG:25830 | Nodo |
|---|---|---|
| Dos de Maig / Gilet | 732887,9 / 4395748,5 | `246822774` |
| Dos de Maig / Mestre | 732869,5 / 4395693,1 | `1747473795` |
| Mestre / Crist Rei | 732766,0 / 4395754,3 | `1748371020` |
| Mestre / Gilet, cerca de las escaleras E3 | 732978,0 / 4395730,4 | `1748370989` |

La planta y las fotos de obra de [Perales, Arse 54 (2020), pp. 191–194](https://centroarqueologicosaguntino.es/wp-content/uploads/2021/03/9.-art.pablo_perales.pdf#page=1) separan los tramos Font de Santa Anna → Dos de Maig → Mestre 16. Al cotejar el [callejero ICV](https://datos.gob.es/es/catalogo/a10002983-callejero-digital-normalizado-de-la-comunitat-valenciana) con la tesela de edificios del 20, se han localizado tres anclajes para las fotos de la p. 194:

| Portal actual | E / N · EPSG:25830 | Parte Atlas que contiene el punto |
|---|---|---|
| Mestre 22 | 732908,11 / 4395705,31 | `cat-3059117YJ3935G_part1-0` |
| Mestre 18 | 732925,67 / 4395702,69 | `cat-3059115YJ3935G_part1-0` |
| Mestre 16, extremo del callejón | 732936,88 / 4395705,48 | `cat-3059801YJ3935G_part2-0` |

Los anclajes ayudan a orientar los encuadres; no identifican por sí solos el alzado ni son coordenadas de las cámaras. Las fotos muestran bordillos, paramentos y barandillas durante las obras. La publicación prevé volver a cubrir el acueducto en este corredor, sin confirmar marcas o paneles definitivos. No convertir la excavación fotografiada en una zanja abierta de la maqueta ni confundirla con otros restos visibles junto a Gilet.

### Otros cambios de fecha que condicionan las siguientes cuadrículas

- **Sector 22, Rosa 17 / Na Raseta:** el cruce en la red es E 733945,9 / N 4395648,2 (nodo `911533830`); el portal ICV 17 está en E 733952,20 / N 4395658,11, a ~0,64 m de `cat-4059811YJ3945G_part1-0`. La planta parcelaria histórica ya rotula esa parcela como 11 en la manzana 40598, un contraste adicional; el 19 corresponde a una huella vecina distinta. Las [fotos de Arse, pp. 195–196](https://centroarqueologicosaguntino.es/wp-content/uploads/2021/03/9.-art.pablo_perales.pdf#page=5) enseñan el paño irregular de piedra en planta baja y una banda vertical estrecha sobre la fachada moderna. No extender la piedra al resto del frente ni al 19/21. Antes de modelar, comprobar qué cara conserva el paño y su extensión actual; no usar la foto de 2020 como textura contemporánea.
- Castillo/Teatro: [la finalización municipal de marzo de 2026](https://aytosagunto.es/es/actualidad/2026-03-30-el-ayuntamiento-de-sagunto-finaliza-las-obras-para-mejorar-el-entorno-monumental-del-castillo-y-del-teatro-romano/) documenta cambios en bordes, barandillas, rampas, escaleras y accesos que no se deben deducir de la ortofoto de primavera de 2025.
- Sector 29: el expediente municipal 2720489H (13/26-C), [Junta de Gobierno, asunto 11](https://aytosagunto.es/media/gwtjepvm/extracto-web-jgl260417.pdf#page=1), corresponde a protecciones de la pasarela de la estación. Es distinto del intercambiador y no documenta por sí solo el estado final de la pasarela.
- Sector 21: el anuncio del [proyecto de aseos del Mercado Municipal](https://aytosagunto.es/es/actualidad/2026-05-11-la-junta-de-gobierno-local-licita-las-obras-de-construccion-de-aseos-publicos-para-la-glorieta-en-el-mercado-municipal-de-sagunto/) describe nuevas puertas hacia la Glorieta. No modelarlas como ejecutadas sin una foto de obra final o comprobación equivalente.

**Pendiente de cierre:** fotos recientes de fachadas corrientes y rasantes, cruces sin registro ICV, geometría respaldada por el contraste, y validación visual Atlas/Simulador. La prioridad por cuadrícula no corta las edificaciones ni las calles en el límite: los elementos que continúan se comprueban en el sector vecino.
