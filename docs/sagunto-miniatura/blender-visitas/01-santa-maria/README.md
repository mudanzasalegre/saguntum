# SAGUNTUM · Atlas vivo · 01 · Santa María de Sagunt

[Continuación de la visita · Capillas e iluminación interior V35 y V36](luz-interior.md)

**Blender 4.3.2 · Cycles · V31 → V34 · 26 de diciembre de 2026**

Los dos perfiles del claristorio vuelven a distinguirse entre los arcos de desagüe. El más alto, de arco apuntado, queda junto al campanario. Hacia los pies aparece otro más bajo y rebajado. Las paredes lisas y los cercos suspendidos de V31 se sustituyen por paños de sillería con derrame, moldura, parteluz y un fondo opaco. La interpretación exterior y el recinto visitable siguen siendo independientes.

![V34, alzado del Mediodía desde el suroeste](v34-conjunto.webp)

## Qué ha cambiado

- **V32** incorpora cinco estribos transversales y seis tramos de pretil en las terrazas y corrige las pendientes de dos cubiertas del entorno. Se mantienen los vértices en planta, la adscripción catastral y los huecos de los dos cuerpos vecinos.
- **V33** dispone nueve luces exteriores en los paños altos y laterales, da continuidad a la sillería y resuelve las juntas con sendas cornisas. Los dos últimos recercados de poniente tienen menor certeza que los cuatro documentados en la sección norte. La altura de las cornisas procede de los retornos de cubierta. Los apoyos se ajustan a los ejes de los seis arcos de desagüe del modelo anterior.
- **V34** corrige la rampa de la terraza sur. Los 189 retornos sitúan el cambio de nivel junto al estribo próximo a la cabecera. La superficie central conserva una caída transversal del 3,30 %. Se adaptan el muro, la cornisa y dos pretiles de las capillas. Los encuentros cortos en sus extremos son aproximaciones.

| Vista | V31 de partida | V34 reabierta |
|---|---|---|
| Evangelio | ![Norte antes](v31-norte.webp) | ![Norte después](v34-norte.webp) |
| Epístola | ![Sur antes](v31-sur.webp) | ![Sur después](v34-sur.webp) |
| Terraza y capillas | ![Terraza antes](v31-mediodia.webp) | ![Terraza después](v34-mediodia.webp) |
| Pies de la nave | ![Poniente antes](v31-occidente.webp) | ![Poniente después](v34-occidente.webp) |
| Entorno · 3458305YJ3935G, cuerpo 3 | ![Cubierta pequeña antes](v31-tarongers.webp) | ![Cubierta pequeña después](v34-tarongers.webp) |
| Entorno · 3558207YJ3935G, cuerpo 4 | ![Sagrari antes](v31-sagrari.webp) | ![Sagrari después](v34-sagrari.webp) |
| Mediodía desde el suroeste | ![Conjunto antes](v31-conjunto.webp) | ![Conjunto después](v34-conjunto.webp) |

Comparación ortográfica con [las mismas siete cámaras e iluminación](../../../../research/blender/visitas/01-camaras.json), 24 muestras, semilla 1316, cinco rebotes, OptiX y conversión a WebP de los PNG de Cycles. La luz favorece la lectura de los perfiles. Las sombras no corresponden a una fecha de visita.

## Qué respalda cada decisión

