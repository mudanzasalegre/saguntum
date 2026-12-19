# Marjal dels Moros · cubeta piloto en Atlas progresivo y Simulador

En el Atlas progresivo y en el Simulador, el mar del escenario territorial se construye a partir del polígono común de la costa. La capa de agua interior V3 sólo se aplica a una cubeta: [OSM 1134806034](https://www.openstreetmap.org/way/1134806034), a unos 410 m al oeste-noroeste del observatorio de l’Estany, medidos hasta el centro de su caja envolvente en el sistema del Atlas. No es l’Estany: allí, como en el resto de las cubetas, el agua se lee en la ortofoto. Se carga como parte de Marjal, tanto en el modelo detallado como en el preparado en segundo plano. Se retira con la visita. No se toca el mar, el terreno, la navegación ni otras visitas.

![En corales, los dos tramos principales del borde que ocultaría el terreno; no son nuevos bajíos ni canales](paisajes-marjal-agua-piloto-contacto.webp)

Mismo contorno, separaciones del carrizal y bandas de suelo entre cubetas contrastados con [PNOA 2021/2024](https://pnoa.ign.es/pnoa-imagen/ortofotos-pnoa-anuales) y [ortofoto ICV 2025 RGB e infrarrojo](https://dadesobertes.gva.es/es/dataset/ortofoto-de-2025-de-la-provincia-de-valencia-en-rgbi-y-de-15-cm-de-resolucion). GetMap 1.1.1, EPSG:4326, BBOX `-0.2628,39.6187,-0.2586,39.6221`, 1050 × 1050. Que se observe agua en esos tres vuelos no demuestra que la altura o la orilla sean fijas.

## Contacto con el terreno sin moverlo

- El polígono conserva la cota editorial de **0,12 m**, que no es una medición de agua, y la triangulación clásica (37 caras). Se deja que el material del terreno oculte la parte que esté por encima. No se adopta el rebaje artificial utilizado para la presentación clásica.
- En la rejilla territorial real, con paso de muestreo 0,5 m, **36.787 celdas interiores** dan un **98,58% de cara visible** y un único componente. No se observan islas de agua separadas en ese muestreo.
- En el contorno, **11,02% de 1.007 muestras** queda oculto por el terreno, concentrado principalmente en el retorno SE y la punta SW. El tramo continuo más largo mide **37,08 m** a lo largo de la orilla; la distancia lateral estimada hasta la lámina visible es **2,41 m de mediana y 5,56 m de máximo**. En el borde visible, la separación entre cara y terreno es como máximo **0,12 m**. Las comprobaciones de navegador descritas más abajo complementan este muestreo.
- La superficie junto a **l'Estany de Puçol**, `osm-1134806026-0`, no se copia en esta prueba: con la cota clásica de 0,88 m, sólo el **22,9%** de 31.894 celdas de 1 m quedaría visible, con una mediana del relieve de 1,00 m. Ajustar el nivel hasta que aparezca simplemente elevaría la lámina sobre la orilla. De las dieciséis láminas interiores clásicas, quince siguen sin superficie 3D territorial. La cubeta intermitente de les Fotges queda fuera.

## De la lámina opaca a una lectura de agua sobre la ortofoto

- V1 quedó descartada: la descomposición del marco afín inclinaba la lámina hasta 0,873–0,892 m frente a la cota editorial de 0,12 m. V2 retuvo la matriz íntegra. En WebKit/WebGL2, el Atlas progresivo y el Simulador mostraron los 37 triángulos exactamente a esa cota, con orillas estables y retirada de geometría/material al volver al panorama.
- V2 también se descartó, esta vez por el material, no por el borde. En el encuadre aéreo, su azul opaco redujo la variación de luminancia de 14,97 a 0,95 en el Atlas progresivo y de 18,78 a 0,96 en el Simulador. Por encima del umbral de diferencia RGB de 10, no hubo cambios fuera del contorno con margen de dos píxeles en aérea y SE; en la punta SO fueron 22 y 21 píxeles de borde respectivamente. Las vueltas aéreas repitieron exactamente la toma de inicio.
- V3 sustituye el material de prueba: conserva la profundidad de oclusión, deja que la foto original se lea a través de la lámina y no escribe profundidad por encima de esa fotografía. Tono pardo verdoso mate, sin reflejos añadidos. El albedo final depende de la iluminación del visor; no intenta reproducir el color del agua de un día concreto.
- La opacidad, como máximo **34%**, se gradúa hacia cero entre **4 y 0,35 m** del borde y donde la ortofoto infrarroja/roja de 2025 presenta mayor contraste de vegetación. Es una máscara editorial local, **no una clasificación, batimetría o estimación de nivel**. En las muestras a menos de 2 m del borde, la media de opacidad es 1,49%. No se añade agua a otras cubetas, no se toma el recorte de color como textura y el mar permanece intacto.

![Ensayo numérico sobre el mismo recorte RGB y mapa de opacidad. No es una captura 3D del candidato.](paisajes-marjal-agua-piloto-tono-cpu.webp)

## Verificación y alcance

`node research/test-marjal-water-pilot.mjs` prueba el marco territorial real, la paridad de la triangulación, la exclusión si el terreno no cumple el contacto o si falta el mapa de transparencia, el límite de opacidad, las UV en metros y la liberación de la textura al retirar la visita. El mapa de 128×128 se genera con `research/prepare-marjal-water-style.py`. Usa el canal IRG indicado arriba, los puntos del contorno que exporta el test en su tercer argumento y los tres vértices (Noroeste, Noreste, Suroeste) del recorte WMS proyectados con `dist/js/territory-coordinates.js`: `project(-.2628,39.6221)`, `project(-.2586,39.6221)`, `project(-.2628,39.6187)`.

### V3 comprobada en WebKit / WebGL2

![Comparación desde el mismo encuadre en los dos visores. La lámina translúcida conserva la lectura del carrizal y las vetas de la ortofoto; la opaca no.](paisajes-marjal-agua-piloto-v3-aereas.webp)

- Recorrido real l’Estany → pasarela → l’Estany, tres encuadres fijos y vuelta a la vista elevada, tanto en el Atlas progresivo como en el Simulador. La toma elevada inicial y su repetición fueron idénticas. Las 37 caras permanecieron horizontales a 0,12 m y se liberaron, junto con su material y textura, al salir al panorama. Sin errores JS, HTTP o pérdida de contexto en los visores.
- El núcleo aéreo conserva aproximadamente tres cuartas partes del contraste de luminancia y más del 70% de la variación fina de la ortofoto. Se distinguieron los claros del carrizal y las vetas en las dos orillas, sin recorte opaco. En la aérea y SE no hubo cambios fuertes fuera de la proyección; en la toma SO, 24 píxeles en el Atlas y 14 en el Simulador de 680.000 quedaron fuera del margen de 2 px, en el horizonte de fondo. No se observó contaminación sobre la senda. [Mediciones de navegador](paisajes-marjal-agua-piloto-v3-qa.json).
- La capa sigue limitada a esa sola cubeta. La cota es editorial, no actual ni medida. Sin validar Safari físico ni WebGPU.
