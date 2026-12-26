# El Calvari y la ermita de la Soledad · V8

El cambio más visible desde la plaza es la portada, con tres hornacinas excavadas, volutas, remates y una campana hueca con asa, badajo y yugo. En la parte posterior cambian la silueta y el apoyo de la teja sobre el ábside. Desde el suelo de la nave, las cuatro capillas, la cornisa, el arco de entrada al presbiterio y el altar comparten por primera vez las coordenadas del exterior. Se conserva la puerta cerrada. La vista del interior es una interpretación de marzo de 2022.

| Documento | Uso |
|---|---|
| [Mediciones y mapa de cambios](ca04-qa.json) | Coordenadas, ajustes, materiales, cambios por objeto, cámara de peatón y referencias. |
| [Control del fichero reabierto](ca04-reopen.json) | Procedencia, huellas, iluminación, nuevas pruebas de los rayos y errores máximos. |
| [Cámaras de la comparación](../../../../research/blender/visitas/04-camaras.json) | Mismos encuadres, tamaño, luz y exposición en cada pareja. |
| [Estudio de Arthur en V7](../../calvari-blender-v7-resultados.md) | Procedencia de la escena, plantas y ensayos previos. |

## Encaje y control del tejado

La [tesela 733-4396 del CNIG](https://centrodedescargas.cnig.es/CentroDescargas/detalleArchivo?sec=12598736) contiene 5.224.035 puntos del vuelo de 2023. **Obra derivada de LiDAR-PNOA-cob3 2022-2025 CC-BY 4.0 scne.es**. Archivo `PNOA_2023_VAL_733-4396_H30_NPC02.laz`, SHA-256 `a2f6da231061c87cf75d72733bc09d25af17e660873ccdc05ad794a8e480e1cc`. El origen de la escena está en 733236,066406 E, 4395556,874329 N y 86,321716 m de cota ortométrica. Los ejes de Blender apuntan al este, norte y arriba. La planta usa EPSG:25830.

Recuperé en la nube los 218 centros de los marcadores de Arthur. El emparejamiento XYZ conserva la posición de cada uno con menos de 0,001 mm de diferencia numérica. El ensayo de V7 cubría 184 de las 258 observaciones altas de la nave y la cabecera. Hay 35 retornos altos fuera de la planta del tejado incluso tras ampliarla 12 cm. La [ortofoto ICV de 2025](https://terramapas.icv.gva.es/0202_2025PVAL0015?service=WMS&version=1.3.0&request=GetMap&crs=EPSG:25830&layers=2025PVAL0015_RGB&styles=&format=image/png&width=680&height=680&bbox=733224,4395545,733241,4395562) (Institut Cartogràfic Valencià, PVAL 15 cm, CC BY) permite ver que el extremo curvo continúa detrás del hastial. Se contrastó con la [fotografía de Joanbanjo de 2018, vista desde arriba](https://commons.wikimedia.org/wiki/File:Espadanya_i_teulada_de_l%27ermita_de_la_Soledat,_Sagunt.jpg). La salida de WMS a 2,5 cm por píxel amplía el detalle que ya existe en la ortofoto.

El eje local Y se dirige hacia la cabecera. Ajusté con pérdida robusta dos pendientes transversales distintas del 39,2 % y 42,2 %, una subida del 1,11 % hacia el fondo y un casquete de pendiente longitudinal del 38,1 %. El centro de giro queda a 7,367 m del plano de referencia de la puerta, a 0,075 m del eje y 8,962 m sobre la cota exterior. El plano de asiento baja 31 mm para recibir las cobijas. La solución suma 1.651 piezas en la cubierta, con 54 hileras en abanico y dos limatesas. Las alas de la fachada y la cabecera quedan desiguales. La occidental alcanza 10,77 m y la oriental 7,73 m en el eje Y. El contorno de alero, el espesor de los faldones y la separación entre cobijas son decisiones de modelado.

Se emplearon ecos únicos de clase 6 con los indicadores de punto sintético, solape y exclusión desactivados. En las tres regresiones se reservó al azar aproximadamente el 22 % antes del ajuste, con semillas 4118, 4119 y 4120. El grupo reservado contiene 56 puntos de nave y ábside, 15 del ala oeste y 8 del ala este. Los ensayos comparan el primer impacto vertical con cada cota LiDAR en la escena completa, incluidas las tejas. Las muestras se solapan y se leen por separado. Es un control del ajuste sobre el mismo vuelo. La precisión absoluta y las partes que no ve el sensor requieren otras comprobaciones.

| Selección | Puntos | RMS V7 en m | RMS V8 en m | P95 absoluto V8 en m | Máximo absoluto V8 en m |
|---|---:|---:|---:|---:|---:|
| Reserva de las tres regresiones | 79 | 2,571 | 0,033 | 0,065 | 0,105 |
| Muestra alta anterior | 184 | 0,064 | 0,036 | 0,075 | 0,151 |
| Todos los marcadores anteriores | 218 | 0,105 | 0,034 | 0,069 | 0,151 |
| Altos fuera de la selección anterior | 74 | 4,419 | 0,040 | 0,075 | 0,105 |
| Fuera del perímetro antiguo ampliado | 35 | 6,073 | 0,038 | 0,071 | 0,105 |
| Nave y ábside | 258 | 2,367 | 0,037 | 0,076 | 0,151 |
| Cabecera | 85 | 3,963 | 0,037 | 0,073 | 0,105 |
| Ala occidental | 66 | 3,384 | 0,028 | 0,050 | 0,074 |
| Prolongación occidental posterior | 21 | 3,187 | 0,024 | 0,042 | 0,051 |
| Ala oriental | 35 | 0,054 | 0,024 | 0,046 | 0,047 |
| Parte alta del frente | 17 | 0,281 | 0,068 | 0,140 | 0,170 |
| Frente y cubiertas | 391 | 2,424 | 0,039 | 0,077 | 0,170 |
| Ventana espacial completa | 401 | 2,397 | 0,146 | 0,086 | 2,027 |
| Testigos exteriores a la ventana | 10.635 | 3,434 | 3,434 | 7,752 | 12,614 |

Los pulsos con varios retornos ayudan a identificar seis contrafuertes cortos, tres en cada flanco. Frente a los cuatro de V7 añadí los dos del presbiterio. Hay 3, 8 y 8 observaciones en el oeste y 5, 10 y 8 en el este. La altura de los tejaroces se estimó por separado. Los retornos sucesivos de un pulso no se cuentan como primeras superficies.

### Errores que permanecen

- El error más alto de la reserva es de −0,105 m en el soporte trasero de teja, en 733228,96 E y 4395549,32 N. El del hastial alcanza +0,170 m en 733237,45 E y 4395555,68 N. La serie de la ventana espacial incluye un impacto del relieve a +2,027 m en 733229,07 E y 4395547,41 N.
- Entre los primeros retornos de pulsos con varios ecos, los 28 puntos del borde alto pasan de 4,825 a 2,965 m RMS. En 733234,95 E y 4395548,61 N el rayo aún cae sobre el terreno, 6,956 m por debajo. En el contrafuerte occidental delantero el RMS de tres primeros retornos se mantiene en 3,757 m y el peor cae 6,505 m por debajo. La posición del borde y el ancho del pulso son especialmente sensibles en estas transiciones. Se conserva la discrepancia sin ensanchar el edificio para capturar todo el pulso.
- Los 10.635 testigos externos dan el mismo resultado. El máximo de 12,614 m recae sobre relieve en 733287,23 E y 4395609,44 N, fuera de la ermita. El fichero de reapertura ofrece los residuos mayores de cada serie en coordenadas locales.

## Cómo se ha colocado el interior

El [estudio de M. Lorena Ramos Albert, UPV, p. 22, apartado 3.12](https://riunet.upv.es/server/api/core/bitstreams/131496f8-7ff0-47c8-a8a4-62196dac42fb/content#page=22) describe las dos capillas en cada costado, los contrafuertes cortos cubiertos de teja, las ventanas rectangulares altas y la cabecera semicircular. La [descripción de la ermita en VilaWeb](https://blocs.mesvilaweb.cat/valldalbaidi/mare-de-deu-de-la-soledat-de-sagunt/) permite enlazar las capillas, la cornisa y el cañón de la nave. Para los acabados usé la [ruta de los Siete Dolores en Sagunto de GeoSanctus](https://geosanctus.wordpress.com/2026/06/22/ruta-de-los-siete-dolores-de-la-virgen-maria-en-sagunto/), en concreto el [altar el 27 de marzo de 2022](https://geosanctus.wordpress.com/wp-content/uploads/2026/06/20220327_171101.jpg?w=1024) y la [vista lateral de ese día](https://geosanctus.wordpress.com/wp-content/uploads/2026/06/20220327_171234.jpg?w=678). La fecha de la visita fotográfica es distinta de la de publicación.

La escala de la escena independiente de Arthur se mantiene a 1. Se toma el centro de la cara interior de la puerta, el eje de la cumbrera y el nivel de entrada. En este marco, la traslación de la escena de 2022 es de 0,540 m hacia el presbiterio y 0,025 m hacia arriba. La matriz exacta `interior.worldTransform` opera sobre coordenadas homogéneas en columna. Con la siguiente aproximación se pasa de la escena Soledad al espacio común de la visita.

```text
X = −0,917733246 x − 0,397197293 y − 1,497164576
Y =  0,397197293 x − 0,917733246 y + 0,173813966
Z = z + 0,025
```

Los centros de las cuatro capillas y los de las ventanas de V7 difieren entre 4,85 y 5,16 mm tras este desplazamiento. Es la concordancia entre dos partes del modelo. La planta interior sigue siendo aproximada. La posición relativa de los vanos, la altura de imposta, el desplome de los muros y los radios de las bóvedas necesitan un levantamiento interior para obtener precisión métrica.

- Las 93 mallas originales se conservan en su escena. La versión registrada se agrupa en 12 piezas y lleva en `interior.objects` una relación de los originales de cada pieza. La nave se abre en cuatro capillas con arcos de medio punto y la bóveda se encuentra con las cuatro ventanas mediante derrames. La cornisa continúa alrededor de la cabecera y culmina en una bóveda de horno con 48 sectores.
- El retablo conserva la cruz de la lectura de Arthur, los cinco paños azules y la mesa. Las seis velas de la escena independiente han pasado del eje 7,98 al 8,51 m para asentar en sus candeleros. El escalón del presbiterio, las molduras de las dos hornacinas ciegas, las volutas de los capiteles y las lámparas suspendidas se distinguen a la altura de los ojos. La escala del mobiliario es orientativa. No he completado tallas, textos o imágenes devocionales por conjetura.
- La máscara de terreno abarca 72,973 m² bajo la fábrica. En el relieve de referencia de 254.016 triángulos se copiaron 253.357 sin recorte y se sustituyeron 659 por 286 fragmentos, mediante interpolación baricéntrica de la cota y de las UV. En 648 de 4.135 posiciones el relieve sobresalía del interior, con un máximo de 1,942 m. La comprobación de V8 no encuentra ninguna. Otros 8.270 rayos de pisada y gálibo dan una altura libre mínima de 3,667 m en los puntos muestreados, y 2.444 rayos confirman el cierre de la puerta.

### Vista a pie de nave

La cámara se sitúa a 1,526 m del pavimento. El ojo local queda en (−1,860949, −0,910930, 1,551000) y mira a (−5,012419, −7,817343, 1,823000). El pavimento está a 86,346716 m ortométricos. En EPSG:25830, el ojo queda en (733234,205457, 4395555,963399, 87,872716) y el destino en (733231,053987, 4395549,056986, 88,144716). Campo vertical de 84,631° y plano cercano de 0,026 m. En 3.627 rayos para los formatos 930 × 810, 16:9 y 9:16, la menor profundidad observada es de 1,728 m. Los tres formatos permanecen dentro del recinto. El rayo central llega al retablo a 8,387 m. La cámara sirve para la parada interpretativa `calvario-portada` y no implica acceso público al templo.

## Portada, espadaña y campana

Para estudiar el perfil de la portada rectifiqué la [fotografía de Sagunto Turismo de 2015](https://saguntoturismoblog.wordpress.com/wp-content/uploads/2015/09/3-soldedad.jpg) publicada en su [ruta de las ermitas](https://saguntoturismoblog.wordpress.com/2015/09/30/ruta-de-las-ermitas-de-sagunto/). La homografía en `facadeRegistration` documenta los cuatro controles, los píxeles de los remates y la proyección a escala de V7. La resolución es de 640 × 480. Los vuelos y el grosor de las molduras pueden apartarse del plano frontal. He mantenido el eje y el asiento de la puerta, la grada y el arranque existente. Se revisan la curvatura del remate, la profundidad de las tres hornacinas, los recercados, las juntas y el cierre entre el trasdós y la teja. Las [vistas del costado](https://s0.wklcdn.com/image_21/641448/256122647/150297723.400x300.jpg) y [del frente](https://s2.wklcdn.com/image_21/641448/256122647/150297725.400x300.jpg) permiten distinguir los acabados claros recientes.

La [ficha 2832 de Campaners](https://campaners.com/php/campana1.php?numer=2832) identifica la pieza de Juan Traver de 1860. Mide 25 cm de boca, 20 cm de altura y 2 cm de labio. Las [dos](https://campaners.com/fotos/foto279453.jpg) [vistas de detalle](https://campaners.com/fotos/foto279452.jpg) orientan la forma del yugo de madera, los herrajes, las asas y el badajo. El perfil de revolución deja libre la cavidad interior y presenta nueve cordones, en grupos de 2, 3, 2 y 2 desde el labio. El montaje queda fijo, sin inscripciones recreadas. El contorno de la madera y la pátina son aproximaciones.

## El portal y los once casalicios

Se mantienen los emplazamientos y los paneles ya identificados en V7. La [vista frontal del portal de Joanbanjo de 2018](https://commons.wikimedia.org/wiki/File:Entrada_al_calvari_de_Sagunt.jpg) apoya las molduras concéntricas de los arcos y el asiento saliente de las tres hornacinas. El vano central de 2,454 m conserva 1.922 pasos de rayo libres y los 31 impactos anteriores en el umbral.

Las fotografías de José G. Lepervanche Valencia en su [recorrido de 2022](https://storymaps.arcgis.com/stories/623b6e0c31154f5c87211f09f0c751d9) distinguen luz lateral en los casalicios [III](https://www.arcgis.com/sharing/rest/content/items/623b6e0c31154f5c87211f09f0c751d9/resources/iuNeR0NXW65LVH68lwxae.jpeg), [V](https://www.arcgis.com/sharing/rest/content/items/623b6e0c31154f5c87211f09f0c751d9/resources/yNK1UyDpxvpJSFSY2vP4p.jpeg) y [VI](https://www.arcgis.com/sharing/rest/content/items/623b6e0c31154f5c87211f09f0c751d9/resources/Y6zH2cldEiQUoBg4vnGZ6.jpeg). En [X](https://www.arcgis.com/sharing/rest/content/items/623b6e0c31154f5c87211f09f0c751d9/resources/memAGsA49T4JhyeXdnSBI.jpeg) y [XII](https://www.arcgis.com/sharing/rest/content/items/623b6e0c31154f5c87211f09f0c751d9/resources/Yq7deqtBL02D6xq7nftwI.jpeg) se perciben a través de la reja fondo claro y luz exterior. La pareja de huecos enfrentados es una hipótesis constructiva en estos cinco. Para el frontal de III también se contrastó el [detalle de 2019](https://commons.wikimedia.org/wiki/File:Calvario_y_ermita_de_la_Virgen_de_la_Salud_de_Sagunto_02.jpg). Se preservan las soluciones particulares de las rejas de III y XI y se revisan el resto, las cornisas y el apoyo de las cubiertas. Un ensayo de 68 rayos transversales por cada uno de los cinco permite el paso de luz en 340 puntos antes obturados. Hay 4.785 comprobaciones exteriores sin cambio en las once piezas. El trazado y las juntas de la rampa, incluida la discontinuidad visible de algunos bordillos, quedan pendientes del trabajo específico de entorno. La posición de una posible estación con doble panel sigue abierta. Los Siete Dolores se conservan aparte.

Las fotografías y planos se usan para contraste y no se incorporan a las texturas. Todas las comparaciones enlazadas más abajo proceden de escenas Blender.

## Entrega e integración

- **Original** `Saguntum-Calvari-piloto-Blender.blend`, SHA-256 `d9e0739df8528742c2c4e160eb2dfeda72ddf1bc44bd43420d7e86c0f4d0c007`. **Revisión** `04-calvario-v08.blend`, SHA-256 `7fd48c021c0bd28cc015422b3a28b4bce7f3c617d8971bfcb6477fa2f31b3a3b`. Ambos son archivos de trabajo privados.
- Los 502 originales conservan nombre y procedencia. Hay 416 mallas sin cambios y 86 modificadas, cada una con copia de control oculta. Siguen intactas las escenas independientes de Soledad (93) y Siete Dolores (30). Las 32 altas activas se dividen en doce interiores y veinte exteriores. El informe de reapertura compara geometría, visibilidad, identificadores, materiales e imágenes y repite las 24 series de rayos.
- Usar únicamente `Calvari · Exterior georreferenciado`, los elementos activos de la ermita 0–16, 23 y 28–34 y las piezas afectadas de las estaciones. El campo `actions` detalla 36 cambios con `source_geometry_id` y `source_native_index` iguales. Las piezas retiradas 17–22 y 24–27 no deben superponerse al tejado y los vanos. El 18 sólo figura en los originales ocultos. Hay 49 altas de Arthur sin índice, enumeradas en `v7Targets`, y el diccionario `targets` recoge las 32 de V8. La adscripción es al 3 para la ermita, a 65, 78, 87, 96, 105, 114, 123, 132, 141, 151 y 160 para los casalicios y al 176 para el portal.
- Propietario `calvario`, fase 3. Mantener `saguntum_group=interior`, `study_mode=inside` y la parada propia para los doce objetos interiores. Excluir las referencias, los controles y los objetos con `study_export=False`. Aplicar `reference.terrainMask.epsg25830XY` al relieve del visor. La máscara de recorte queda bajo el templo y la malla de terreno de control permanece en Blender.
- Mantener la cal y su normal originales, las variaciones de teja, los materiales de bronce, madera, hierro y vidrio y la nueva textura empaquetada `ca04-terrazo.png`. El árido se generó con semilla 20220327 y repetición de 0,93 m. Los materiales emplean Principled BSDF. La iluminación original con cielo y sol de energía 2,2 y la gestión de color AgX se conservan. Se incluye una cámara y una luz de inspección de la nave, un disco de 533 W y 2,742 m de diámetro. Su finalidad es hacer legibles los relieves. La luminancia de la ermita real no se ha medido.

## Comparaciones de Cycles

Blender 4.3.2, OptiX, 24 muestras por píxel y semilla 1316. Las nueve comparaciones de interior aíslan las dos versiones de la nave, con el mismo ambiente neutro de intensidad 0,12 y el mismo disco de luz. En V7 sólo para estos encuadres se aplicó en memoria la matriz rígida de la escena independiente. En la primera pareja, que contrasta el registro, la cámara observa en ambos casos la escena exterior completa sin mover mallas. En V7 la vista interior todavía estaba en una escena independiente.

| Vista | V7 | V8 |
|---|---|---|
| Nave desde el emplazamiento real en ambas escenas generales | [Antes](base04-registro.webp) | [Después](v04-registro.webp) |
| Nave de 2022 en su escena propia | [Antes](base04-interior.webp) | [Después](v04-interior.webp) |
| Escalón y presbiterio | [Antes](base04-presbiterio.webp) | [Después](v04-presbiterio.webp) |
| Altar y retablo | [Antes](base04-retablo.webp) | [Después](v04-retablo.webp) |
| Cañón y arranque de la cabecera | [Antes](base04-boveda.webp) | [Después](v04-boveda.webp) |
| Capillas de la nave | [Antes](base04-capillas.webp) | [Después](v04-capillas.webp) |
| Vista inversa y cierre de entrada | [Antes](base04-puerta.webp) | [Después](v04-puerta.webp) |
| Encuentro de cornisa y capitel | [Antes](base04-voluta.webp) | [Después](v04-voluta.webp) |
| Lámpara suspendida | [Antes](base04-lampara.webp) | [Después](v04-lampara.webp) |
| Abertura alta y derrame | [Antes](base04-claristorio.webp) | [Después](v04-claristorio.webp) |
| Planta de cubiertas | [Antes](base04-planta.webp) | [Después](v04-planta.webp) |
| Cabecera | [Antes](base04-cabecera.webp) | [Después](v04-cabecera.webp) |
| Teja en abanico | [Antes](base04-abanico.webp) | [Después](v04-abanico.webp) |
| Testero | [Antes](base04-testero.webp) | [Después](v04-testero.webp) |
| Ala este | [Antes](base04-este.webp) | [Después](v04-este.webp) |
| Ala oeste | [Antes](base04-oeste.webp) | [Después](v04-oeste.webp) |
| Alzados | [Antes](base04-alzados.webp) | [Después](v04-alzados.webp) |
| Vista frontal | [Antes](base04-fachada.webp) | [Después](v04-fachada.webp) |
| Remate ondulado | [Antes](base04-remate.webp) | [Después](v04-remate.webp) |
| Campana de 1860 | [Antes](base04-campana.webp) | [Después](v04-campana.webp) |
| Hornacinas y recercados | [Antes](base04-paneles.webp) | [Después](v04-paneles.webp) |
| Portada | [Antes](base04-portada.webp) | [Después](v04-portada.webp) |
| Detalle de hornacina | [Antes](base04-cuadro.webp) | [Después](v04-cuadro.webp) |
| Portal de acceso | [Antes](base04-acceso.webp) | [Después](v04-acceso.webp) |
| Molduras junto al arco | [Antes](base04-arco.webp) | [Después](v04-arco.webp) |
| Cruz del portal de control | [Antes](base04-cruz.webp) | [Después](v04-cruz.webp) |
| Casalicio III | [Antes](base04-estacion03.webp) | [Después](v04-estacion03.webp) |
| Reja de III | [Antes](base04-reja03.webp) | [Después](v04-reja03.webp) |
| Casalicio IV | [Antes](base04-estacion04.webp) | [Después](v04-estacion04.webp) |
| Casalicio V | [Antes](base04-estacion05.webp) | [Después](v04-estacion05.webp) |
| Casalicio VI | [Antes](base04-estacion06.webp) | [Después](v04-estacion06.webp) |
| Casalicio VII | [Antes](base04-estacion07.webp) | [Después](v04-estacion07.webp) |
| Casalicio VIII | [Antes](base04-estacion08.webp) | [Después](v04-estacion08.webp) |
| Casalicio IX | [Antes](base04-estacion09.webp) | [Después](v04-estacion09.webp) |
| Casalicio X | [Antes](base04-estacion10.webp) | [Después](v04-estacion10.webp) |
| Casalicio XI | [Antes](base04-estacion11.webp) | [Después](v04-estacion11.webp) |
| Reja de XI | [Antes](base04-reja11.webp) | [Después](v04-reja11.webp) |
| Casalicio XII | [Antes](base04-estacion12.webp) | [Después](v04-estacion12.webp) |
| Casalicio XIII | [Antes](base04-estacion13.webp) | [Después](v04-estacion13.webp) |

## Reproducción

Los editables y las nubes permanecen fuera del repositorio. Con el ejecutable de Blender 4.3.2 en el PATH, las teselas del catálogo en Descargas y el original en Descargas y la carpeta de destino bajo `Documents/Saguntum-Blender`, desde la raíz del proyecto se puede ejecutar lo siguiente. El guion de edición comprueba la huella SHA-256 de la base y exige un destino nuevo.

```powershell
$src = "$HOME/Downloads/Saguntum-Calvari-piloto-Blender.blend"
$out = "$HOME/Documents/Saguntum-Blender/Visitas/04-calvario-v08-copia.blend"
$py = 'research/blender/visitas'
$tmp = 'research/qa-integracion/taller'
blender -b --factory-startup --disable-autoexec $src --python-exit-code 1 -P research/blender/snapshot.py -- "$tmp/ca04-v07"
python "$py/medir_calvario.py"
python "$py/frente_calvario.py"
blender -b --factory-startup --disable-autoexec $src --python-exit-code 1 -P "$py/calvario.py" -- $tmp $out
blender -b --factory-startup --disable-autoexec $src --python-exit-code 1 -P "$py/verificar_calvario.py" -- $tmp $out ca04
blender -b --factory-startup --disable-autoexec $src --python-exit-code 1 -P "$py/render_calvario.py" -- "$py/04-camaras.json" $tmp base04 24
blender -b --factory-startup --disable-autoexec $out --python-exit-code 1 -P "$py/render_calvario.py" -- "$py/04-camaras.json" $tmp v04 24
blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P "$py/codificar_renders.py" -- "$py/04-camaras.json" $tmp "$tmp/04-calvario" base04 v04
```

El cálculo usa Python con NumPy, SciPy, Shapely ≥ 2.1, pyproj, laspy y un lector LAZ. La huella del archivo sirve para comprobar el ejemplar entregado. En una nueva ejecución se contrastan también la geometría, los identificadores, las cifras de los rayos y las imágenes a cámara fija. Blender puede cambiar marcas internas al guardar.
