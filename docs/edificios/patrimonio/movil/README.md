# SAGUNTUM · Zoom libre en el teléfono

[Abrir el Atlas](https://saguntum-atlas-3d.monmode.chatgpt.site/#atlas) · [Comparativa en ordenador](../README.md) · [Probar el Simulador](https://saguntum-atlas-3d.monmode.chatgpt.site/#simulador)

Cada par usa la misma cámara en la vista regional, antes de elegir una visita. Las capturas son de Chromium con pantalla táctil emulada de 844 × 390 píxeles, en horizontal y con los controles ocultos. Proceden del entorno local antes y después del cambio en la representación de exteriores. Pulsa una imagen para verla a tamaño completo.

| Lugar | Antes | Ahora |
| --- | --- | --- |
| Santa María | ![Bloque de viviendas en el solar de la iglesia](sagunto-santa-antes.jpg) | ![Portada, campanario y capillas](sagunto-santa-ahora.jpg) |
| La Glorieta | ![Grandes triángulos ocupan la plaza](sagunto-glorieta-antes.jpg) | ![Paseos, jardines, palmeras y pabellones](sagunto-glorieta-ahora.jpg) |
| Calvario | ![Cubo en la parte alta de la ladera](sagunto-calvario-antes.jpg) | ![Ermita de la Soledad y recorrido con muros y cipreses](sagunto-calvario-ahora.jpg) |
| Alto Horno | ![Volumen gris en punta](puerto-horno-antes.jpg) | ![Estructura metálica y plataformas](puerto-horno-ahora.jpg) |
| Begoña | ![Superficies deformadas junto a la iglesia](puerto-begona-antes.jpg) | ![Iglesia y cubiertas vecinas](puerto-begona-ahora.jpg) |
| Economato | ![Triángulo sobre la manzana y paredes abiertas](puerto-economato-antes.jpg) | ![Volúmenes y tejados de las naves](puerto-economato-ahora.jpg) |
| Gerencia | ![Piezas aisladas entre los árboles](puerto-gerencia-antes.jpg) | ![Conjunto de edificios y jardines](puerto-gerencia-ahora.jpg) |

## El suelo y los restos arqueológicos

En la vista libre de Sagunto, la calle tapaba parte de las excavaciones. Además, el inventario contaba el muro de Diana al cargar la Casa dels Berenguer aunque el muro tenía un modelo independiente. Las cuatro parejas siguientes proceden del sitio publicado en las versiones 78 y 79. Se mantiene la cámara regional, sin abrir la ficha.

| Lugar | Versión 78 | Versión 79 |
| --- | --- | --- |
| [Muro de Diana](https://saguntum-atlas-3d.monmode.chatgpt.site/#diana) | ![Patio sin muro](diana-78.jpg) | ![Sillares, patio y barandilla](diana-79.jpg) |
| [Puerta del Circo](https://saguntum-atlas-3d.monmode.chatgpt.site/#circo) | ![La calle cubre parte del recinto](circo-78.jpg) | ![Puerta, recinto excavado, aceras y árboles](circo-79.jpg) |
| [Plaza del Fórum](https://saguntum-atlas-3d.monmode.chatgpt.site/#forum-plaza) | ![El terreno atraviesa la plaza](forum-plaza-78.jpg) | ![Recorrido, jardines y pavimentos a distintos niveles](forum-plaza-79.jpg) |
| [Necrópolis](https://saguntum-atlas-3d.monmode.chatgpt.site/#necropolis) | ![La ladera oculta las fosas](necropolis-78.jpg) | ![Las fosas quedan visibles en la ladera](necropolis-79.jpg) |

El Atlas recorta el terreno cuando ya tiene el modelo que va a ocupar el hueco. En la Necrópolis se conservan dos recintos, el cementerio y los hipogeos. El Pòrtic y la Domus conservan sus edificios de superficie. Para ver su interior hay que entrar en la visita.

La [prueba de visibilidad](../../../../research/test-phone-excavations.mjs) comprueba el muro desde el patio y traza 576 rayos a través de los cuatro recortes para detectar si los vuelve a cubrir el terreno o el pavimento. La [prueba de zoom libre](../../../../research/mobile-atlas/free-zoom.mjs) permite repetir las capturas en los 37 lugares.

## Qué se dibuja

El Atlas de teléfono conserva el modelo interactivo al abrir una visita. Al explorar sin entrar, mantiene los exteriores de los otros lugares. Para 26 de ellos se han calculado versiones reducidas a partir de las piezas de los propios modelos del Atlas. El Castillo tiene su propia malla. La Glorieta comparte el jardín, el monumento a Romeu, la fuente y el control del arbolado con su visita. La capa urbana descarta las partes de parcela que ya ha dibujado un modelo. Los tres lugares del norte de Sagunto se construyen completos.

La [generación de exteriores](../../../../research/regional-buildings/bake-town.mjs) conserva los anclajes y los grupos de materiales. El color de una textura se aproxima por su promedio. Al acercarse en el teléfono se pueden ver menos molduras y texturas que en la visita. La [guía ligera](https://saguntum-atlas-3d.monmode.chatgpt.site/?vista=ligera#atlas) conserva los dibujos pequeños que permiten usarla con un presupuesto de memoria menor.

El Simulador utiliza 13 de estos exteriores al aproximarse a Sagunto y el Puerto, mientras conserva las colisiones y los contornos de las mismas parcelas. Al entrar en una parada usa el modelo de la visita. Pulsa el título de la ficha para plegarla y vuelve a pulsarlo para abrirla. Los números de las paradas quedan en el minimapa durante el encuadre y vuelven a la escena al mover la cámara.

## Cómo comprobarlo

- [Atlas](../../../../research/mobile-atlas/heritage-fidelity.mjs) comprueba las seis vistas regionales y los 37 lugares. Separa el modelo activo de los exteriores de su entorno.
- [Geometría](../../../../research/test-town-overviews.mjs) comprueba las coordenadas, las normales, los triángulos y los pavimentos.
- [Simulador](../../../../research/mobile-atlas/simulator-fidelity.mjs) abre el enlace de cada lugar y entra en su primera parada. Comprueba el nivel de detalle, el encuadre y la ficha plegable.
- [Registro territorial](../../../../research/test-territory-town-overviews.mjs) contrasta las dos rejillas de elevación, comprueba los 13 cambios de geometría y simula una respuesta tardía y un recurso ausente.
