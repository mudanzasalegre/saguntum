# Sector 21 · Plaça de l’Hospital y Plaça dels Tarongers

**Contraste inicial, sin cambiar superficies, alturas, colisión ni red.** Se cotejaron los ejes ICV EPSG:25830 con las áreas OSM, la ortofoto ICV 2025 y las líneas que sirve el Simulador. La [tabla inicial](sector21-ejes-vs-red.tsv) registra longitud cercana a la red, no distancia media: `m_a_4m` es cuántos metros del eje están a un máximo de 4 m de algún tramo servido.

| Eje ICV | Longitud | Longitud dentro del recinto OSM | Longitud a ≤4 m de la red servida |
|---|---:|---:|---:|
| Hospital `12027459` | 44,41 m | 37,95 m (85,5 %) | 4,01 m |
| Miguel de Cervantes `12034250` | 50,18 m | 37,78 m (75,3 %) | 10,06 m |

Recintos: [Plaça de l’Hospital, OSM 674644214 v4](https://www.openstreetmap.org/way/674644214), `place=square`; [Plaça Cervantes, OSM 22922651 v13](https://www.openstreetmap.org/way/22922651), `highway=pedestrian` con `area=yes`. Se reproyectaron los vértices antes de intersectar la línea ICV con el polígono. Las áreas ayudan a explicar la diferencia entre red lineal y espacio público; ni la intersección ni la etiqueta acreditan tránsito o accesibilidad.

## Hospital

El eje ICV dibuja una L entre E733260,74/N4395801,18 y E733234,39/N4395782,93, pasando por el interior arbolado al oeste de la diagonal `163568658`. La ortofoto coloca la mayor parte del desajuste en la plaza, no en una manzana edificada. La [vista general de la ruta de diciembre de 2021](https://s1.wklcdn.com/image_43/1302911/90373989/59017984.400x300.jpg) distingue el espacio enlosado, un borde bajo de ladrillo, un árbol con alcorque y una fachada clara al fondo. La [otra vista útil](https://s0.wklcdn.com/image_43/1302911/90373989/59017980.400x300.jpg) identifica la plaza por su rótulo, no el pavimento; la tercera es un primer plano de un gato sobre un coche y se descarta para geometría. No incorporar una calzada en L ni usar los píxeles de las fotos como textura.

En la red, `163568658:0–1` es la diagonal servida, con `foot=true`; la pieza occidental `:2` tiene `foot=false` y `car=false`. La calle al sur y sus conexiones son separadas de la caja de la plaza. Un [desvío festivo histórico](https://aytosagunto.es/es/actualidad/la-delegacion-de-fiestas-informa-de-los-cambios-en-el-sentido-de-circulacion-de-algunas-calles-durante-las-fallas/) relaciona Hospital y Cavallers, pero no acredita acceso motorizado actual ni autoriza a cambiar estas etiquetas. La escalera metálica del [proyecto del CEAM n.º 10](https://www.arquitectacastellon.es/proyectos/reforma-villa-benicassim-2/) corresponde al edificio: no usarla en los pasos de la plaza ni considerar terminada la sustitución. Próxima corrección candidata: separar visualmente el pavimento de plaza y su borde de la línea de circulación, después de registrar sus límites y comprobar el encuentro hacia Cavallers.

## Tarongers

La [redenominación municipal de 2007, p. 57](https://aytosagunto.es/media/czndhfhb/pv070926.pdf#page=57) vincula la antigua Plaça Cervantes con Plaça dels Tarongers. El [IVC identifica el recinto en su programa](https://saguntaescena.ivc.gva.es/program/bailarina-a-la-carta/) como Plaça dels Tarongers, Plaza Mossén Vicent Gil Tamarit. El [pleno de 31 de marzo de 2005, p. 121](https://aytosagunto.es/media/pphlw034/pl050331.pdf#page=121) distingue niveles y señala el borde inferior hacia Cavallers; es una intervención en pleno, no un plano ni una comprobación actual de rampas.

ICV `12034250` marca el lado oeste; el otro eje `12034017` transcurre al este. En la mitad del recinto a N4395685, la malla da 57,20 m (E733313) y 56,95 m (E733324); el MDT ICV de 2015 da 57,21 y 57,13 m en esos mismos puntos. Los extremos del eje oeste dan 59,67 m al sur y 55,00 m al norte en el modelo; 58,92 y 55,05 m en el MDT. Eso distingue el desnivel general, **no** el escalón, ancho ni accesibilidad de cada plataforma. La red de la rama contiene varios registros cortos `steps` al este (`1419209850–53`), no un trazado lineal equivalente al eje oeste. Conservar ambos bordes sin interpolarlos como un único plano y no crear un itinerario duplicado a partir del polígono. Falta una referencia actual que muestre juntos bordes, descansos y conexiones.

**No partir de cero.** La rama ya incluye el área `22922651` en la cartografía y su tratamiento específico en [`santa-maria-public-realm.js`](../../dist/js/santa-maria-public-realm.js): conserva el contorno, distingue cuatro vuelos de escalones y realiza una sustitución única del pavimento. El diseño declara interpretativas las dimensiones y cotas de los peldaños. La comparación de red no prueba que falte esa malla ni justifica otra superpuesta. Validar primero la transición de cada extremo y cualquier diferencia entre visor general y escena cercana.

## Comprobación local en Hospital

A E733256/N4395785, mirando al interior a altura peatonal, ambos visores muestran una superficie en el corredor. En **Atlas** se aprecia terreno ocre genérico sobre buena parte de la plaza elevada visualmente en la foto de 2021; la malla del vial no representa ese espacio. En **Simulador** aparecen losas en primer plano y una mancha oscura de superficie al fondo alrededor del arbolado; se comprobó WebGL2, con tesela de edificios `6_-2` y red `3_-1`. El acabado y el borde contrastan con la toma real. El defecto reproducido es de representación de la plaza, no evidencia de que haya que insertar una calle. Siguiente paso: acotar el pavimento observable sin invadir el vial y registrar el borde de ladrillo antes de añadir altura. Esta comprobación de cámara no certifica que el paso sea transitable.
