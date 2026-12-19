# Cobertura de siluetas a distancia · corte R1101

Corte auditado `a9e891e1135efd62e4ea618dfaa0ff7ebc4bc9b6`. El catálogo activo de Atlas y Simulador contiene **37 visitas y 34 modelos residentes**. Las paradas de una visita no cuentan como modelos. `overviewModels` devuelve 14 grupos: **11 siluetas específicas comprobadas** en ambos visores y **3 reservas anteriores**, no sometidas al mismo protocolo para el alcance de cada visita. No es un porcentaje de fidelidad global.

| Estado | Visitas | Modelos independientes |
|---|---:|---:|
| Silueta específica comprobada en el elemento indicado | 11 | 11 |
| Comparte una silueta existente sin representar el contenido propio | 2 | 0 adicionales |
| Reserva anterior, no equivalente al alcance de una prueba de silueta específica | 4 | 3 |
| No debe convertirse en una masa única | 11 | 11 |
| Silueta propia pendiente | 9 | 9 |
| **Total** | **37** | **34** |

Santa María y Plaça Major usan `plaza-mayor`; Diana y Casa dels Berenguer usan `berenguer`; los dos recorridos del Pantalán usan `pantalan`. La forma de Berenguer **no** dibuja el muro poligonal de Diana. No se asigna a un barrio, parque, humedal o excavación el volumen de un edificio: sus componentes pueden tener siluetas o capas independientes.

| N.º | Visita | Modelo | Estado · alcance |
|---:|---|---|---|
| 1 | Iglesia de Santa María | `plaza-mayor` | Específica A/B. Iglesia y torre, no el pavimento de Plaça Major. ([prueba](siluetas-territoriales-piloto.jpg)) |
| 2 | Plaça Major y Puerta del Almudín | `plaza-mayor` | Compartida sin pieza propia. La reserva compartida dibuja Santa María; plaza, Almudín y entorno no tienen silueta propia aquí. |
| 3 | Judería y Portalet de la Sang | `juderia` | Específica A/B. Solamente el arco abierto del Portalet, no todas las fachadas. ([prueba](siluetas-soledad-portalet-qa-webkit.json)) |
| 4 | Calvario y ermita | `calvario` | Específica A/B. Ermita de la Soledad, no itinerario completo ni ladera. ([prueba](siluetas-soledad-portalet-qa-webkit.json)) |
| 5 | Casa dels Berenguer | `berenguer` | Específica A/B. Casa, cuerpos y patio; no reconstruye el muro de Diana. ([prueba](siluetas-territoriales-piloto.jpg)) |
| 6 | Ermita de la Sangre | `sangre` | Específica A/B. Nave, cúpula azul y espadaña. ([prueba](siluetas-sang-salvador.md)) |
| 7 | Iglesia del Salvador | `salvador` | Específica A/B. Nave, ábside y torre. ([prueba](siluetas-sang-salvador.md)) |
| 8 | Casa del Mestre Penya · Museo Arqueológico | `museo` | Específica A/B. Casa del Mestre Penya, cubiertas y lucernario. ([prueba](siluetas-museu-cristofol-qa.json)) |
| 9 | Vía del Pòrtic | `portic` | Sin masa única. Vía bajo rasante: mostrar en sección/estrato, no levantar la vía sobre la calle. |
| 10 | Domus dels Peixos | `domus` | Sin masa única. Restos bajo la protección actual; conservar corte y cotas. |
| 11 | Puerta del Circo Romano | `circo` | Sin masa única. Restos arqueológicos, muro/umbral y excavación; una capa baja, no el volumen completo del circo. |
| 12 | Plaza del Fórum | `forum-plaza` | Sin masa única. Plaza y lectura arqueológica de piezas; no otro edificio ni duplicar el Foro dentro del Castillo. |
| 13 | Muro del llamado Templo de Diana | `berenguer` | Compartida sin pieza propia. Comparte Berenguer; el muro poligonal merece capa lineal propia, no otra casa. |
| 14 | Necrópolis judía e hipogeos | `necropolis` | Sin masa única. Recinto, tumbas y cavidades parcialmente excavadas: capa baja/estudio, no techos imaginados. |
| 15 | Teatro Romano | `theatre` | Específica A/B. Cávea y edificio escénico actuales; no atribuye igual silueta a la preobra. ([prueba](siluetas-territoriales-piloto.jpg)) |
| 16 | Castillo de Sagunto | `castle` | Reserva anterior. Reserva antigua de murallas; no equivale a todo el castillo ni al detalle de cada plaza y torre. |
| 17 | La Glorieta · Plaza Cronista Chabret | `glorieta` | Sin masa única. Espacio abierto y jardines; la estatua o un frente sólo podrían tener continuidad como piezas, no volumen de la plaza. |
| 18 | Ayuntamiento de Sagunto | `ayuntamiento` | Pendiente. Pendiente: separar dueño visual de la fachada que vuelve a dibujar Glorieta. |
| 19 | Trinquet Municipal de Sagunt | `trinquet-municipal` | Pendiente. Pendiente: volumen del trinquet, elegir parte exacta y verificar relación patio/cubierta. |
| 20 | Ermita de Sant Cristòfol | `ermita-sant-cristofol` | Específica A/B. Tejado y remate lateral. ([prueba](siluetas-museu-cristofol-qa.json)) |
| 21 | Alquería fortificada del Agua Fresca | `alqueria-aigua-fresca` | Pendiente. Pendiente: alquería propia de Sagunto; no confundir con Alqueria dels Frares / CEACV. |
| 22 | Alto Horno nº 2 | `horno` | Reserva anterior. Reserva antigua del vaso y estructura principal; aún no es la nueva silueta del entorno y las pasarelas. |
| 23 | Nave de Talleres Generales | `talleres` | Pendiente. Pendiente; no tocar mientras Puerto esté revisando la nave de Talleres. |
| 24 | Nave de Efectos y Repuestos · Museo Industrial y de la Memoria Obrera | `museo-industrial` | Específica A/B. Testeros, dos aguas, anexo y dos cuerpos de acceso. ([prueba](siluetas-puerto-begona-museo-industrial-qa.json)) |
| 25 | Gerencia y Ciudad Jardín | `gerencia` | Pendiente. Conjunto de varios edificios; no apropiarse de la Casa Gerencia que representa el Casino. |
| 26 | Casino Recreativo y Cultural | `casino` | Pendiente. Pendiente; definir qué partes de 8338801 son del Casino y verificar estado de patio sin conjeturar cubierta. |
| 27 | Iglesia de Nuestra Señora de Begoña y Alameda | `begona` | Específica A/B. Iglesia, campanario y cuerpos de la Abadía. ([prueba](siluetas-puerto-begona-museo-industrial-qa.json)) |
| 28 | Antiguo Economato | `economato` | Pendiente. Pendiente; pabellones diferenciados y pórticos, comprobar la forma de part3 y otros dos cuerpos antes de ocultarlos. |
| 29 | Barrio Obrero | `barrio-obrero` | Sin masa única. Tejido de manzanas y casas independientes; seguir por patios e hileras verificados, sin una gran masa del barrio. |
| 30 | Antiguo Sanatorio y jardines | `sanatorio` | Pendiente. Pendiente; edificio principal en T y pabellones por separado, sin reclamar el jardín. |
| 31 | Paseo del Pantalán | `pantalan` | Reserva anterior. Reserva antigua compartida del tablero longitudinal; sin comprobación equivalente de las piezas actuales. |
| 32 | Pantalán marítimo | `pantalan` | Reserva anterior. Misma reserva longitudinal entre las dos visitas; no cuenta como malla distinta ni reconstruye tramos desaparecidos. |
| 33 | Fortín y poblado del Grau Vell | `grau-vell` | Pendiente. Siguiente candidato: el fortín actual, no todo el poblado ni la visita arqueológica cercana. |
| 34 | Antiguo puerto de Arse–Saguntum | `puerto-antiguo` | Sin masa única. Restos del Alter y depósitos marítimos; consulta/época separada, no puerto antiguo reconstruido en la escena actual. |
| 35 | Marjal dels Moros | `marjal-moros` | Sin masa única. Humedal, láminas de agua y pasarelas. Alqueria, observatorios y paisaje se tratan como piezas, no masa de la marjal. |
| 36 | Dunas de Almardà y Almenara | `dunas-almarda` | Sin masa única. Relieve, vegetación y elementos lineales; no edificio para representar un sistema dunar. |
| 37 | Río Palancia · del casco histórico al mar | `rio-palancia` | Sin masa única. Cauce, vegetación, puentes y desembocadura por tramos, no una masa genérica del río. |

