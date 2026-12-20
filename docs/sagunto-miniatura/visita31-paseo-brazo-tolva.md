# Visita 31 · Brazo transversal de una farola alta junto a la Tolva

En [IMG4474](https://aytosagunto.es/media/dzub0bxf/img_4474-c.jpg), mirando hacia el mar a lo largo del paseo, el poste cuadrado de tono óxido está a la derecha y el brazo sale hacia la izquierda, sobre el pavimento. En la vista contraria [IMG4478](https://aytosagunto.es/media/te1bkezc/img_4478-c.jpg), los fustes se ven a la izquierda y los brazos avanzan hacia la derecha. Son fotos municipales de la apertura del 19.07.2024. Las dos perspectivas muestran el sentido hacia el paseo y la escollera, no un brazo que siga el eje longitudinal. Se distingue de las farolas bajas de difusor cilíndrico.

Se gira sólo un brazo alto y su luminaria en el mástil existente más próximo a la Tolva por tierra (s278 de la maqueta; el foco de Tolva está en s294,35). El número identifica el mástil del modelo, no confirma que la foto permita identificar su pie a esa estación. Se conservan posición y forma del fuste, altura, vuelo, color y el resto de las farolas; la orientación transversal local es una interpretación respaldada por las dos tomas. No se simula luz nueva ni se infiere modelo comercial, potencia o medidas instaladas.

`COSTA_TEST_TERRAIN=1 node research/validate-costa-paseo-brazo-tolva.mjs 244b7e6`: 24 vértices del brazo y 24 de la luminaria giran alrededor del mismo fuste; igual malla fuera de esas piezas, mismo plano, paso, 13.079 segmentos de barrera y paridad nativo/worker. La comparación visual WebKit emulada pasa en Atlas y Simulador con dos cámaras iguales por versión y controles de plano en ambos. No se comprobó Safari físico.

![Misma farola, vista desde los dos sentidos del paseo](visita31-brazo-tolva-visores.webp)

[Resultados de los visores](../../research/mobile-atlas/costa-brazo-tolva-webkit.json).
