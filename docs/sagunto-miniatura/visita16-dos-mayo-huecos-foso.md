# Visita 16 · Dos de Mayo: dos aberturas bajas junto al foso

El paño transversal que separa Dos de Mayo del foso tenía una cara maciza en la maqueta. Ahora se distinguen las dos bocas bajas al mirar hacia el patio desde la Ciudadela. No son las cinco puertas de los almacenes; tampoco son el hueco grande por donde pasa el camino.

![Comparación geométrica de Atlas y Simulador](../../dist/assets/visitas/castle/fotos/dos-mayo-huecos-foso-visores.webp)

## Qué respalda el ajuste

- [Ricardo, Fortificaciones de España, foto 90](https://castillosricsol.es/wp-content/uploads/2022/03/sagunto-90.jpg), galería publicada en 2022, toma sin fechar: dos huecos de proporción casi cuadrada, por debajo de media altura y al mismo lado del paso. [La foto 89](https://castillosricsol.es/wp-content/uploads/2022/03/sagunto-89.jpg) muestra su separación desde arriba. [La 87](https://castillosricsol.es/wp-content/uploads/2022/03/sagunto-87.jpg) distingue ese paño del foso y del espolón curvo.
- [Mike1979 Russia, 29/07/2014, CC BY-SA 3.0](https://commons.wikimedia.org/wiki/File:Castell_de_Sagunt_Placa_del_dos_de_maig_03.jpg): se reconoce el mismo paño delante de los almacenes. Uno de los huecos asoma al pie del muro; el otro queda oculto por el encuadre y la vegetación. La foto ya figura en la galería.
- [Plan Director, PDF pág. 184, hoja 30/63](https://www.sagunto.es/media/b1qd4rn2/plan-director-del-castillo_-web.pdf#page=184) y ortofoto ICV 2025 de 15 cm: confirman el muro transversal y la interrupción del lado del camino. La ortofoto no permite ver las aberturas del alzado. No se usó la planta del Morro de La Habana.
- [SANTINEBOT, septiembre de 2026](https://es.wikiloc.com/rutas-senderismo/sagunto-historico-casco-viejo-senda-ibera-castillo-y-teatro-romano-285934052): las dos vistas desde dentro de la plaza enseñan la gravilla y los paneles, no la cara del muro donde se abren las bocas.
- La panorámica 360 pública de fotos360castellon abierta desde el foso (posición 39.6764877, −0.2821925; ficha sept. 2019 y pie ago. 2018) muestra el paso en pendiente entre dos muros al girar, pero no da una observación fiable de ambos huecos. No se copió ni calcó ninguna imagen.

## Qué se ha modelado

Sólo la cara hacia el foso del primer tramo de `ditchWest`: dos bocas de posición y tamaño aproximados, con jambas, dintel y un retranqueo visual de 28 cm. Esa profundidad no es un dato de obra. No se atribuye función ni se representa un conducto, un paso o un interior oculto. Se conserva la superficie exterior al hueco, la cara opuesta, la coronación, el paso lateral, la rasante y los almacenes. Atlas y Simulador usan el mismo módulo. No se ha actualizado el Site.

## Comprobaciones

El tramo existente de referencia mide 14,53 m en la maqueta. En WebKit, aislé la Ciudadela con el relieve real del repositorio y ejecuté tanto su módulo del Atlas como las funciones equivalentes del worker del Simulador. Posiciones, colores y piezas coinciden a cada nivel de detalle. Se probaron 320 rayos por ambas caras: 27 alcanzaron el retranqueo previsto y 293 conservaron la respuesta anterior. Se mantuvieron intactos los otros doce grupos de caras de la Ciudadela, sus contornos y piezas. La comparativa de los dos renderizados posteriores coincide píxel a píxel en ese encuadre. En el panel real de ambas galerías se abrieron los enlaces y la imagen se decodificó a 1072 × 724; se comprobó el cambio a otra parada y vuelta a Dos de Mayo a 390 y 1040 px. Son pruebas focalizadas, no una revisión del Site ni un levantamiento de los huecos.

## Qué se veía en la visita publicada en octubre de 2017

La [vista alta de Cerca de las Estrellas](https://s2.wklcdn.com/image_31/943818/20041943/12562835.700x525.jpg), en la [ruta del 2 de octubre de 2017](https://es.wikiloc.com/rutas-a-pie/sagunto-castillo-teatro-romano-y-centro-historico-20041921), muestra en una misma toma los cinco almacenes del fondo, la abertura por donde pasa el camino y las dos bocas bajas del paño a la izquierda según se mira desde Ciudadela. El JPEG no conserva fecha de captura independiente. La perspectiva es más frontal que en la foto 90 de Ricsol: al rectificar aproximadamente la cara completa, los centros se leen alrededor del **21 % y 75 %** del paño desde el encuentro con el lienzo sur. Variar cuatro píxeles los puntos de los bordes da aproximadamente 19–24 % y 72–77 % en esa prueba. Son fracciones de la cara visible, no de un levantamiento ni de un tramo de la malla, y el pie irregular hace variar el encuadre. Confirman la separación general de las dos bocas, no justifican moverlas ni cambiar su luz.

A la **derecha del hueco del camino**, al pie del paño opuesto, se ve otra pieza pequeña y baja: una masa clara dentro de un contorno oscuro. Se reconoce también en la [foto 90 de Ricsol](https://castillosricsol.es/wp-content/uploads/2022/03/sagunto-90.jpg), en la misma relación con el canto del muro. No está en el paño de las dos bocas. En la [panorámica alta de enero de 2024](https://www.google.com/maps/@?api=1&map_action=pano&pano=CIHM0ogKEICAgICNguLGpAE&heading=293&pitch=-25&fov=35), el paso y las dos bocas se distinguen, pero la hierba y el ángulo impiden resolver esa pieza. No se puede afirmar que sea un tercer vano, que atraviese la fábrica o que se conserve hoy con el mismo aspecto. Se documenta por separado, sin añadir un hueco, cambiar el paso ni tocar el Site. Las fotografías originales sólo se enlazan.

## La separación del foso antes del firme actual

La [comparativa fotográfica de Murbiter, publicada el 13 de enero de 2015](https://castillodesagunto.blogspot.com/2015/01/el-castillo-ayer-y-hoy-ii.html), contiene dos vistas complementarias bajo «Vistas del recinto del Dos de Mayo desde la ciudadela»:

- La postal antigua n.º 9, sin fecha de toma verificada, muestra las dos bocas a ras de suelo en el **mismo paño transversal**. El paño termina a la derecha antes del otro muro. La foto en color de la comparativa vuelve a mostrar ese final y la franja de paso, ya con el suelo parcialmente tapado por chumberas. Sólo se ve con claridad una boca. La persistencia del límite del paño es anterior al firme claro actual; no se puede deducir de estas fotos la luz exacta de las bocas ni la forma de la pieza al pie del paño opuesto.
- La pareja tomada de lado, mirando desde Ciudadela hacia el extremo oeste, distingue la roca expuesta bajo el lienzo sur de la fábrica vertical que cambia de dirección hacia Dos de Mayo. También deja la escalera pegada al lienzo norte fuera del eje del paso, como se aprecia en la segunda pareja. No se usa el escarpe como altura de muro, ni la escalera como parte de la senda.

La comparación es histórica: las imágenes no tienen la misma posición de cámara y no se usan como alzados métricos. No hace falta alargar el paño ni convertir el paso en una escalera. Geometría, navegación y Site sin cambios; las imágenes se consultan en origen.

