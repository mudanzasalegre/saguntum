# Ciudadela · El entrante del escarpe sur, de frente y desde el este

La [figura 15 del informe de restauración del IPCE, p. 206](https://cpage.mpr.gob.es/VisorPublicaciones/visordocumentosicopo.aspx?IDPUBLICACION=013582220&NIPO=822190417&SUBNIPO=0001#page=206) ofrece una toma más frontal del entrante que la [fotografía de la Generalitat de 2017](https://multimedia.comunitatvalenciana.com/2DB286109CC441F085AE288EC03C3272/img/A575E232AF104473A760B57A5DAE3A79/Castillo_7H9A3131.jpg). Coinciden la torre sobre la explanada, la posición del entrante bajo el frente curvo y el perfil del propio borde. La [foto de Alfredo Barberán de julio de 2025](https://s1.wklcdn.com/image_3/108287/230178533/137774980.700x525.jpg) vuelve a mostrar esos dos últimos rasgos desde otro ángulo.

| Rasgo visible | Qué permite representar la evidencia |
| --- | --- |
| Labio de roca encima del entrante | Borde saliente irregular, sin dovelas visibles; separado del paño de fábrica que hay encima. |
| Extremos del entrante | Flanco más vertical a la izquierda de la foto del IPCE y borde oblicuo, más abierto abajo, a la derecha. El quiebro izquierdo del cortado aparece separado del entrante principal. |
| Zona oscura por debajo del labio | En la toma frontal se lee una superficie en sombra con líneas horizontales. No se distingue toda su unión con el suelo ni se mide el fondo. No se ha identificado una puerta, un túnel o una cisterna. |

El pie de la figura del IPCE identifica **la explanada con las nuevas barandillas**, no la función del entrante. Este tampoco corresponde a las [dos puertas de los almacenes abovedados](visita16-ciudadela-bovedas.md). La [documentación de cisternas de Civera, pp. 178–180](https://centroarqueologicosaguntino.es/wp-content/uploads/2018/09/339_010_les_cisternes_del_castell.pdf#page=30) no basta para equipararlo a la cisterna nº 25: la proximidad de dos elementos al mismo escarpe no prueba que sean el mismo.

![Banda de direcciones desde el este y cubrimiento de la prueba de sensibilidad](visita16-ciudadela-entrante-rayos.webp)

## Control de posición, no de volumen

El [CSV](visita16-ciudadela-entrante-rayos.csv) registra el cruce de las líneas de mira horizontales de 2017 con 13 secciones norte–sur de la cuadrícula (cada fila fija una coordenada este). A **E 733145**, el intervalo nominal va de **N 4395341,40 a N 4395348,61**; la prueba con parámetros variados amplía la banda hasta **N 4395339,56–4395350,19**. Es coherente con la [primera estimación](visita16-ciudadela-escarpe-vista-este-2017.md), pero aquí quedan explícitos tanto el muestreo como la sensibilidad. Los decimales hacen reproducible el cálculo: **no indican precisión centimétrica ni anchura del entrante**.

- Cámara y anclaje en ETRS89 / UTM 30N: **(733576,40; 4395363,14)** para el EXIF convertido de la foto de 2017 y **(733117,90; 4395355,38)** para el centro del Telégrafo. El original tiene 6.720 × 4.480 px, focal de 102 mm. Aproximación: fotograma de 36 mm, punto principal x = 3359,5, centro aparente del Telégrafo x = 2240, límites visuales x = 1600 y 1920. No se resuelven alabeo o distorsión.
- Para reproducirlo, al azimut cuadrícula del centro del Telégrafo se suma la diferencia angular de las columnas del entrante y el anclaje: `atan((x-cx)/fpx) - atan((2240-cx)/fpx)`, con `fpx = focal_mm × 6720 / 36`. Se intersecta ese azimut con cada este de la tabla. El escenario de sensibilidad combina cámara ±3 m en cada eje, anclaje ±35 px, focal 100–104 mm, punto principal ±20 px y límites x = 1580 y 1940. Son perturbaciones de prueba, no una cota certificada del error.
- Las ortofotos ICV RGB 2025 y PNOA 2024 y el MDS ICV 2015 de 1 m ayudan a situar la plataforma y el cortado, pero no muestran la posición del fondo bajo un voladizo. La foto frontal del IPCE no tiene orientación ni centro de cámara medidos: confirma los rasgos, no aporta una segunda línea de mira calibrada.

**Decisión:** queda acotado qué frente contrastar y qué detalle buscar en una toma oblicua registrable. No se recorta la ladera ni se abre un vano en Atlas o Simulador mientras no haya un control que sitúe el borde y la superficie que se ve en sombra. No se modifica la circulación ni se publica en el Site.

Ortofoto de la lámina: [ICV 2025 RGBI de 15 cm](https://datos.gob.es/es/catalogo/a10002983-ortofoto-de-2025-de-la-provincia-de-valencia-en-rgbi-y-de-15-cm-de-resolucion), ICV / PNOA / SCNE, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.es). Sólo se publica el recorte de ortofoto con trazos propios. Las demás fotos se enlazan, sin incluirlas en la lámina ni usarlas como textura.