## Cómo verificar este corte

Con `dist` de la revisión indicada, ejecutar `node research/mobile-atlas/silhouette-coverage.mjs /ruta/al/corte/dist`. El script importa los módulos reales, abre el inventario y comprueba claves, máscaras específicas y grupos antiguos sin WebGL. Las afirmaciones de validación remiten a sus evidencias previas; el script no sustituye esas pruebas y se fija deliberadamente a la cobertura de R1101.

## Siguiente candidato: el Fortín actual del Grau Vell

En el sector `13_8`, las huellas ya usadas por el constructor coinciden con las partes genéricas en un **99,67 %** (torre `6910216…part5`), **99,91 %** (almacén `…part2`), **99,05 %** (ala del patio `…part1`) y **98,64 %** (recepción `6910203…part1`). Las cuatro son independientes del Pantalán, de la visita al puerto antiguo y de la cobertura del poblado. Quedan fuera de la reclamación visual el piso de patio, el pozo (`…part4`), el cuerpo bajo de escalera (`…part3`), el foso, la marjal y las demás casas. La batería se lee sólo con el perfil abierto levantado que existe; no hace falta reclamar otra huella ni excavar para mostrarla. Las trazas de los edificios están en `coast-grau.json`; `coast-grau.js` fija la terraza, el pretil no almenado, el garitón noroeste de 2,30 × 3,30 m y la cubierta cerámica del almacén. [Levantamiento de la torre de 2015](https://doi.org/10.4995/FORTMED2015.2015.1736), referencias recuperables desde `grau-visit.json`.

La cobertura se puede repetir con `python3 research/mobile-atlas/check-grau-lod-footprints.py /ruta/al/corte/dist` (GDAL Python). Los porcentajes son de planta, no de fidelidad o altura. Economato se deja en reserva de trabajo hasta ajustar las tres naves y los pórticos al cuerpo catastral: su polígono general no basta para decidir qué dibujar y qué ocultar. No se toca Talleres ni el paisaje en revisión.