1. Ruggieri, Gil Piqueras y Rodríguez-Navarro, [EGA26, p. 6, fig. 4](https://upcommons.upc.edu/bitstreams/ad55ea30-8265-4763-830a-54274d813375/download#page=6) y [ficha del capítulo](https://doi.org/10.5821/conference-EGA.26.4.13). La sección longitudinal norte distingue dos remates altos y dos luces más finas en el nivel inferior. La planta de la p. 5, fig. 3, permite situar las dos filas de pilares. La escala de la sección no permite deducir las cotas del intradós.
2. Pablo Perales, [ARSE 57, 2023, p. 130, segunda foto](https://centroarqueologicosaguntino.es/wp-content/uploads/2024/05/arse_57-107-150.pdf#page=24). La oblicua diferencia las luces del norte y la abertura de poniente. El autor separa las tracerías multilobuladas de las estrellas del ábside. Los lóbulos, divisiones y espesores del modelo son esquemáticos.
3. Carme Rosario Torrejón, [El temple de Santa Maria de Sagunt, 2019, segunda foto](https://carmerosariotorrejon.wordpress.com/2019/04/28/el-temple-de-santa-maria-de-sagunt/) y [Recorriendo Europa, toma de abril de 2024, «Contrafuertes y ventanales lado de la Epístola»](https://www.recorriendoeuropa.es/2026/09/iglesia-de-santa-maria-sagunto-valencia.html). Se aprecian el perfil escalonado de los pretiles, la ventana intermedia sobre el acceso meridional, el ventanal apuntado y las luces oscuras del extremo occidental.
4. V. Cabrera Fombuena, [ARSE 22, 1987, pp. 25/639 y 32/646](https://www.centroarqueologicosaguntino.es/uploads/descargas/295_23_La_Iglesia_parroquial_de_Santa_Maria_de_Sagunto_22.pdf#page=3). La noticia de los cuatro ventanales parcialmente cegados permite distinguir el cerco exterior y el espacio realmente abierto al interior.
5. J. Gomis en A. Zaragozá, [Arquitectura gótica valenciana, 2000, p. 74](https://s7c2544f157bee7c3.jimcontent.com/download/version/1585397517/module/11331708594/name/2000._Arquitectura_Gotica_Valenciana.pdf#page=76) y J. C. Navarro Fajardo, [EGA 8, pp. 81–82, fig. 8](https://polipapers.upv.es/index.php/EGA/article/download/10354/10094#page=4). El corte de Gomis y la traza sobre esa misma planta ayudan a interpretar las crujías y el salto de nivel. No fijan un datum compartido entre el tejado, la bóveda gótica y el revestimiento barroco.

Se conservaron el original de la escena 01 y la interpretación interior de la 03. Se evita deducir una cámara entre bóvedas restando dos alturas descriptivas de épocas o superficies diferentes. Se necesitaría una sección transversal nivelada que enlazase umbral, pavimento, arranques, claves y cubiertas en una crujía identificable.

## Control geométrico

La [tesela 733-4396 del CNIG](https://centrodedescargas.cnig.es/CentroDescargas/detalleArchivo?sec=12598736) contiene 5.224.035 puntos de 2023. Se verificó el SHA-256 antes de la selección. Se conservaron retornos únicos de clase 6, sin duplicados, solapados, sintéticos o retenidos. ETRS89 / UTM 30N, EPSG:25830, alturas ortométricas. El [registro de V32](v32-qa.json) contiene la transformación, el origen, las bandas, los índices reservados y los coeficientes.

Para cada posición se lanza un rayo vertical contra el conjunto visible de la escena 02 y se compara la primera intersección con el retorno. Los dos archivos se reabrieron para [compararlos directamente](v31-34-qa.json). El RMS mide el error cuadrático medio en altura expresado por su raíz, en metros. Se conservan las discrepancias en bordes y torres. Los resultados sobre toda la escena emplean una selección de superficies distinta de los ensayos antiguos limitados a paños de cubierta.

| Dominio | Rayos emparejados | RMS V31 → V34 en m | Percentil 95 del error absoluto en m |
|---|---:|---:|---:|
| Huella de la iglesia con margen interior de 0,60 m | 6.391 | 1,545 → 1,346 | 1,017 → 0,679 |
| Huella completa, incluidos los bordes | 6.737 | 1,959 → 1,789 | 1,729 → 0,849 |
| 44 cuerpos del entorno, cada uno con margen de 0,50 m | 7.066 | 1,458 → 1,457 | 3,087 → 3,087 |

No se perdió ninguna intersección. El mayor residuo sigue siendo de 27,689 m en el borde del campanario. El rayo incide en su fábrica a 37,214 m sobre el origen mientras el retorno indica 9,525 m. Ese salto de superficie limita la interpretación de la cifra global. Se conservaron también los 6.834 controles exteriores a los dos cuerpos vecinos corregidos. El conjunto de 7.066 controles es una selección nueva por cuerpo y margen. No se equipara a los 7.025 de ensayos anteriores.

### Controles locales en metros

Se reservaron observaciones antes de cada regresión, con semilla fija. Las bandas se eligieron al reconocer las superficies. Por tanto, las reservas evalúan la altura dentro de esas bandas y no constituyen una validación independiente de sus límites en planta. El JSON recoge además los resultados sin recortar por altura.

| Zona | Puntos | RMS V31 → V34 | Reserva | RMS final en reserva |
|---|---:|---:|---:|---:|
| Estribos N1 / N2 | 23 / 22 | 6,298 → 0,092 / 5,833 → 0,038 | 5 / 5 | 0,162 / 0,033 |
| Estribos S1 / S2 / S3 | 19 / 13 / 18 | 5,476 → 0,045 / 5,883 → 0,016 / 4,927 → 0,030 | 4 / 3 / 4 | 0,058 / 0,019 / 0,031 |
| Cornisa alta norte | 35 | 0,460 → 0,058 | 8 | 0,039 |
| Cornisa alta sur | 39 | 0,565 → 0,104 | 9 | 0,033 |
| Terraza sur | 189 | 0,520 → 0,035 | 42 | 0,048 |
| Pretil sur de poniente | 9 | 0,698 → 0,155 | 3 | 0,045 |
| Pretil sur junto a la portada | 16 | 0,480 → 0,013 | 4 | 0,010 |
| 3458305YJ3935G, cuerpo 3 | 10 | 1,059 → 0,022 | 3 | 0,034 |
| 3558207YJ3935G, cuerpo 4 | 222 | 0,267 → 0,152 | 49 | 0,020 |

La cornisa meridional ilustra el efecto de los bordes. Al incluir la terraza inferior en la misma banda de 54 posiciones, el RMS final llega a 2,033 m. En el pretil oeste, solo seis observaciones se usaron para la mediana de 10,355 m sobre el origen. Las tres restantes son controles. En las cubiertas vecinas, 249 caras modificadas se contrastaron con once mallas de vidrio, carpintería y hierro. La comprobación de intersecciones entre triángulos dio cero contactos.

Los nueve paños recibieron 24.309 rayos horizontales sin fugas. Otros 11.887 contactos con los fondos opacos confirman la profundidad de los cierres al excluir la moldura. La prueba adicional sobre la luz inferior de la capilla dio 5.593 rayos sin cambio de primera intersección a 0,1 mm de tolerancia. La franja sobre el hueco devolvió 5.593 contactos de 5.593. El cierre de las luces es un recurso de representación. No acredita transparencia, color del material, dimensiones de la tracería ni accesibilidad.

## Entrega para el visor

El archivo de trabajo privado es `01-santa-maria-v34.blend`, SHA-256 `13e7bc837e7924910d8cd7871c28fff09ba582ce1e4921272d441c3461fcb66a`. Se conservan la procedencia de las 696 mallas originales y la firma de 684. Cambian doce y se añaden siete. No hay ficheros Blender en esta entrega documental.

| `source_geometry_id` | Objetos sustituidos en la escena 02 |
|---|---|
| 151, 152 | `Caserío · cervantes · plaster.001`, `Caserío · cervantes · stone.001` |
| 167, 168, 169 | `Caserío · sagrario · plaster.001`, `Caserío · sagrario · stone.001`, `Caserío · sagrario · tile.001` |
| 39, 42, 44 | `Santa María · arcadas-cara-exterior · stone.002`, `Santa María · arcadas-cara-exterior · stone.003`, `Santa María · claristorio · trim.001` |
| 5, 32 | `Santa María · muro-sur · stone.001`, `Santa María · cornisas · trim.001` |
| Sin ID previo | `Encuentros de terrazas · volúmenes de estudio`, `Cubierta y terrazas medidas sobre huella de origen` |

Los cinco objetos de caserío llevan `saguntum_owner=santa-maria-context` y `saguntum_group=context`. Los demás llevan `saguntum_owner=santa-maria` y `saguntum_group=exterior`. Añadir una sola vez cada malla nueva de esta relación.

- `V32 · Evangelio · dos estribos sobre las capillas`
- `V32 · Evangelio · pretiles de capillas`
- `V32 · Mediodía · tres estribos sobre las capillas`, con su arranque corregido en V33
- `V32 · Pretiles de las naves laterales`
- `V33 · Cornisas y entregas de arcos de desagüe`
- `V33 · Nueve luces con cierre exterior`
- `V34 · Pretiles de las capillas del Mediodía y entrega`

Se excluyen la referencia, el interior, los estudios ocultos, el tímpano retirado con anterioridad, los accesos, el pavimento y las cámaras de prueba. Las escenas y las geometrías de contexto ajenas a las dos cubiertas conservan el estado de V31. Los índices de caras parciales, materiales, firmas y límites están en [V32](v32-qa.json), [V33](v33-qa.json), [V34](v34-qa.json) y la [comparación de extremos](v31-34-qa.json).

## Reproducción

Los [scripts de Blender](../../../../research/blender/visitas/) trabajan en metros. Se parte del original V31 y de la tesela indicada. El cálculo de puntos requiere NumPy, Shapely 2, pyproj, laspy y un lector LAZ. Los análisis se guardan en la carpeta temporal. Los scripts de edición comprueban la huella de su entrada y rechazan sobrescribir un modelo existente. Para una segunda ejecución se usa otro directorio de salida.

```powershell
$bin = "research/qa-integracion/blender-4.3.2-windows-x64/blender.exe"
$src = "$HOME/Downloads/santa-maria-estudio-v31.blend"
$base = "$HOME/Documents/Saguntum-Blender/Visitas"
$work = "research/qa-integracion/taller"
$s = "research/blender/visitas"
python "$s/medir_santa_maria.py" --destination $work
$prev = $src
foreach ($v in 32,33,34) {
    $out = "$base/01-santa-maria-v$v.blend"
    & $bin -b --factory-startup --disable-autoexec $prev --python-exit-code 1 -P "$s/santa_maria_v$v.py" -- $work $out
    if ($LASTEXITCODE -ne 0) { throw "V$v" }
    $prev = $out
}
& $bin -b --factory-startup --disable-autoexec $src --python-exit-code 1 -P "$s/verificar_santa_maria.py" -- $work $out
& $bin -b --factory-startup --disable-autoexec $src --python-exit-code 1 -P "$s/render_comparacion.py" -- "$s/01-camaras.json" $work v31 24
& $bin -b --factory-startup --disable-autoexec $out --python-exit-code 1 -P "$s/render_comparacion.py" -- "$s/01-camaras.json" $work v34 24
& $bin -b --factory-startup --disable-autoexec --python-exit-code 1 -P "$s/codificar_renders.py" -- "$s/01-camaras.json" $work "$work/webp" v31 v34
```

**Atribuciones.** Obra derivada de LiDAR-PNOA-cob3 2022-2025 CC-BY 4.0 scne.es. Ortofoto contextual © PNOA/IGN, CC BY 4.0. Huellas del caserío de la Dirección General del Catastro incorporadas al atlas. Se mantienen los créditos de la base de Arthur. Los dibujos y las fotografías se consultaron como fuentes. No se distribuyen recortes, calcos ni texturas derivados de esas láminas. EGA26 y EGA 8 enlazan la licencia [CC BY-NC-ND 4.0](https://creativecommons.org/licenses/by-nc-nd/4.0/).
