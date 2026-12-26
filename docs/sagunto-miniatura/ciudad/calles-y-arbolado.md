# Calles y arbolado de Sagunto, el Puerto y Almardà

En la fase de aceras y arbolado la ampliación cubre **986.771 m² de suelo** en 1.391 tramos de 386 nombres de calle distintos. Incluye la calzada, los rebajes, el bordillo y las aceras que pudieron delimitarse con los datos existentes. Se conservan las zonas ya detalladas del Atlas y se excluyen los entornos reservados a las visitas. El [estudio del Puerto](calles-puerto.md) describe la toma de secciones y sus comprobaciones sobre el terreno medido.

La [revisión de tapias y cierres](cierres.md) recorta 4,47 m² junto a la pista de Vent d’Arbonés y conserva los 1.391 tramos. La superficie total ajustada es de 986.766 m².

| Zona | Tramos | Superficie en m² | Pasos pintados | Lugares con rebaje | Alcorques | Copas adicionales |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Puerto | 1.006 | 672.340 | 368 | 283 | 265 | 2.004 |
| Sagunto | 257 | 221.567 | 59 | 48 | 128 | 1.135 |
| Almardà | 128 | 92.863 | 12 | 11 | 56 | 1.219 |

Los redondeos se aplican al final de cada suma. Un paso puede tener un único borde observado. El número de copas se refiere a grupos de vegetación reconstruidos junto al viario. Una copa puede agrupar varias plantas.

## Qué se ha medido

