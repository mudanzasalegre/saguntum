# Paseo del Pantalán · distintos accesos y dos niveles en el mirador

Al entrar desde la Travesía, se distinguen la escalinata principal y la rampa interior. La [foto municipal IMG 4519 de julio de 2024](https://aytosagunto.es/media/vehh1cfl/img_4519-c.jpg) mira a la franja de arena con barras de calistenia: no documenta las tres tandas de la escalinata principal ni la escalera encajada en la escollera. La [foto IMG 4522](https://aytosagunto.es/media/cdcds3yu/img_4522-c.jpg) documenta el cambio de pavimento y los muros en la llegada, no la sección de toda la rampa. En la mitad derecha de la [composición de Montalbán y Rodríguez publicada por FHECOR](https://www.fhecor.com/multimedia/proyectos/images/000000011000/compo_11310.jpg) se ven los primeros peldaños, un rellano y los pasamanos de pared junto a la placa «Puerto de Sagunto». Es el acceso terrestre, no la escalera de la escollera ni el muro del mirador. La [placa del origen del Puerto, fotografiada en enero de 2026](https://www.wikiloc.com/walking-trails/puerto-de-sagunto-paseo-maritimo-del-pantalan-del-puerto-de-sagunto-248147692), es una referencia del acceso distinta del [friso bajo la barandilla del mirador, IMG 4498](https://aytosagunto.es/media/ttslnnxy/img_4498-c.jpg). Los muros con fotografías del mirador no son el mural de unos 28 metros que la [Autoridad Portuaria de València](https://www.valenciaport.com/maqueta-tiflologica-del-nuevo-paseo-maritimo-del-puerto-de-sagunto/) describe a la salida de la escalinata.

## Contraste altimétrico después de la obra

El [Institut Cartogràfic Valencià, JIIDE25 pp. 6 y 25–27](https://www.idee.es/resources/presentaciones/JIIDE25/Presentaciones/85.pdf) documenta un vuelo entre 30.03.2025 y 24.05.2025, posterior a la apertura del paseo. La [capa pública Malla3D Norte del gemelo digital](https://gvagis.icv.gva.es/server/rest/services/Malla3D_Norte/SceneServer/layers/0) declara actualización 30.09.2025 (no fecha de un fotograma), EPSG:3857 en planta y EGM2008/EPSG:3855 en altura. Es una malla fotogramétrica para visualización. **No** es el MDS crudo, el levantamiento previo de proyecto ni una medición de peldaños.

Se leen nueve teselas hoja de la malla visible, de las series 33704–33707, 33978–33980, 35455 y 35457, mediante la posición relativa de vértices que describe [I3S, perfil OGC](https://docs.ogc.org/cs/17-014r7/17-014r7.html). Dos recortes de s = [−133, −9] y [400, 471] en el eje del paseo. El paso de muestreo 0,10 m sólo indica la rejilla de sondeos; la arista horizontal mediana local es de **4,70 m** en el acceso y **4,52 m** en el mirador. Los datos no resuelven un peldaño ni el encuentro exacto de una barandilla.

| Control aproximado | Mediana de la malla EGM2008 | Cota publicada por APV | Diferencia sólo orientativa |
| --- | ---: | ---: | ---: |
| Rellano alto, s −83 a −75, c −1 a +1 | 5,01 m | 5,60 m | 0,59 m |
| Firme en el extremo, s 463 a 466,5, c −2,2 a −0,4 | 8,14 m | 8,80 m | 0,66 m |

No se miden exactamente los mismos puntos que empleó APV ni se ha transformado el datum vertical. Por ello se leen **diferencias relativas** cercanas, sin aplicar una traslación de cota al modelo. Sobre todo el tramo contrastado, el nivel de la tarima se mantiene más uniforme que el de la plaza:

| Estación en la maqueta | Interior de tarima, c −8,8 a −5,7 | Plaza baja, c +0,2 a +2,4 | Desnivel aproximado en la malla |
| ---: | ---: | ---: | ---: |
| 415 m | 8,18 m | 6,29 m | 1,9 m |
| 425 m | 8,32 m | 7,01 m | 1,3 m |
| 435 m | 8,33 m | 7,34 m | 1,0 m |
| 445 m | 8,20 m | 7,66 m | 0,5 m |
| 455 m | 8,10 m | 7,78 m | 0,3 m |

Las medianas se tomaron en ventanas de ±0,75 m longitudinales, separadas de los bordes. La foto IMG 4498 apoya la lectura de un muro entre niveles, no la precisión de sus extremos. La franja elevada del mirador y el firme bajo no son un solo plano, como se representan en esta versión de la maqueta. En el acceso, la malla ya distingue un rellano alto más próximo a tierra que el de la maqueta, pero suaviza los tramos: no permite contar huellas ni fijar los arranques de los tres vuelos.

### Planta del acceso y prueba sobre la losa actual

La [cenital](https://www.valenciaport.com/wp-content/uploads/Foto_plano_cenital-1024x397.png) y la [descripción de APV](https://www.valenciaport.com/maqueta-tiflologica-del-nuevo-paseo-maritimo-del-puerto-de-sagunto/) distinguen la escalinata principal y la rampa paralela por el lado playa, que hace un zigzag antes de incorporarse a la banda de tránsito del lado derecho. Es un esquema, no un plano a escala. En las [dos ortofotos ICV](visita31-paseo-pantalan-pergolas.md#fuentes-primarias) se reconoce la huella amplia de la escalinata desde s ≈ −124…−121 hasta el rellano alto en s ≈ −89…−84, alrededor de c ≈ −4…+2. Se reconoce también el borde paralelo del lado playa (c negativo) y su quiebro hacia s ≈ −37…−26. El esquema y las ortofotos no fijan los dos bordes completos de la rampa ni la posición de cada huella. La senda a nivel de la playa y el enlace externo propuesto en 2025 son distintos.

**Referencia reproducible.** Se usa el origen de `dist/assets/data/coast-pier.json`, s=c=0 en (lon −0.2108985579, lat 39.6544539009; E 739290,28 / N 4393124,50 en EPSG:25830). El eje de la maqueta es un ajuste a los apoyos, no un levantamiento. En `atlasProject`, sea `dx=(lon−lon0)·111320·cos(39,679°)` y `dz=(lat0−lat)·111320`. Con `(u,v)=(0.85600447165,0.51696841733)`, `s=u·dx+v·dz` y `c=−v·dx+u·dz`: s crece hacia el mar y c positivo hacia el carril bici. Si se parte del I3S, desproyectar EPSG:3857 a lon/lat antes; no usar la dirección local directamente en UTM. Orto RGB EPSG:4326, orden oeste/sur/este/norte: −0,21255 / 39,65190 / −0,20588 / 39,65527.

**Comprobación de maqueta (e48ac48).** Con `createCoastPier({heightAt:()=>0,project:atlasProject,data})`, actualizar `group.updateMatrixWorld(true)`. En el estado actual de `pantalan-paseo`, lanzar rayos verticales desde `site.group.localToWorld(Vector3(s,25,c))` para s=−124,30+i·0,25 (i=0…144) y c=−1,60+j·0,275 (j=0…8). Contra la losa `acceso/paving` pasan 1.305/1.305 y siguen el perfil `1,8 + (s+125)·0,04` (error de redondeo <0,000001 m). Contra todo `site.currentGroup.children`, el primer impacto es la losa en 1.140 casos y `accesibilidad/tactile` en 165; ninguno es un peldaño. Es una franja pavimentada de la maqueta a pendiente continua del 4 %, no una medición de la rampa real ni una certificación de itinerario. Los peldaños de la maqueta se dibujan en otra posición, s −54…−22,6 y c −9,9…−5,1.

**Contraste con el ICV.** En el recorte de acceso descrito arriba, tomar la intersección más baja de cada vertical con las teselas, en rejilla s/c de 0,10 m. Para c=−1,60…+0,60 y dos ventanas inclusivas, s=−125…−123 y s=−86…−84, hay 483 muestras válidas por ventana. Las medianas de la malla son 2,07 y 5,02 m EGM2008 (subida ≈2,95 m); la losa actual da 1,84 y 3,40 m (subida 1,56 m). Se compara la diferencia local, no la altura absoluta. La malla visual no resuelve el perfil de peldaños.

Esta distinción cabe en un esquema documental no navegable. Antes de mover la escalinata o la rampa hacen falta una planta de obra terminada que fije ambos bordes, arranque, zigzag y entronque común, y cotas de los rellanos y de la rampa o fotos laterales de ambos recorridos calibrables en puntos conocidos. Cambiar sólo la escalera sobre la losa común mezclaría los dos recorridos.

No se han movido cotas, caminos, cámaras, ciclos ni entradas. Sólo se corrigen las fichas y se enlazan fotos en sus fuentes originales; no se republica la malla ni imágenes de terceros. Queda usar este contraste con la ortofoto y una vista lateral desde ambos extremos antes de cambiar geometría transitable.

[QA de los enlaces en plano](visita31-paseo-accesos-vistas-qa.json).

[Perfil comparativo de la tarima y la plaza](visita31-paseo-perfil-plaza-tarima.webp).

**Contraste con fotografía de obra terminada.** La [toma aérea DJI_0464 de COMSA](https://www.comsa.com/wp-content/uploads/DJI_0464.jpg), publicada en julio de 2024, se rectificó de forma aproximada sobre las cuatro esquinas de la tarima que se distinguen en la ICV 2025. Cinco apoyos visibles de la barandilla interior quedan entre las estaciones 407 y 455 y c ≈ −3,4…−3,0 m, junto al borde largo hacia la plaza. Los centros de cuatro bancos, reservados para comprobar el ajuste, discrepan entre 0,6 y 2,4 m respecto a su lectura en planta; la coincidencia es orientativa. La toma desde el lado mar oculta el pie del muro hacia la plaza y no permite obtener alturas. La foto municipal IMG 4498 confirma esa cara, pero la recorta. Ambas fijan qué borde estudiar, no la altura, el arranque exacto del muro ni el acceso a la tarima. No se republica la foto.

### Dónde buscar la planta y cotas de obra ejecutada

La [ficha formalizada de la asistencia a dirección de obra, EC22-C02-07540](https://contrataciondelestado.es/wps/poc?uri=deeplink:detalle_licitacion&idEvl=TEthrpIZwW3nSoTX3z%2F7wA%3D%3D), corresponde al Nuevo Paseo Marítimo de la zona norte del Puerto de Sagunto. Es distinta del expediente de construcción, EC22-C02-04270. El [pliego firmado de supervisión, pp. 11–13](https://contrataciondelestado.es/wps/wcm/connect/PLACE_es/Site/area/docAccCmpnt?DocumentIdParam=45995fd1-4486-4f3b-ac54-833288863eaf&cmpntname=GetDocumentsById&source=library&srv=cmpnt#page=12) exige planos finales, mediciones de obra ejecutada, cartografía y levantamiento láser, y prevé la entrega a la Autoridad Portuaria de València.

No consta en los anexos públicos examinados el perfil final de la escalinata ni de la rampa. El pliego identifica documentación que debía producirse; no confirma su entrega, las cotas ni la configuración de los rellanos. Para resolver la discrepancia de la maqueta serían suficientes la planta y el perfil final del acceso terrestre con la referencia altimétrica. No se ha modificado la geometría ni se ha deducido la accesibilidad de la obra.
