# Teatro anterior a 1990 · frente interior del aditus occidental

En el modelo, la coronación del muro de poniente era casi horizontal. Ahora desciende por escalones hacia la grada y deja más alto el extremo exterior del **mismo frente interior**. Se mantiene la cota del umbral, el arco de entrada, el vano superior, la rosca, el fondo neutro del hueco alto y el espesor interpretativo anterior. La prolongación lateral del frente, unos 1,55 m en el modelo, completa la última meseta visible en el alzado. No reconstruye la torre, el muro situado detrás ni el interior del pasaje.

![Comparación del mismo frente antes y después](visita15-aditus-poniente-contraste.webp)

## Referencias

- [Sección C de Antonio Almagro, AA-013_09, 1:200](https://www.academiacolecciones.com/arquitectura/inventario.php?id=AA-013_09). Se leyó la escala gráfica 0–30 m con el eje central A–B como referencia transversal. El frente corregido ocupa aproximadamente x=24,72–35,88 m en el sistema del modelo. Los puntos se simplifican y se redondean para que el dibujo no implique precisión centimétrica ni replanteo topográfico. El fondo no está medido.
- [Almagro, lámina V, foto inferior](https://rodrick.uv.es/rest/api/core/bitstreams/aa8a6ab1-f6c7-427f-b60d-fdeab6c172de/content#page=20): contraste oblicuo de poniente y nuevo enlace en «Laterales de la escena». [Lámina VII, foto superior](https://rodrick.uv.es/rest/api/core/bitstreams/aa8a6ab1-f6c7-427f-b60d-fdeab6c172de/content#page=22): vista occidental hacia la ladera, enlazada en «El conjunto» y en el archivo de «Antes de la reforma». Ambas se publicaron en 1979; no se conoce la fecha exacta de las tomas. Las imágenes se enlazan, no se vuelven a publicar.
- No se extrajo una cota de la perspectiva de las fotos. Tampoco se incorporaron andamios, accesos añadidos ni elementos de fotografías más antiguas con fase sin identificar. Esta es la lectura del estado anterior a las obras integrales, no una restitución romana.

## El remate exterior que aún no muestra la maqueta

En la primera foto de [la excursión de 1978, de Vicent Ferrer Ferrer, publicada por Josep Antoni Vallés](https://fotosantiguesbenitatxell.blogspot.com/2011/12/excursio-sagunt-al-1978.html?m=0), el fondo deja ver un paño más alto por fuera del arco y del pequeño hueco superior. La [sección C de Almagro](https://www.academiacolecciones.com/arquitectura/inventario.php?id=AA-013_09) muestra ese mismo resalte a la derecha del frente. La [planta 3 (AA-013_04, 1:200)](https://www.academiacolecciones.com/arquitectura/inventario.php?id=AA-013_04), junto a la línea C en ese extremo, muestra un retorno del conjunto y varios contornos interiores. No permite identificar qué caras corresponden al remate alto ni dónde apoya, de modo que no se extruye ni se conecta con el pasaje. La fecha corresponde a la excursión; no consta un día de toma. La fotografía y los planos se enlazan, no se reproducen.

## Comprobaciones

`node research/validate-theatre-west-portal.mjs`: 26 rayos arriba y abajo del perfil y 98 al interior de los dos vanos, 16 paradas y enlaces de poniente. Comparación de los dos ensamblajes históricos: 38 de 39 mallas idénticas en posiciones, normales y atributos; solo el frente occidental pasa de 184 a 216 triángulos. La sección D, la planta de las cloacas, la cámara oriental, el terreno y el Teatro actual no cambian. Atlas y Simulador importan el mismo conjunto histórico.

Render WebGL de ese conjunto a 390 y 980 px: 32 triángulos adicionales y mismo número de llamadas. Las plantillas del Atlas y la fototeca del Simulador enlazan la foto en la parada correspondiente; en el Atlas, la vista de conjunto vuelve a «Actual». Es una prueba local del conjunto y sus plantillas, no una pasada integral del Site publicado. No indica un itinerario presencial.
