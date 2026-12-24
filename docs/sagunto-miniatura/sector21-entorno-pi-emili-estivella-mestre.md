# Sagunto y Puerto · arbolado y paso de peatones de contexto

Cuatro ajustes independientes en la maqueta territorial compartida por Atlas y Simulador. Se conservan las vías, los edificios, los recorridos y las geometrías de sus vecinos. Ninguno equivale a certificar una calle entera, una medición de campo ni el estado de diciembre de 2026.

## Sagunto · plaza del Pi

La copa de la vegetación del extremo este de la plaza estaba demasiado baja. Se ajusta **solo la escala vertical de un árbol ya existente** (`OSM 11170138146`, E733008,12 / N4395763,03). No se añade otro tronco, no se modifica su planta, el punto de contacto ni la colisión, y no se atribuye especie.

- En el modelo original, el extremo visible de la copa alcanzaba una cota interna aproximada de 59,04 m. En las 121 celdas verdes y elevadas del LiDAR 2023 dentro del radio analizado, la mediana de la superficie era 62,11 m. Las medianas de los subconjuntos de radios 2 m y 3 m son 62,09 y 62,10 m.
- La escala vertical pasa de 1,325827 a 2,0; el extremo visible interpretado es 62,10 m. Su radio de planta aproximado de 3,98 m permanece intacto. Es una corrección de silueta, no un inventario de ejemplares ni una altura de campo actual.
- Se conserva el modelo existente de la plaza, sus jardineras, juego y demás árboles. El acabado de las piezas y las plantaciones de fecha posterior no se extrapolan de una foto de 2018.

