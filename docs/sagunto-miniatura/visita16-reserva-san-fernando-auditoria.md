# Castillo · Auditoría territorial de San Fernando desde Armas (CPU)

**Corte:** 8baee198a5a4d527693f4ac6c0ee60d0078288db. Se comprobaron los 2.775 blobs de dist de una copia aislada. Esta revisión no cambia geometría, imágenes, suelo, rutas, accesos, GitHub ni Site. No se usó GPU. La puerta aquí revisada comunica las plazas de Armas y San Fernando; no es el vano sur cerrado junto a la cubierta de Ciudadela.

## Qué confirma la documentación

La [foto de Enrique Íñiguez Rodríguez de 2009](https://commons.wikimedia.org/wiki/File:Sagunt._Castell._Porta_de_Sant_Ferran.JPG) muestra luz pasante, arco rebajado y rosca de ladrillo. La [vista desde Armas de Mike1979 Russia de 2014](https://commons.wikimedia.org/wiki/File:Castell_de_Sagunt_Porta_de_Sant_Ferran_01.jpg) vincula vano, remate almenado y bastión con garita. La [cara oeste del mismo autor](https://commons.wikimedia.org/wiki/File:Castell_de_Sagunt_Porta_de_Sant_Ferran_02.jpg) permite distinguir el volumen adelantado del bastión del muro perforado. La [vista 47 de RicSol](https://castillosricsol.es/wp-content/uploads/2022/03/sagunto-47.jpg) permite contrastar el conjunto desde Armas, sin fecha de toma establecida. Las fotos Commons de los tres encuadres ya están en el repositorio y no se copian para esta prueba.

El detalle nativo de ambos visores coincide al centímetro en el umbral (136,537 m en esta prueba). Abre 3,05 × 3,47 m en un muro de 1,65 m de fondo, con arranque del arco a 3,08 m y coronación nominal del paño a +8,48 m. Son cotas **interpretativas heredadas del modelo**, no medidas de la fábrica ni prueba del estado actual del paso. El ancla del modelo es E733457,87 / N4395333,11 en ETRS89 / UTM 30N.

## Qué obstruye la vista lejana

De 50 testigos horizontales dentro de la luz nominal, 29 chocan con la reserva simplificada. Todos esos choques corresponden a **dos cajas consecutivas de un mismo lienzo cartográfico**, OSM 82898193. Son su arista 3 (de −0,2780251 / 39,676014 a −0,2780262 / 39,6759438) y la 4 (de ahí a −0,278027 / 39,6759109). En este corte son las instancias 401 y 402; no conviene fijar los índices en el código. Los cortes de ambas terminan, vistos desde Armas, en cotas 137,91 y 139,17 m respectivamente: ciegan la parte inferior y ni siquiera dibujan la fábrica por encima del arco. Los testigos del eje a +1,05 m y +1,80 m chocaron con la reserva en las tres estaciones de Armas (10, 18 y 26 m), pero no con el terreno ni el modelo detallado.

El MDT se eleva sólo **5,3 cm sobre el umbral en el centro**. En 4 de los 50 testigos a altura rasante encuentra suelo en el lado sur de la abertura o más allá hacia San Fernando, no un macizo frente al centro. Ningún testigo de aproximación desde Armas, de los 27 medidos, queda tapado antes de llegar al plano del arco. Es distinto del caso de la puerta exterior de Armas, donde no se propone rebajar el terreno. Dos testigos muy próximos al borde curvo tocan el aparejo de ladrillo del modelo detallado; otro coincide con el firme en un lateral. No son razones para agrandar la abertura.

No se encontró un bloque catastral u OSM duplicado que enmascarar detrás del vano: el único volumen urbano dentro del rectángulo consultado es osm-733215254, cuyo extremo queda a +13,97 m en el eje lateral del vano. No se debe añadir ninguna exclusión visual. Por otra parte, el enlace sur tiene una tercera caja de la **arista 5 del mismo lienzo** que gira hacia el Refectorio. No tapa la abertura y su función no es la de un duplicado. El lienzo 82898189 que arranca del extremo norte también es distinto del paño de la puerta.

## Límite y condición para probar una mejora

Se ha identificado un paño concreto y una abertura defendible para un piloto. **No basta recortar las dos cajas:** eso deja el cielo donde las fotos y el detalle muestran fábrica alta, y un paño pequeño no enlaza con la pared que continúa hacia el giro del Refectorio. El siguiente paso sería un candidato sólo visual: conservar el arco segmental de lado a lado; heredar la extensión del paño nativo (u ≈ −7,82 a +10,16 m), con el bastión saliente al norte legible y el encuentro con el retorno al sur sin doble cara ni pérdida de volumen. No trasladar minucias de aparejo de un alzado al otro ni abrir/interpolar patios, escaleras, el vano sur ni sus accesos.

Condiciones antes de integrar:

- Conservar exactamente los **1.111 anillos** de reserva (a4257652…c46f), la única exclusión de Almenara (osm-733215255), las colisiones, el suelo, las rutas y el detalle. Revalidar también Almenara y el volumen osm-733215254.
- Conservar las piezas de la arista 5 y del lienzo 82898189 salvo que una comparación localizada y ambas caras justifiquen un empalme distinto. Si el bastión situado junto al extremo norte no enlaza con la antigua reserva al retirar sólo las dos cajas, **retener** en vez de simplificar por fuerza.
- Probar cámara de Armas (estación útil E733475,90 / N4395333,44 / 136,68 m), vistas oblicua y opuesta, portada a distancia, transición sin selección y retorno. Tanto Atlas progresivo como Simulador. La estación calculada sólo es una pose de diagnóstico.
- El arco debe permanecer legible sin trasladar el terreno, dar acceso artificial ni inventar un fondo ocupado. Comparar una captura del detalle nativo desde los mismos encuadres. Medir llamadas, triángulos y peticiones iniciales; no cambiar el umbral de carga ni afirmar mejoría de latencia con esta prueba CPU.

El [registro CPU del candidato retenido](visita16-reserva-san-fernando-qa-cpu.json) conserva las sondas de abertura y del empalme. Este banco no valida el render, el estado del paso para visitantes ni la publicación.

## Segunda pasada · La prueba no se integra

Se construyó y midió un candidato **sólo en la copia aislada**. Recupera el vano y el perfil del paño alto, el bastión y la garita. En banco CPU, de 29 rayos falsamente interceptados por la reserva pasa a cero, y mantiene los 4.031 puntos comprobados de colisión, terreno y superficie caminable, los 1.111 anillos, la pieza de Almenara y todos los demás prismas en el mismo orden y con matrices idénticas. Sólo se retiran los dos tramos identificados; la arista 5 y el resto permanecen. El coste local es de 13.492 a 13.748 triángulos del Castillo y de dos a tres llamadas de dibujo; no se adelanta la carga del detalle.

**Motivo para retenerlo:** desde el reverso, el candidato parece una pantalla alta separada del Refectorio. El retorno nativo completa el volumen del paño; en un corte testigo a 4 m al sur y 4 m al oeste del eje de la puerta, el retorno simplificado se queda en 140,52 m y el nativo llega a 144,94 m. La diferencia de 4,42 m describe el desfase entre las dos maquetas; no una cota observada del monumento. La cara oeste de la foto de 2014 muestra que el lienzo alto enlaza con la puerta. Añadir sólo la pantalla no corrige esta continuidad, mientras que reconstruir el retorno completo ya no sería una sustitución acotada a las aristas 3 y 4. Por eso se detiene el código y se conserva la auditoría.

La [lámina CPU](visita16-reserva-san-fernando-matriz-cpu.webp) compara frente, oblicua y reverso con el detalle nativo y una proyección a 1.350 m. A esa distancia aparece la masa del paño; el vano proyecta menos de un píxel CSS en la referencia móvil de 375 píxeles, de modo que no justifica conservar una pantalla falsa. El recorte de lejos está ampliado y no equivale a una captura del Atlas o el Simulador. No se usó GPU ni se desplegó. Una iteración futura con alcance ampliado deberá contrastar el retorno alto y su unión con ambas caras antes de tocarlo.
