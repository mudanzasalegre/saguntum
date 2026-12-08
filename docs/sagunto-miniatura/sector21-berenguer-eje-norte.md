# Sector 21 · Plaça dels Berenguer y tanda de cubiertas del norte

Control del modelo `d399d93dec4440de94ada38dbf61e773fcf063b4`, diciembre de 2026. **No modifica calles, edificios ni accesos.**

## Berenguer: descartar una nueva calle, mantener pendiente el borde

- El eje ICV `12035483` está tipificado como **Plaza**. Sus tres vértices UTM 30N, ETRS89, son (733357,46; 4395643,84), (733356,81; 4395633,77) y (733339,06; 4395636,06). De sus 27,99 m, 14,43 m cortan el polígono `w1419209856` en la tesela de red `3_-1`. No es una segunda calzada de Sagrari: el segmento oriental discurre cerca del límite del jardín junto al anexo y el occidental sale al borde junto al Teatre Romà. En el Atlas, el mismo espacio figura bajo la cobertura `1419209856`.
- En la [ortofoto ICV 2025](https://terramapas.icv.gva.es/0202_2025PVAL0015?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&LAYERS=2025PVAL0015_RGB&STYLES=&SRS=EPSG:25830&BBOX=733325,4395612,733385,4395664&WIDTH=600&HEIGHT=520&FORMAT=image/jpeg) y el mismo recorte [PNOA 2024](https://www.ign.es/wms/pnoa-historico?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&LAYERS=PNOA2024&STYLES=&SRS=EPSG:25830&BBOX=733325,4395612,733385,4395664&WIDTH=600&HEIGHT=520&FORMAT=image/png) se distingue el jardín. La sombra no permite medir peldaños del lado oriental ni confirmar el acceso actual al n.º 5.
- Vistas locales desde Sagrari (E733351,30, N4395645,40), desde el encuentro occidental (E733341,45, N4395635,45; parcialmente tapada por la esquina) y aérea. Atlas y Simulador renderizaron sin errores de página; el Simulador sirvió `6_-2` y la red `3_-1` en WebGL2. El lado inmediato de Sagrari ya toca pavimento de Santa María; el extremo oeste toca pavimento del entorno Berenguer. El interior es terreno continuo en Atlas y el Simulador muestra arbolado sobre el jardín. No cubrirlo con una losa continua para hacer coincidir ejes.

Perfil perpendicular al jardín a E733351,25. Alturas en metros, en el punto indicado; las del visor son de su base y no de la capa de pavimento o copa de árbol.

| N | MDT ICV 2015 (celda 1 m) | Atlas · base | Simulador · base |
|---:|---:|---:|---:|
| 4395636,32 | 61,20 | 60,96 | 60,97 |
| 4395639,32 | 60,87 | 60,59 | 60,60 |
| 4395642,32 | 60,01 | 60,00 | 60,06 |
| 4395645,32 | 59,35 | 59,39 | 59,37 |

La [foto catastral de junio de 2014](https://ovc.catastro.meh.es/OVCServWeb/OVCWcfLibres/OVCFotoFachada.svc/RecuperarFotoFachadaGet?ReferenciaCatastral=3558201YJ3935G) muestra peldaños junto a vegetación. La etiqueta GPS cae en la parcela; no localiza la cámara ni el eje de la escalera. La [obra municipal de agosto de 2025](https://aytosagunto.es/es/actualidad/2025-08-04-concluye-la-primera-fase-de-las-obras-en-el-inmueble-anexo-a-la-casa-dels-berenguer/) y el [expediente de junio de 2026, p. 2](https://aytosagunto.es/media/gehdg0d1/extracto-web-jgl260612.pdf#page=2) no prueban una conexión pública nueva. La [plaza de Diana, con acceso controlado](https://skrq.es/es/diana.html) es otro recinto. **Descartado como nueva calle; borde, escalera, acabado y acceso pendientes de una imagen pública reciente, de frente, identificable desde Sagrari.** No añadir una ruta para resolver los 19,41 m de diferencia estadística entre ejes.

## Norte: seis piezas pequeñas contrastadas, ninguna restaurada todavía

Se recortaron conjuntamente ICV 2025 y PNOA 2024/2021, se cruzaron los anillos exactos de Atlas con sus máscaras y se volvieron a muestrear solo celdas históricas de 1 m totalmente interiores. Una altura sin calibrar en Atlas no es una altura medida aunque coincida con el Simulador.

| Celda · pieza | Superficie Atlas | Altura de entrada Atlas / Simulador | Celdas históricas · mediana | Decisión |
|---|---:|---:|---:|---|
| D1 · `3461608YJ3936A_part1` | 9,88 m² | 16 / 16 m | 1 · 2,69 m | Discrepancia fuerte y azotea en sombra. No completar por contigüidad con la parte 2. |
| D2 · `3460807YJ3936A_part2` | 11,81 m² | 9 (plantas) / 9,1 m | 3 · 7,76 m | Franja estrecha entre planos de cubierta; medir antes de recuperar. |
| D2 · `3460908YJ3936A_part2` | 10,43 m² | 15 (plantas) / 15,2 m | 3 · 8,13 m, una celda cero | Mezcla de niveles, no un plano de cubierta continuo acreditado. |
| E1 · `3661313YJ3936B_part2` | 9,29 m² | 12 (plantas) / 12,2 m | 2 · 12,62 m | Mejor candidato a contrastar con elevación reciente; la foto aérea cambia sombra y alineación aparente. Conservar la parte 3 ya verificada. |
| E2 · `3560505YJ3936B_part5` | 7,12 m² | 3 (plantas) / 3 m | 1 · 5,42 m | No confundir la pieza con la cubierta vecina por paralaje o sombra. |
| E2 · `3560722YJ3935H_part4` | 18,24 m² | 10,2 / 12,6 m | 9 · 8,65 m | Alturas contradictorias; distinguir la cubierta baja de sombra/encuentro de medianera. |

Próximo contraste útil: elevación y superficie PNOA de 50 cm, empezando por la pieza E1, o imagen a pie con el borde de la terraza identificable. Los 31 casos siguen abiertos o pendientes de mejor evidencia. Para no detener el resto, pasar al lote centro-este o a la revisión a pie de Hospital y Doctor Palos.
