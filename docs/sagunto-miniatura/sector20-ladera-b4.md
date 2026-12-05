# Sector 20 · La plataforma de la ladera occidental y su escalera

La plataforma de B4 encaja con el conjunto que la [memoria de la UPV de 2014](https://riunet.upv.es/server/api/core/bitstreams/bb87c5f2-2810-4e46-9016-63058dec9d78/content#page=28) denomina Cota 110: dos cuerpos semienterrados cerca de Clot del Moro, una explanada alta y una escalera que sube desde el norte. Es una **identificación probable**, no una comprobación del perímetro y las alturas de cada cuerpo. No se asigna un nombre nuevo en el mapa ni se infiere su uso actual.

![Ortofoto del ICV de 2025: plataforma en cian, escalera OSM en amarillo y cotas de superficie en blanco](sector20-ladera-b4-icv.jpg)

| Evidencia | Resultado para la maqueta |
| --- | --- |
| Huella servida `osm-733198264` | Un polígono de 1.892,24 m² que agrupa la cubierta y dos salientes. El Simulador le asigna 3,60 m de altura visual; ese valor no procede de una medición. La ortofoto permite leer el perímetro y una divisoria, no la altura de los bordes. |
| Superficie y terreno del IGN, rejillas de 5 m | 52 pares de muestras con centro al menos 3 m dentro de la huella. MDS: 111–113 m (mediana 112 m); MDT: 110–112 m (mediana 111 m); diferencia por celda: mediana 0 m, 30 ceros y 20 valores de +1 m. La parte superior está próxima a la superficie del terreno cartográfico. **No** se deduce que no haya paredes expuestas donde cae la ladera. |
| Escalera, OSM `733198256:0` y `:1` | La ortofoto distingue la línea recta del tramo alto y el giro inferior; la malla de 2 m del Simulador sube de 53,60 a 104,55 m entre los tres puntos de contraste [ya inventariados](PRIORIDAD-SECTORES.md#sector-20--santa-anna-y-ladera). No es Pedres Blaves. No se extrapola un número de peldaños de esa pendiente. |
| Fotos históricas y actuales | [Figura 3-9 de la memoria](https://riunet.upv.es/server/api/core/bitstreams/bb87c5f2-2810-4e46-9016-63058dec9d78/content#page=28) muestra la superficie del recinto y [figura 3-11](https://riunet.upv.es/server/api/core/bitstreams/bb87c5f2-2810-4e46-9016-63058dec9d78/content#page=29) documenta la escalera. En una ruta fotografiada en enero de 2025 se ve [un paramento claro sobre una base de piedra](https://s2.wklcdn.com/image_203/6119967/198580249/122078504.400x300.jpg) y [un tramo de peldaños de aspecto rojizo visto cuesta abajo](https://s0.wklcdn.com/image_203/6119967/198580249/122078529.400x300.jpg). No se ha registrado a qué cara corresponden ni la posición exacta del primer peldaño visible. No se reutilizan las fotos como texturas. |

Se conserva el terreno y la navegación del proyecto. La siguiente mejora geométrica necesita la cota del borde superior y la base de las caras vistas, no un único extruido a partir de la mediana de la ladera. Para la escalera interesa verificar el giro inferior y los descansillos por separado. B4 ya tiene contraste de planta, cota y aspecto exterior; no se da por cerrado el sector.

## Repetir el contraste de cotas

`python research/geospatial/audit_sector20_b4.py mds5.tif ign5.tif > b4.tsv` sobre el recorte de [las rejillas IGN MDS y MDT empleadas en el primer estudio](sector20-perfiles.md), E 732480–733520 y N 4395480–4396020, EPSG:25830. [Muestras](sector20-ladera-b4-cotas.tsv). El margen usa el **centro** de la celda para evitar bordes, no un levantamiento de los cantos.

**Imagen:** [Generalitat Valenciana / ICV, ortofoto verdadera 2025 de Valencia, 15 cm, CC BY](https://datos.gob.es/es/catalogo/a10002983-ortofoto-de-2025-de-la-provincia-de-valencia-en-rgbi-y-de-15-cm-de-resolucion), RGB, recorte E 732580–732705 y N 4395610–4395755, EPSG:25830. Las etiquetas blancas son cotas MDS en metros.

## Corrección del Simulador

El render anterior mostraba varias plantas de persianas, ventanas y balcones residenciales fabricados por el motor. Se elimina ese tratamiento **solo en esta pieza**, se conserva la envolvente de referencia y se eligen tonos minerales neutros para paramento y cubierta, también en la vista lejana. No es una reconstrucción de los huecos técnicos visibles en la foto ni se altera la altura de 3,60 m del registro. El Atlas base no dibuja un cuerpo independiente desde el encuadre de control; no se añade una caja nueva allí.

Se verificó la misma huella y cota en la geometría del Simulador, con 10 pruebas Node de ésta y las correcciones cercanas. El control de cotas reproduce los 52 pares sin errores.

![Antes y después en el Simulador, con la misma cámara](sector20-ladera-b4-simulador.jpg)

Las dos capturas de Simulador son WebGL2 sin errores de página, con el sector `5_-2` visible. El vaciado residencial no modifica colisiones ni permite acceso al recinto.
