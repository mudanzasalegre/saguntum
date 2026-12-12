# Castillo · el borde de la rampa de San Fernando hacia la Ciudadela

El borde alto de la rampa se distingue de la mampostería oscura que la sostiene. Se aclaran únicamente las caras superiores que ya estaban en el modelo; se conservan barandilla, anchos y pendientes. El tono se interpreta: la fotografía no permite identificar la piedra ni probar que el acabado sea idéntico en todo el recorrido.

![Comparación del borde de la rampa, antes y después](visita16-san-fernando-borde-rampa.webp)

*Prueba WebGL aislada con luz y cámara fijas, terreno de ensayo y colores de comparación. No representa el relieve real ni es una captura del Site público.*

## Dos superficies, dos referencias

- [La rampa de la Ciudadela · Ricsol, vista 74](https://castillosricsol.es/wp-content/uploads/2022/03/sagunto-74.jpg): el borde, claro, se ve bajo la barandilla y por encima del pie oscuro. La fecha exacta de la toma no consta. La [nota del Ministerio de Cultura de 2016](https://www.cultura.gob.es/actualidad/2016/02/20160224-sagunto.html) sitúa la intervención en el oeste de la plaza junto a una de las rampas hacia la Ciudadela; no da cotas ni describe el acabado que se conserva hoy.
- En la plaza, no en esa rampa, [Frank Rutas Senderismo, 4 de noviembre de 2025](https://s1.wklcdn.com/image_331/9933817/238883430/142115890.400x300.jpg) muestra grava gris con bordes oscuros junto a la placa. [SANTINEBOT, ruta publicada el 15 de septiembre de 2026](https://s2.wklcdn.com/image_78/2344234/285934066/165344522.700x525.jpg) muestra el firme junto a restos bajos. Las dos referencias se añaden a la parada de San Fernando como enlaces, no como imágenes republicadas. El ancho, la rasante y la continuidad de sus bordes quedan por contrastar con cartografía coetánea. No se traslada ese acabado a la rampa.

## Comprobaciones

- Se comparó el componente de San Fernando en Atlas y el constructor correspondiente del Simulador dentro de un Worker. Con dos orígenes y en detalle completo y reducido se mantienen las posiciones de los 16.958/11.580 triángulos. Sólo cambian material y tono de 76 caras superiores; 1.380 triángulos de barandilla y perfiles de la rampa permanecen iguales. No se incorporan bordillos, zonas transitables ni mallas nuevas.
- Tres enlaces verificados en ambos paneles, a 390 y 980 px: 12 comprobaciones. Se conserva el orden de las 25 paradas. Es una prueba de componente, no una prueba integral del Site ni un certificado de acceso presencial.