La [tercera cobertura del LiDAR del PNOA](https://centrodedescargas.cnig.es/CentroDescargas/catalogo.do?Serie=LIDA3) proporciona la geometría, los retornos y las bandas de color. En el [manifiesto](../../../research/blender/lidar-cnig.json) figuran los ficheros de 2023, sus enlaces y sus huellas. Se emplean alturas ortométricas y coordenadas ETRS89 / UTM 30N. La referencia vegetal previa es el [modelo de superficies del IGN](https://wcs-mds.idee.es/mds?SERVICE=WCS&REQUEST=GetCapabilities) MDSnV de 2,5 m. LiDAR-PNOA-cob3 2023 / SCNE, MDSnV / IGN, CC BY 4.0. Los límites de las construcciones proceden de la [Dirección General del Catastro](https://www.catastro.hacienda.gob.es/webinspire/index.html) y la red viaria de [OpenStreetMap y sus colaboradores](https://www.openstreetmap.org/copyright), ODbL.

El primer cálculo delimita las aceras y comprueba las copas ya visibles en el visor. Se conservan 57 aberturas. En el segundo se buscan copas de menor anchura o que no quedaron separadas en el modelo de partida.

1. El ajuste toma retornos de suelo de clase 2 en celdas de 2 m. Se descartan extrapolaciones a más de 8 m. Los primeros retornos de vegetación alta, clase 5, proporcionan máximos locales en una malla de 50 cm.
2. Una partición espacial determinista de 65 cm reserva muestras distintas para estimar la copa, aceptar el grupo y comprobar la altura. Se exige dispersión vertical, señal de infrarrojo cercano compatible con vegetación y suficientes ecos múltiples. La muestra de control de altura comparte el suelo de referencia con el ajuste.
3. Se estiman el eje de la agrupación, su radio y el percentil 95 de la altura. El radio visible se limita por las fachadas, las reservas y el carril. Se descartan duplicados y centros sobre calzadas, caminos, viales detallados, vías férreas y áreas de visita. Una copa elevada puede sobresalir hacia el borde de una calle.
4. Si el eje cae en una acera y cabe una abertura, la malla de baldosa se recorta y se inserta tierra. Los 392 centros nuevos en las aceras coinciden con 392 huecos. La anchura cuadrada y la posición del tronco corresponden a una interpretación del espacio disponible. Los datos no determinan la especie ni la dimensión real de cada alcorque.

| Zona | Grupos con muestra de control | Mediana de discrepancia | Percentil 90 |
| --- | ---: | ---: | ---: |
| Puerto | 1.930 | 27 cm | 81 cm |
| Sagunto | 1.091 | 28 cm | 87 cm |
| Almardà | 1.176 | 27 cm | 84 cm |

La discrepancia compara la altura representada con el percentil 90 del grupo reservado cuando tiene al menos cuatro retornos. En 161 agrupaciones faltan retornos de control. El resultado mide la concordancia de dos subconjuntos de la nube. El estado actual de cada ejemplar requiere comprobación de campo.

## Encuentros con la calzada

Los rebajes utilizan la arista de calzada contigua. En la geometría interpretada suben desde 5 mm hasta la cota nominal de acera de 96 mm. La profundidad de transición se acota entre 94 y 143 cm. Un fragmento sin contacto o demasiado estrecho mantiene el resalto previo de 21 mm. Las marcas de paso quedan 3,5 mm sobre el asfalto. La pendiente se interpola en cada triángulo y en cada punto de la máscara de circulación.

En la rejilla de mayor resolución cambiaron 15.016 de las 15.736 muestras de rebaje. En la compacta, 6.712 de 7.028. Una muestra puede conservar el valor de 21 mm en la propia rampa. Los valores restantes del pavimento y la visibilidad quedaron iguales en las cuatro pruebas del Atlas y el Simulador. Estas geometrías sirven para la representación visual. No acreditan la accesibilidad de una ruta.

Las comprobaciones de las 410 celdas no detectaron intersecciones de área con edificios, pavimentos anteriores o reservas. En 12.336,47 m de bordes compartidos suman 3,09 m los intervalos no coincidentes. En ellos permanece el terreno que sustenta ambas celdas. La cuantización centimétrica deja unos 0,24 m² de pintura fuera de la planta del suplemento en el conjunto de las tres zonas.

## Vistas de control de las primeras dos pasadas

Los siguientes encuadres son renders de trabajo de Blender 4.3.2 y Cycles. Comparten mallas de calles y edificios con la versión de escritorio. Los acabados de los huecos interpretan las fórmulas del visor. Las cámaras están a 1,63 m del pavimento, con objetivo de 25 mm y campo horizontal de 71,5°. El recorte de cada modelo termina a unas manzanas de la cámara. Se han dejado sin tráfico y sin mobiliario móvil para inspeccionar las superficies.

![Aceras, desnivel y marcas del paso del carrer del Periodista Azzati](renders/azzati-paso-v01.webp)

El paso de Periodista Azzati se observa desde X 7.894,71 y Z 745,32 hacia X 7.902,34 y Z 725,22. La cámara permite comparar el rebaje con la pintura y el borde lateral.

![Carrer Vent d’Arbonés, cruce con rebaje y arbolado medido](renders/arbones-paso-v01.webp)

En Vent d’Arbonés la cámara parte de X 8.588,05 y Z 96,24 y mira hacia X 8.579,60 y Z 116,00. La vegetación alta queda junto al borde opuesto a las viviendas. Este primer control permite observar el vacío de los cierres de parcela que todavía faltaban en esa fase.

Las dos vistas corresponden a la cámara de cruce, llamada `paso`. La cámara alternativa `calle` avanza 13,5 m. Sus puntos de partida son X 7.899,50 y Z 732,70 en Periodista Azzati y X 8.582,74 y Z 108,65 en Vent d’Arbonés.

## Coste observado

Los pavimentos se cargan por zona. El recorte de cada superficie se efectúa en la propia rejilla de alturas para evitar subdividir todo el interior siguiendo largas diagonales. Se conserva la malla de referencia y se vuelve al triangulador original si el área no coincide dentro de tolerancia. La comparación usa las mismas geometrías de entrada en ambos casos.

| Zona | Triángulos máximos en nueve celdas de escritorio, antes y después | Triángulos máximos en compacto, antes y después |
| --- | ---: | ---: |
| Puerto | 303.453 → 120.708 | 239.131 → 92.651 |
| Sagunto | 228.704 → 84.830 | 178.566 → 67.500 |
| Almardà | 107.287 → 40.974 | 84.627 → 32.474 |

Las cifras corresponden únicamente al pavimento añadido. No incluyen el terreno previo, los edificios ni el resto de la escena. El tiempo de preparación depende del dispositivo. Los ensayos locales de Node verifican el número de triángulos y la coincidencia geométrica. No predicen los fotogramas por segundo del navegador.

Los tres archivos de calles ocupaban 438.868, 113.117 y 60.731 bytes comprimidos en esta fase. Con los cierres incorporados ocupan 440.873, 114.148 y 63.494 bytes. El arbolado ocupa 40.877 bytes y reutiliza las instancias del visor. El presupuesto de detalle por cámara es de 60 o 15 modelos en el Simulador y 48 o 18 en el Atlas, según la densidad. Los cinco puntos de control del Atlas se resolvieron en tres llamadas de dibujo para la vegetación.

## Reproducción

Los módulos se prueban directamente contra los ficheros de distribución, sin descargar datos. La opción de guardado deja cifras y controles en el directorio de pruebas local.

~~~powershell
python research/ciudad/ensayo.py --guardar
foreach ($zona in 'puerto','sagunto','almarda') {
    node research/ciudad/coste-calles.mjs $zona --guardar
}
~~~

Para reconstruir la geometría se necesitan los ficheros locales del inventario y los paquetes Python del proyecto. La primera pasada siempre conserva una copia del pavimento previo al recorte de alcorques. Esto evita que el redondeo de un hueco ya abierto cambie la aceptación de una copa en la repetición.

~~~powershell
python research/ciudad/cnig.py
foreach ($zona in 'puerto','sagunto','almarda') {
    python research/ciudad/vias.py $zona --processes 3
    python research/ciudad/pavimentos.py $zona --rebuild
}
python research/ciudad/copas.py --processes 3
foreach ($zona in 'puerto','sagunto','almarda') {
    python research/ciudad/pavimentos.py $zona --copas
}
python research/ciudad/control-copas.py
~~~

El argumento opcional `--dist` de `copas.py` y de `pavimentos.py --copas` sustituye las copias de distribución. Las órdenes anteriores dejan intactos los datos del visor.
