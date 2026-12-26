# SAGUNTUM · Atlas vivo

## Visita 02 · Plaça Major y Puerta del Almudín

El frente occidental está revisado desde la terraza del número 12 hasta la puerta del 17. El [paso bajo los arcos](v02-arcos.webp) y la [portada](v02-almudin.webp) muestran el recorrido a pie. El mirador del 13 sobresale del muro, el último piso del 15 se retranquea y el 16 ya tiene la puerta junto al Almudín.

**Editable privado** `02-plaza-mayor-v01.blend`, Blender 4.3.2 y Cycles. Parte de `02-plaza-mayor-compartida.blend`. El archivo se guarda aparte. La [ficha de edición](pm02-qa.json) registra la procedencia de cada pieza, los ajustes, los nombres y los controles. La [comprobación al reabrir](pm02-reopen.json) coteja ambos archivos y repite las 65 series de rayos.

### Alcance y fuentes

- El [PEP municipal, tomo I, páginas 133 a 138](https://aytosagunto.es/media/y1zhyqmy/04-95pl_tomoi_opt.pdf#page=133) aporta la planta y fotografía de cada frente. En la página 135 identifica el arco apuntado junto al número 16. En la 136 el fondo de la finca queda diferenciado y en la 137 se percibe una sola luz de soportal bajo dos ejes de fachada. El plano antiguo del 13 indica 6,60 m frente a los 5,90 m del trazado nativo. Se mantiene la alineación del segundo. En el 14 las dos lecturas son 5,42 y 5,43 m. Las alturas normativas de cornisa de las fichas se distinguen de las medidas.
- En la [vista municipal del 29 de septiembre de 2026](https://aytosagunto.es/es/actualidad/2026-09-29-la-policia-local-de-sagunto-reconoce-la-labor-de-mas-de-50-miembros-del-cuerpo-y-dos-jubilados/) se aprecia la posición de las balconeras, el vuelo del mirador, las persianas y los cuerpos de los balcones del 14. Se contrastó la [fotografía 7600](https://aytosagunto.es/media/1xbnynod/img_7600_retoc_c.jpg) con la [vista general de Joanbanjo de abril de 2018](https://commons.wikimedia.org/wiki/File:Pla%C3%A7a_Major_%28Sagunt%29.jpg).
- [Rutas Jaume I, galería de la Plaça Major](https://www.rutasjaumei.com/es/que-ver-en-sagunto/220/plaza-mayor-de-sagunto.php). Las vistas [01](https://www.rutasjaumei.com/images/C53/PAT/P220/01SAGUNTO-PLAZA-MAYOR.jpg) y [03](https://www.rutasjaumei.com/images/C53/PAT/P220/03SAGUNTO-PLAZA-MAYOR.jpg) documentan la alternancia de arcos, cierres y faroles, la ventana enrejada del 16 y el paño rojo de fondo. En [09](https://www.rutasjaumei.com/images/C53/PAT/P220/09SAGUNTO-PLAZA-MAYOR.jpg), [11](https://www.rutasjaumei.com/images/C53/PAT/P220/11SAGUNTO-PLAZA-MAYOR.jpg) y [13](https://www.rutasjaumei.com/images/C53/PAT/P220/13SAGUNTO-PLAZA-MAYOR.jpg) se distinguen el lateral del mirador, la última terraza del 15, el dintel de madera y el paso al ámbito de techo liso del Almudín.
- La [portada de 2018](https://commons.wikimedia.org/wiki/File:Portalada_de_l%27Almodi_de_Sagunt%2C_pla%C3%A7a_Major.jpg) de Joanbanjo, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), documenta la forma curva del escudo, la posición de los cuatro relieves, el entablado, el zócalo de la pared transversal y el enrejado. Las fotografías sirven de referencias visuales. Los materiales se elaboraron en Blender sin reproducir sus píxeles.
- Generalitat Valenciana, Institut Cartogràfic Valencià, [ortofoto verdadera de 2025, 15 cm, CC BY](https://datos.gob.es/es/catalogo/a10002983-ortofoto-de-2025-de-la-provincia-de-valencia-en-rgbi-y-de-15-cm-de-resolucion). Los [frentes 12 a 14](https://terramapas.icv.gva.es/0202_2025PVAL0015?service=WMS&version=1.3.0&request=GetMap&crs=EPSG:25830&layers=2025PVAL0015_RGB&styles=&format=image/png&width=800&height=720&bbox=733352,4395711,733392,4395747) y [15 a 17](https://terramapas.icv.gva.es/0202_2025PVAL0015?service=WMS&version=1.3.0&request=GetMap&crs=EPSG:25830&layers=2025PVAL0015_RGB&styles=&format=image/png&width=800&height=720&bbox=733361,4395721,733401,4395757) muestran las terrazas, el cambio de vertiente y las discontinuidades. La escala de consulta del WMS no aumenta la resolución de origen.
- Obra derivada de LiDAR-PNOA-cob3 2022-2025 CC-BY 4.0 scne.es. [CNIG, 733-4396 de 2023](https://centrodedescargas.cnig.es/CentroDescargas/detalleArchivo?sec=12598736). El SHA-256 de la tesela coincide con el [catálogo](../../../../research/blender/lidar-cnig.json). Las plantas proceden de la base de la visita, con datos de la Dirección General del Catastro y de [© colaboradores de OpenStreetMap](https://www.openstreetmap.org/copyright), ODbL.

### Lectura de la arquitectura

| Frente | Decisión de modelado | Límite |
|---|---|---|
| 12 | Dos balconeras en un eje y terraza delante de dos cuerpos altos. Se conserva el entrante del patio. | Ancho de carpinterías y molduras aproximados. |
| 13 | Cuerpo cerrado en vuelo, huecos frontales y laterales, recuadros con rombos, franja de ventilación y tejaroz. Dovelas y jambas del arco de fondo. | Las medidas de las divisiones, los herrajes y las persianas proceden de proporciones visuales. El cuerpo elevado en la medianera se registra aparte sin atribuirle uso. |
| 14 | Cuatro balcones independientes, portón de tablas horizontales, dos cambios de altura tras la primera vertiente y cota baja al fondo. | La superficie baja aparece en los retornos y en la planta histórica. Su uso actual queda abierto. |
| 15 | Doble frente cerrado con vidrio y hierro, balcón corrido, retranqueo superior, terraza y tres cuerpos altos. | Material, paso y sección de los elementos claros de la terraza son interpretativos. |
| 16 | Puerta de madera con paneles, reja a la izquierda, zócalo oscuro y dintel bajo la primera balconera. Diez vigas originales conservadas. | Se respeta la posición del soportal. El dibujo del hierro es esquemático. |
| 17 | Escudo unido al arco, cuatro palos biselados, juntas de las hojas recortadas por el intradós, piedra con variación de tono, techo liso y cierre transversal. | El interior accesible es la galería. Las habitaciones, el antiguo almacén y las instalaciones desaparecidas quedan fuera. El acabado de la piedra y el desgaste de la madera son aproximaciones. |

### Medición y límites

Cotas ortométricas en metros y coordenadas ETRS89 / UTM 30N. El eje X mira al este, el Y al norte y Z apunta hacia arriba. Origen local en 733394,3301 m E, 4395718,5347 m N y 51,8733 m de altura. Se seleccionan puntos de clase 6 con retorno único, sin solapes, retenidos ni sintéticos. Se compara la primera intersección vertical de las dos escenas completas en el mismo XY. Las cifras siguientes tienen 0,50 m de margen interior y contienen todos los retornos seleccionados en el perímetro.

| Número | Pares | Raíz del error cuadrático medio inicial, m | Final, m | Percentil 95 absoluto inicial, m | Final, m |
|---|---:|---:|---:|---:|---:|
| 12 | 449 | 1,321 | 0,275 | 1,932 | 0,770 |
| 13 | 223 | 0,394 | 0,270 | 0,716 | 0,648 |
| 14 | 419 | 1,795 | 1,139 | 5,608 | 0,888 |
| 15 | 561 | 1,932 | 0,249 | 3,984 | 0,105 |
| 16 | 138 | 1,505 | 0,220 | 1,839 | 0,148 |
| 17 | 81 | 1,805 | 1,639 | 3,575 | 2,240 |
| **Frente completo** | **1871** | **1,608** | **0,675** | **3,429** | **0,577** |

Sin margen quedan 2334 pares, con error de 1,704 a 0,926 m. La comprobación de los 24 planos de trabajo separa por semilla 287 muestras antes del ajuste robusto. La mayor raíz del error cuadrático medio sobre esas reservas es 0,050 m. Las zonas se delimitaron después de inspeccionar la nube. El ensayo controla cada plano seleccionado y la superficie que lo representa. Por separado se conservan también las cajas sin filtro de altura, las plantas completas y los puntos próximos a las medianeras.

**El peor residuo individual empeora de 8,31 a 13,22 m.** Cae en la cota baja trasera del 14, donde se registra una devolución de 17,00 m locales sobre una superficie de 3,79 m. En el fondo del 17 hay dos retornos próximos a 2,2 m bajo un plano de 11,84 m. El archivo de reapertura identifica los puntos y las superficies. No se ha prolongado una medianera ni abierto un patio por una observación aislada. El ajuste global incluye ambos conflictos y no equivale a certificar la precisión de cada paño.

El ensayo de paso compara 7297 rayos a través de los soportales y los cinco arcos. Ningún rayo libre pierde el paso. Hay 555 intersecciones previas con suelo o intradós. Otros 2205 rayos verifican que las carpinterías de acceso y la puerta del Almudín están cerradas. Las 2760 observaciones de los demás frentes y las 10 457 del contexto mantienen la misma intersección.

### Integración y escena

En el JSON de edición, `actions` conserva el índice nativo de las 69 mallas sustituidas. `targets` relaciona las 26 mallas nuevas con la pieza que las sitúa. Se mantienen los campos `source_native_index`, `source_geometry_id` y `source_mesh`. Cada añadido lleva `study_target_native_index`, `native_phase`, `saguntum_owner` y `saguntum_group`. Todos corresponden al exterior de `plaza-mayor`, fase 3. La propiedad `study_domain` distingue el paso cubierto de las fachadas. Cada pieza conserva su material nativo si lo tenía. En los añadidos se leen el índice por cara y el Principled BSDF. Las coordenadas UV y los colores de vértice se conservan.

Se mantienen 479 mallas con idéntica firma y las 37 imágenes empaquetadas de la base. Los 85 816 triángulos de las mallas sustituidas pasan a 74 038. Los añadidos suman 12 478, para una diferencia neta de 700 triángulos. La galería se trabaja dentro de los límites existentes. Se conservan las rasantes, los lotes de pavimento y el resto de soportales, las alturas compartidas con Santa María y la desactivación del tímpano 250. Las piezas de terreno sirven de referencia.

La escena usa Cycles, gestión AgX, sol de estudio y cielo ambiente originales. Los faroles son cuerpos de vidrio y metal sin emisión activa. Las parejas de imágenes tienen la misma cámara, posición del sol, exposición y 24 muestras. Para ver bajo los arcos se usa en los encuadres indicados una fuente de área temporal de comparación, retirada tras cada captura. Los parámetros completos están en [las cámaras](../../../../research/blender/visitas/02-camaras.json).

### Comparación visual

| Encuadre | Base compartida | Revisión |
|---|---|---|
| Cierre en el 15 | [Antes](base02-15.webp) | [Después](v02-15.webp) |
| Carpintería del 16 | [Antes](base02-16.webp) | [Después](v02-16.webp) |
| Frente occidental | [Antes](base02-oeste.webp) | [Después](v02-oeste.webp) |
| Mirador del 13 | [Antes](base02-mirador.webp) | [Después](v02-mirador.webp) |
| Tejaroz | [Antes](base02-alero.webp) | [Después](v02-alero.webp) |
| Arco del 13 | [Antes](base02-galeria.webp) | [Después](v02-galeria.webp) |
| Bajo los soportales | [Antes](base02-paso.webp) | [Después](v02-paso.webp) |
| Arcos apuntados | [Antes](base02-arcos.webp) | [Después](v02-arcos.webp) |
| Portada del Almudín | [Antes](base02-almudin.webp) | [Después](v02-almudin.webp) |
| Intradós y madera | [Antes](base02-portada.webp) | [Después](v02-portada.webp) |
| Fondo transversal | [Antes](base02-fin.webp) | [Después](v02-fin.webp) |
| Escudo | [Antes](base02-escudo.webp) | [Después](v02-escudo.webp) |
| Cubiertas 12 a 14 | [Antes](base02-cubiertas.webp) | [Después](v02-cubiertas.webp) |
| Cuerpos posteriores | [Antes](base02-fondos.webp) | [Después](v02-fondos.webp) |
| Frentes 15 a 17 | [Antes](base02-norte.webp) | [Después](v02-norte.webp) |
| Terrazas del 15 y del 17 | [Antes](base02-terraza.webp) | [Después](v02-terraza.webp) |

### Segunda lectura del fondo del 14

La [comprobación con todos los ecos](pm02-echoes14.json) matiza la lectura inicial. En la ventana de 0,05 a 4,55 m del eje transversal y 21,32 a 23,33 m de fondo hay **67 devoluciones de una sola pasada, la 521**. De las 63 de clase 6, 41 quedan por debajo de 4,50 m y 7 superan los 16 m. Las cuatro de clase 2 también quedan bajo los 4,50 m.

El punto con mayor error, E 733365,45, N 4395737,21 y cota ortométrica 68,877 m, es el único de los siete altos con eco único. Está a 33 cm en planta de otro único que marca 3,014 m locales. Seis pulsos altos producen además ecos a menor altura. Cuatro atraviesan la franja de 15,56 a 15,84 m y alcanzan puntos entre 2,56 y 3,55 m. Los extremos de cada pulso se desplazan en planta y algunos salen del recorte. El registro conserva las coordenadas de cada eco, sin equipararlos a una sola vertical.

Hay evidencia de un obstáculo alto en el borde, pero faltan su sección, anchura y continuidad. La [ortofoto verdadera del ICV de 2025](https://terramapas.icv.gva.es/0202_2025PVAL0015?service=WMS&version=1.3.0&request=GetMap&crs=EPSG:25830&layers=2025PVAL0015_RGB&styles=&format=image/png&width=591&height=545&bbox=733359,4395731,733372,4395743) permite seguir el quiebro del fondo. La [planta histórica, página 136](https://aytosagunto.es/media/y1zhyqmy/04-95pl_tomoi_opt.pdf#page=136) distingue ese ámbito. Ninguna permite identificar el obstáculo alto con una cubierta continua. Se conserva la geometría y queda registrado el residual de 13,216 m. Para repetir la lectura se ejecuta `python research/blender/visitas/contrastar_patio_14.py` con la tesela original.

## Reproducción

Los editables y las nubes permanecen fuera del repositorio. Con el ejecutable de Blender 4.3.2 en el PATH, las teselas del catálogo en Descargas y ambas carpetas privadas bajo `Documents/Saguntum-Blender`, desde la raíz del proyecto se puede ejecutar lo siguiente. El guion de edición comprueba la huella SHA-256 de la base y exige un destino nuevo.

```powershell
$src = "$HOME/Documents/Saguntum-Blender/Bases/02-plaza-mayor-compartida.blend"
$out = "$HOME/Documents/Saguntum-Blender/Visitas/02-plaza-mayor-v01-copia.blend"
$py = 'research/blender/visitas'
$tmp = 'research/qa-integracion/taller'
python "$py/medir_plaza_mayor.py"
blender -b --factory-startup --disable-autoexec $src --python-exit-code 1 -P "$py/plaza_mayor.py" -- $tmp $out
blender -b --factory-startup --disable-autoexec $src --python-exit-code 1 -P "$py/verificar_visita.py" -- $tmp $out pm02
blender -b --factory-startup --disable-autoexec $src --python-exit-code 1 -P "$py/render_comparacion.py" -- "$py/02-camaras.json" $tmp base02 24
blender -b --factory-startup --disable-autoexec $out --python-exit-code 1 -P "$py/render_comparacion.py" -- "$py/02-camaras.json" $tmp v02 24
blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P "$py/codificar_renders.py" -- "$py/02-camaras.json" $tmp "$tmp/02-plaza-mayor" base02 v02
```

El cálculo usa Python con NumPy, Shapely, pyproj, laspy y un lector LAZ. La huella del archivo sirve para comprobar el ejemplar entregado. En una nueva ejecución se contrastan también la geometría, los identificadores, las cifras de los rayos y las imágenes a cámara fija. Blender puede cambiar marcas internas al guardar.
