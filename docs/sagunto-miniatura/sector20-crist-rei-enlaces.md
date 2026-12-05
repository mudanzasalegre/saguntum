# Sector 20 · Tres enlaces en Crist Rei y Pedres Blaves

No son nuevas rutas transitables del Simulador. Se dibujan las superficies que tienen apoyo en el callejero y en la ortofoto, sin inventar peldaños, muros, puertas, barandillas ni la anchura real.

![ICV 2025, vista original y superposición de los tres ejes completos](sector20-crist-rei-enlaces-icv.jpg)

| Eje ICV | Qué entra en Atlas y Simulador | Qué sigue por verificar |
| --- | --- | --- |
| `12040724`, cian | **34,14 m** de continuidad visual entre el final del tramo inferior ya modelado y el encuentro con Crist Rei, E 732724 / N 4395738,02. Franja gráfica de 1,81 m. | Las dos [fotos SEMCV de 2023](https://semcv.org/images/stories/valencia/olimpiada2023/Provincial/A_camp_provincial_2023.pdf#page=2) apoyan el tramo de abajo; no acreditan el rellano alto, los peldaños o los muros de arriba. |
| `12037849`, ámbar | **22,12 m** libres en planta desde el giro hasta Crist Rei. Franja gráfica de 1,30 m. | No se dibujan los primeros 8,08 m: el extremo corta la parte `2859314YJ3925H_part2-0` en los dos visores. El eje solo no dice si allí hay un paso, una puerta o un trazado desfasado. |
| `12039704`, rosa | **16,29 m** entre las dos calles, al suroeste del anterior. Franja gráfica de 1,65 m. | El relieve sube cerca de siete metros según el ICV 2015 de 1 m; esto no acredita una rampa ni el diseño real de las escaleras. |

Los 72,55 m nuevos se adaptan al terreno de cada visor, con extremos estrechados salvo en el arranque en Pedres Blaves. No se toca la red de itinerarios, las colisiones ni el terreno. Se probó la huella exacta de las tres mallas contra las plantas de los edificios de ambos ambientes: no intersectan las piezas servidas. Las anchuras de dibujo son límites comprobados en planta, no mediciones de obra.

**Fuentes:** [ICV, Callejero Digital Normalizado](https://datos.gob.es/es/catalogo/a10002983-callejero-digital-normalizado-de-la-comunitat-valenciana), ejes en EPSG:25830; [ICV, ortofoto verdadera 2025, RGB de 15 cm, CC BY](https://datos.gob.es/es/catalogo/a10002983-ortofoto-de-2025-de-la-provincia-de-valencia-en-rgbi-y-de-15-cm-de-resolucion), corte E 732656–732754 y N 4395710–4395806; [lectura de cotas y fuentes de relieve](sector20-crist-rei.md). La ortofoto muestra trazados y huecos, no prueba acceso público ni acabados de calle.

**Pruebas de geometría:** `node --test research/check-{crist-rei-links,pedres-blaves-stair,crist-rei-street-contact,sector20-continuidad}.mjs`, 8 pruebas. El sector 20 sigue en revisión: faltan la comprobación fotográfica de los remates altos, la pasada de los frentes residenciales y la continuidad entre sectores.

**Control reproducible de plantas:** `python research/geospatial/audit_crist_rei_links.py` (GDAL y Node). Como pista documental, el Ayuntamiento menciona [las mejoras urbanas de Pedres Blaves en 2009](https://aytosagunto.es/media/vj2oc2ip/pl090924.pdf#page=10) y [da la obra por concluida en octubre de 2010](https://aytosagunto.es/media/j5wdusrw/pl101027.pdf#page=10). Las actas consultadas no aportan el plano de detalle ni delimitan qué se ejecutó en este enlace.

![Pedres Blaves desde Crist Rei y vistas aéreas del oeste, en ambos visores](sector20-crist-rei-enlaces-render.jpg)

**Comprobación de pantalla:** dos cámaras por visor con Chromium/WebGL, sin errores de página. Desde Crist Rei se distingue la franja que enlaza con la parte baja. La toma aérea del oeste da contexto; no sustituye un recorrido peatonal ni una foto de calle. En el Simulador se comprobaron las tres mallas cargadas, con las piezas de edificios del sector visibles en los dos encuadres.
