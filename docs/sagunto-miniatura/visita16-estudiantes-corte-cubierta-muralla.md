# Estudiantes: el muro norte y la cubierta no son la misma cota

El [edificio del Centro de Visitantes](visita16-estudiantes-cubierta-2026.md) se distingue de la muralla en la [ortofoto ICV de 2025](https://terramapas.icv.gva.es/0202_2025PVAL0015?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetCapabilities). En los cortes del [MDS PNOA de 0,5 m de 2023](visita16-almenara-baluarte-registro.md) junto al tramo 270, la banda alta empieza unos dos metros hacia el interior del eje. Su mediana es 124,82 m en 18 perfiles. Compararla con la corona de la muralla del Atlas (mediana 120,88 m, con adarve y almenas) daba una diferencia aparente, pero la banda coincide con la cubierta, no con el borde exterior. La coronación real del muro en sombra no queda aislada con esta lectura.

En el tramo 265, de unos 35 m, se ven variaciones hacia el pie exterior arbolado y hacia el tejado interior. El máximo de la franja mezcla superficies distintas y no justifica levantar todo el lienzo. Los dos visores mantienen una cubierta modelada aparte (126,67 m); no se ha trasladado a esta la cota del vuelo de 2023, anterior a la reapertura de 2026. Conviene contrastar la relación entre cubierta, peto exterior y torre en fotografías posteriores.

[Dos perfiles propios](visita16-estudiantes-corte-cubierta-muralla.webp). No hay cambio en muralla, edificio, terreno, recorridos ni Site. El diagnóstico evita convertir el techo en un paño de fábrica, pero no cierra la revisión del borde.

## Tramo 268: qué mide la banda cercana a 124,6 m

En los 15,1 m inmediatamente al oeste del saliente, la coronación dibujada y el faldón rojo no coinciden en planta. Las ortofotos [PNOA 2024](https://www.ign.es/wms/pnoa-historico?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&LAYERS=PNOA2024&STYLES=&SRS=EPSG:25830&BBOX=733369,4395363,733427,4395421&WIDTH=580&HEIGHT=580&FORMAT=image%2Fjpeg) e [ICV 2025](https://terramapas.icv.gva.es/0202_2025PVAL0015?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&LAYERS=2025PVAL0015_RGB&STYLES=&SRS=EPSG:25830&BBOX=733369,4395363,733427,4395421&WIDTH=580&HEIGHT=580&FORMAT=image%2Fjpeg) sitúan la banda de 2,5 m hacia dentro en el faldón, no en la cara exterior. Los [retornos clasificados del ICV de 2015](https://datos.gob.es/es/catalogo/a10002983-lidar-2015-de-05-puntos-por-metro-cuadrado-de-la-provincia-de-valencia) permiten comprobar esa distinción: a 2,5, 3,5 y 4,5 m sólo se registran en esta muestra pulsos de clase edificio. En cambio, al borde hay suelo y vegetación. La clasificación por sí sola no identifica una piedra ni un remate.

| Posición respecto al eje | LiDAR 2015, mediana de la clase indicada | Atlas / Simulador, pieza que interceptan los rayos |
| --- | --- | --- |
| 0 m | Suelo: 116,83 m (4 pulsos) | Muro: 122,94 / 122,93 m |
| +0,5 m | Vegetación alta: 123,03 m (8 pulsos) | Muro: 122,94 / 122,93 m |
| +2,5 m | Edificio: 124,60 m (5 pulsos) | Cubierta: 126,65 / 126,67 m |
| +3,5 m | Edificio: 124,68 m (5 pulsos) | Cubierta: 126,65 / 126,67 m |
| +4,5 m | Edificio: 124,55 m (6 pulsos) | Cubierta: 126,65 / 126,67 m |

El barrido anterior registró **124,66 m** a +2,5 m en la superficie de 2023. La coincidencia con el vuelo de 2015 y con la planta permite atribuir esa señal al faldón. **No se sube el muro 1,7 m por comparar piezas distintas.** La cubierta modelada queda unos **2 m por encima de esa banda medida antes de la reparación**. Es una discrepancia de la cubierta que merece comprobación propia; ni el vuelo de 2023 ni [la panorámica publicada en octubre de 2026](visita16-estudiantes-cubierta-2026.md) aportan una cota después de la obra. No se modifica la altura del edificio con estos datos.

Método: cinco cortes por tramo, del 265 al 270, cada 0,5 m de −3 a +6 m (570 rayos por visor). En cada fila se agrupan los pulsos originales a 0,6 m de las cinco posiciones, sin repetir la misma clave de origen y tiempo GPS dentro de la fila. Un pulso puede pertenecer a dos bandas vecinas. Coordenadas del centro de 268: E 733395,212 / N 4395387,888, EPSG:25830. La comparación no cambia fábrica, cubierta, accesos, navegación ni Site.

## Perfil de la cubierta a lo largo del edificio y ensayo descartado

[Plano y cotas de los retornos](./visita16-estudiantes-cubierta-perfil-lidar2015.webp) · [CSV de los 432 retornos de clase edificio](./visita16-estudiantes-cubierta-retornos-2015.csv). Recorte de la nube ICV de 2015, hoja 732–4396, sistema ETRS89 / UTM 30N. Sólo se incluyen puntos dentro de la huella del edificio y a más de 0,60 m del contorno, no las copas ni un agregado de todo el perfil de muralla. El lado positivo en la columna transversal apunta hacia el edificio. Fondo de planta: PNOA 2024. Obra derivada de PNOA 2024 e ICV, PNOA-LiDAR 2015, CC BY 4.0 scne.es.

La mediana de la cubierta anterior es **124,52 m** (percentiles 10–90: **124,21–124,80 m**). La banda de 2023 del tramo 268 cae dentro de ese rango (**124,66 m**). La variación por sectores no se ajusta bien a un único faldón inclinado. La rama actual da **126,64 m** con el terreno triangulado local y **126,66 m** con el constructor analítico reducido. Esto confirma la magnitud de la diferencia respecto a las dos campañas anteriores a las obras de 2026; no fija la cota construida hoy.

**Se probó bajar 1,80 m el volumen, sin subir el lienzo.** La diferencia cuadrática media respecto a las muestras de 2015 mejora de **2,18 a 0,48 m** en el constructor con terreno triangulado. Pero la prueba también suprime tres cuartas partes de los vértices de vidrio de la variante completa porque el generador deja de crear varios huecos; el vidrio que queda y el dintel de varios paños bajan a la vez. Mejorar un número de la cubierta no valida ese cambio de fachada. El ensayo se queda fuera del modelo compartido.

**Pista para separar cubierta y alzados.** El [expediente público IPCE PI-1246 / PI-1247](https://catalogos.cultura.gob.es/opac/permalink/1@oai_albadoc_com_albala7_21131) identifica el proyecto de nuevo acceso y Centro (2006–2007) y contiene dos PDF, **HD00118T0001** y **HD00118T0002**. Son anteriores a la rehabilitación y a la renovación de 2026, no un levantamiento de esa última obra. Queda por contrastar la relación entre el remate de las fachadas, las ventanas y los faldones, conservando el acceso. No se toca la muralla, el techo, el recorrido ni el Site.
