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