Fuentes: [Ayuntamiento, 5 de diciembre de 2018: plantaciones y jardineras](https://aytosagunto.es/es/actualidad/el-ayuntamiento-de-sagunto-incorpora-nuevas-plantaciones-de-arboles-y-arbustos-para-darle-mas-vida-a-la-plaza-del-pi/) · [fotografía municipal en color](https://aytosagunto.es/media/3bsbic1j/92_c_plaza-del-pi-1.jpg) · [OSM, nodo existente](https://www.openstreetmap.org/node/11170138146) · PNOA y LiDAR indicados más abajo.

## Sagunto · calle Emili Llopis

En el paso existente (`OSM 1747436314`, E733030,68 / N4395877,16), el campo de pintura central visible en la ortofoto posterior a las obras era más largo que el de las cinco franjas procedimentales. Se prolongan **solo las tres franjas centrales** de 2,45 m a 3,225 m / 3,50 m / 3,50 m, respetando las dos exteriores sin contraste concluyente. La superficie añadida es 1,294 m² dentro del modelo; el marcado no se desplaza a la acera, ni cambia el firme, ancho de vía o geometría accesible.

Fuentes: [Ayuntamiento, 19 de mayo de 2021: obras de accesibilidad en Emili Llopis, plaça Districte y adyacentes](https://pre.aytosagunto.es/va/actualitat/comencen-les-obres-per-millorar-l-accessibilitat-al-carrer-emilio-llopis-placa-districte-i-adjacents/) · [plano del anuncio](https://pre.aytosagunto.es/media/53qg5wzc/98c_-obras-emilio-llopis.jpg) · [OSM nodo del paso](https://www.openstreetmap.org/node/1747436314) · ortofoto PNOA posterior. El anuncio indica una actuación, no acredita por sí solo sus dimensiones o recepción.

## Sagunto · pequeña zona verde de Estivella

El LiDAR 2023 y la ortofoto del proyecto revelan un conjunto de vegetación elevado en el parque cartografiado `w733184152`. No se reconoce cuántos troncos, especies o límites exactos tiene. Se representan tres subvolúmenes conservadores de copa, dentro del parque y fuera de las huellas de edificio y del ancho de las vías. **Son formas de copa interpretativas, no tres ejemplares identificados**.

| Centro E / N (ETRS89 UTM 30N) | Cota de terreno del modelo | Cota mediana de superficie del LiDAR en el área | Altura de extremo visible del modelo, cota absoluta aproximada |
| --- | ---: | ---: | ---: |
| 733014,75 / 4395926,75 | 48,00 m | 58,60 m | 58,56 m |
| 733022,25 / 4395929,75 | 48,01 m | 56,97 m | 56,98 m |
| 733019,75 / 4395917,25 | 48,04 m | 55,93 m | 55,81 m |

Se utilizan tres radios interpretativos de 2,5 m, contenidos en el área verde; los tres cuerpos se apoyan sobre el terreno existente. El conjunto verde delimitado en el análisis tenía 507 celdas verdes elevadas de 0,25 m² (126,75 m²), no es una medición del suelo vegetal actual. La cubierta de los edificios, el viario y los dos grupos de Travessa de Sant Ramon (`A71`) ya integrados permanecen sin cambios.

Fuentes: [OpenStreetMap, parque cartografiado](https://www.openstreetmap.org/way/733184152) · [PNOA, programa oficial del IGN](https://pnoa.ign.es/) · LiDAR indicado abajo. No se afirma que exista un acceso peatonal por el interior ni se abren rutas nuevas.

## Puerto · carrer Mestre Giner

Se suprime una sola copa del inventario LiDAR original: la fila situada en E738295,75 / N4393699,25, con altura almacenada de 23 m y radio de 1,4 m. El registro producía en la maqueta una silueta arbórea estrecha y desproporcionada, también desde lejos. El ajuste retira únicamente esa fila exacta; no elimina arbolado del resto de la calle ni impide mostrar otras copas. Su origen se conserva como dato bruto, sin reescribir los archivos fuente. En el LiDAR de 2023, el relieve normalizado en el centro es de 0,368 m; las 21 celdas dentro del radio de 1,4 m tienen mediana de 0,066 m y máximo de 2,394 m. Una lectura de 23,625 m aparece a 3,536 m, próxima al edificio alto catastral 8439102. No se traslada ese retorno al centro ni se afirma qué lo originó. La ortofoto del proyecto muestra el pavimento en ese punto, pero no tiene una fecha de toma verificada para esa tesela. Tampoco se certifica que hoy no haya plantas u otros objetos bajos.

Fuentes: [OpenStreetMap, carrer Mestre Giner](https://www.openstreetmap.org/way/157379998) · [Centro de Descargas del CNIG](https://centrodedescargas.cnig.es/CentroDescargas/), MDS50CM-ETRS89-H30-0696-8-1-COB3-V1 y MDT50CM-ETRS89-H30-0696-8-1-COB3-V2, vuelo 2023, mallas de 0,50 m, EPSG:25830 · ortofoto almacenada en el proyecto (`surface-photo/16_2.webp`), fecha exacta de adquisición no verificada.

## Cartografía y límites

- IGN/CNIG, modelos de la tercera cobertura LiDAR (malla de 50 cm, vuelo 2023 del área analizada de Sagunto, EPSG:25830; atribución IGN/CNIG, CC BY 4.0): [modelo digital de superficies, hoja 0668-6-8](https://centrodedescargas.cnig.es/CentroDescargas/detalleArchivo?sec=13118296) y [modelo digital del terreno, hoja 0668-6-8](https://centrodedescargas.cnig.es/CentroDescargas/detalleArchivo?sec=13151986). El MDS contiene vegetación y objetos, y no equivale por sí solo a medir un árbol ni su especie. La malla de terreno del modelo sigue siendo la previamente incorporada.
- Ortofoto [PNOA/IGN](https://pnoa.ign.es/), teselas de 25 cm del repositorio (control temporal del mosaico de Sagunto: mayo de 2024), para contrastar masas verdes y marcas sobre el viario; las sombras, la fecha exacta de cada toma y las actuaciones posteriores limitan la inferencia. Las imágenes se consultaron como referencia; ninguna fotografía externa nueva se incorpora como textura o imagen al proyecto.
- OpenStreetMap aporta posición de objetos y áreas y no establece por sí solo mediciones físicas. Los planos municipales aportan contexto cronológico. No se certifican dimensiones físicas, cauces de accesibilidad, especie, poda ni material actual sin contraste de campo.

## Comprobaciones del cambio

- Plaza del Pi: únicamente cambian dos componentes de escala vertical en detalle y uno en vista lejana. Planta, contacto, colisión y todas las matrices de otros elementos permanecen iguales en la comprobación CPU del código real.
- Emili Llopis: 2.185 sondas densas en las prolongaciones intersectan firme asfáltico, con separación visual de 0,048 m según la malla del modelo. Las dos franjas exteriores se mantienen, incluidas sus limitaciones previas. Prueba de proporciones del modelo, no medición de campo.
- Estivella: aparecen seis instancias de detalle (tres pares de tronco/copa) o tres de vista lejana; las dos agrupaciones previas de A71 y las áreas restantes son idénticas. Los controles de geometría, máscaras y terrenos guardan el ámbito de la corrección.
- Mestre Giner: se retira solo una entrada (dos piezas de detalle o una lejana). Quince comprobaciones CPU conservaron 290.352 registros de otras instancias, matrices, colores y geometrías, incluidas las cinco agrupaciones locales de A71 y Estivella. El resto de los prototipos y su LOD permanece intacto.

Comprobación real en WebGL2 de 32 pares de vistas Atlas/Simulador, con 8 capturas repetidas de las dos poses cercanas de Mestre Giner (base/candidato en ambos visores) tras estabilizar el contexto Street/Fine. El dato de árbol retirado y sus controles vecinos se mantiene en ambas distancias. La proyección 2D permanece idéntica en cada visor (800 × 600, 37 visitas, 44.838 edificios y 9.682 m de recorrido). Las comparativas proceden del propio modelo, no son fotos reales, y no certifican Safari/WebGPU físico. Los dos grupos previos de A71 conservan sus matrices, no necesariamente cada píxel del fondo.

[Comparativa de los cuatro ajustes](sector21-entorno-resumen-visores.webp) · [Plaza del Pi](sector21-plaza-pi-copa-visores.webp) · [Emili Llopis](sector21-emili-llopis-paso-visores.webp) · [Estivella](sector21-estivella-copas-visores.webp) · [Control A71](sector21-travessa-control-visores.webp) · [Mestre Giner](puerto-mestre-giner-copa-visores.webp). [Recibo técnico](sector21-entorno-pi-emili-estivella-mestre-pruebas.json) · [Procedencia de la repetición](sector21-entorno-mestre-retake-pruebas.json).

La cobertura visual de calles no aumenta por estos ajustes. Sector 21 y entorno portuario continúan abiertos; las correcciones no demuestran la fidelidad total del conjunto urbano.
