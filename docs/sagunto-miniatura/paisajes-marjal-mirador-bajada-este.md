# Marjal dels Moros · bajada este del mirador panorámico

**Resultado: mantener el firme actual.** La senda de tierra existe, pero el defecto de contacto que se pudo atribuir al visor sólo aparece en detalle medio y no produce un corte apreciable. Se ensayó un ajuste local y se retuvo, sin tocar el motor en la rama ni dar por comprobada una barandilla nueva.

![Comparación Atlas y Simulador en detalle medio. El recuadro contiene los seis controles bajo el relieve.](paisajes-marjal-mirador-bajada-este-visores.webp)

## Qué permiten medir las fuentes

- [PNOA 2024](https://pnoa.ign.es/pnoa-imagen/ortofotos-pnoa-anuales), IGN/SCNE, CC BY 4.0, y [ortofoto ICV 2025 de 15 cm](https://dadesobertes.gva.es/es/dataset/ortofoto-de-2025-de-la-provincia-de-valencia-en-rgbi-y-de-15-cm-de-resolucion), CC BY: GetMap WMS 1.1.1, EPSG:4326, extensión `-0.26175,39.62905,-0.26055,39.62982`, 672 × 560. En ambos vuelos se reconoce la salida este. La anchura gráfica de 3,2 m se hereda de la ficha `78627839:2` ([OSM 78627839](https://www.openstreetmap.org/way/78627839), ODbL), no es una medida de campo. [Cruce de ortofotos](paisajes-marjal-mirador-bajada-este-ortos.webp).
- La [foto de campo de abril de 2022](https://placesbonitos.wordpress.com/2022/04/20/marjal-dels-moros-pucol-sagunto/) y la [toma de octubre de 2026](https://s1.wklcdn.com/image_479/14381784/293862800/169835644.700x525.jpg) muestran grava y una barandilla en escorzo. No permiten medir su extensión por ese lado ni afirmar que toda la bajada esté equipada. No se prolonga la barandilla del mirador.
- Catas gráficas cada 25 cm en nueve posiciones transversales: 1.314 controles sobre 36,46 m. Contra el MDT analítico hay 70 puntos por debajo (hasta 10,2 cm), pero contra el relieve **que de verdad dibuja el visor** hay 0 de 1.314 cerca y 6 de 1.314 en detalle medio, hasta 1 cm. El relieve visto cambia hasta −0,48/+0,61 m entre esos grados de detalle. La separación positiva previa de hasta 1,08 m en otros puntos no justifica rebajar toda la senda sin comprobar la rasante. [Auditoría de partida](paisajes-marjal-mirador-bajada-este-qa.json).

## Ensayo descartado

El candidato tocaba sólo la representación del mismo firme a 60 divisiones, con cota extra máxima de 4,59 cm, 50 → 104 triángulos y 86 controles con cambio superior a 1 mm. Resolvía los seis puntos (−1,0 → +0,4 cm de margen mínimo), pero no la mayor separación previa. Los búferes a 150, 24 y 6 divisiones permanecían iguales a los originales. No se tocaban tierra, huella, anchura, redes, colisión ni condiciones de acceso.

- **Atlas progresivo y Simulador**, desde la parada Panorámica real: 20 de 20 estados A/B en WebKit/WebGL 2. Ida y vuelta 150 → 60 → 24 → 60 → 150, con el firme cambiando y liberando la malla anterior en el mismo cuadro del cambio de terreno. Sin errores JS, HTTP ni conexiones externas. Se mantuvieron exactamente las cinco sondas de altura y paso y la ficha de la vía; se abrió la foto de la parada en cada variante.
- **Ganancia visual insuficiente:** cerca, las capturas A/B son idénticas. A distancia media, por visor cambian sólo tres píxeles más de 12/255 en algún canal en los 633.600 píxeles del cuadro, y sólo uno en el recuadro de los seis controles. La captura lejana presenta variaciones difusas de render a escala del cuadro, así que allí se verificó la transición por el estado y los búferes idénticos, no mediante resta RGB. [Datos de la prueba real y del candidato CPU](paisajes-marjal-mirador-bajada-este-visor-qa.json).

No se añade una malla independiente por un beneficio que no se distingue al visitar. Para abordar separaciones mayores hacen falta puntos de la rasante visibles y bien localizados (inicio, final y cambios de pendiente). La ortofoto no distingue espesores ni confirma acceso sobre el terreno. Safari físico y WebGPU no se ensayaron.
