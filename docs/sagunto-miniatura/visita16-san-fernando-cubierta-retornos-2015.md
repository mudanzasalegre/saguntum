# San Fernando · Qué registró el LiDAR de 2015 en la cubierta sur

En la huella de la [cubierta de cuatro paños](visita16-san-fernando-cubierta-contorno.md), los retornos altos se concentran entre **139,41 y 139,75 m**; mediana **139,55 m** en los 21 primeros retornos clasificados como vegetación baja o media (clases 3 y 4 del archivo). Su posición en la ortofoto y su altura son compatibles con la superficie de la cubierta; el nombre de la clase no demuestra que allí haya vegetación. Los datos no fijan el material ni la altura de cada paño.

![Planta y proyección este-oeste de los nueve pares registrados por el LiDAR en la cubierta sur](visita16-san-fernando-cubierta-retornos-2015.webp)

## Los puntos bajos no son una sección de la escalera

La nube contiene 32 puntos dentro de la huella de 26,49 m² del modelo. Se emparejó cada segundo retorno de esa selección con un primero de idéntico tiempo GPS y fuente, buscando ambos en la ventana original:

- **Seis segundos retornos**, entre **133,36 y 136,61 m**, están clasificados como [ruido bajo (clase 7)](https://www.asprs.org/wp-content/uploads/2010/12/asprs_las_format_v12.pdf#page=8). Todos proceden de una sola pasada (fuente 204), se proyectan entre 0,53 y 1,37 m dentro del contorno y coinciden con primeros retornos entre 139,67 y 139,75 m del mismo pulso. No aparecen puntos de clase 7 fuera de la huella en la ventana examinada de 61 × 42 m. El patrón localizado no permite distinguir un rebote en la cubierta de otras causas, ni convertir esos puntos en cotas de un suelo, un muro o unos peldaños.
- **Tres segundos retornos** de clase terreno (2), a **137,80–138,16 m**, quedan a menos de 0,27 m del borde del contorno. Son compatibles con los 82 puntos de clase terreno de una banda exterior de 3 m, cuya mediana es **138,10 m**. La coincidencia en altura y la proximidad al margen no demuestran que se haya medido el interior.
- Al retirar 35 cm del borde, quedan 22 puntos y **ninguno** está clasificado como terreno. El margen se usa como prueba de sensibilidad a la posición del contorno, no como una estimación del error del instrumento.

La [tabla de los nueve pares](visita16-san-fernando-cubierta-retornos-2015.csv) conserva fuente, tiempo GPS, coordenadas, clases y separaciones. Los trazos de la lámina unen observaciones del mismo pulso; no representan una sección continua. El [contraste de superficies con el vuelo de 2023](visita16-san-fernando-cubierta-contraste-2023.md) sigue siendo válido para el exterior. Sigue faltando una foto o sección inequívoca de lo que hay bajo los paños. No se modifica la maqueta, ni el recorrido, ni la reja.

**Fuentes.** [Nube ICV 2015, tesela 732-4396, EPSG:25830](https://descargas.icv.gva.es/dcd/03_mde/01_lidar/2015_PVAL_0005/01_Nube/01_25830_05_CP_03_IRG_13_LAZ/030101_2015PVAL0005_25830_CP_IRG_732-4396.laz), vuelo PNOA-LiDAR. Ventana E733161–733222 / N4395280–4395322, 2.573 retornos en el recorte, todos de la fuente 204. [ICV, ortofoto verdadera de 2025 de 15 cm](https://datos.gob.es/es/catalogo/a10002983-ortofoto-de-2025-de-la-provincia-de-valencia-en-rgbi-y-de-15-cm-de-resolucion), CC BY 4.0; recorte anotado, no utilizado como textura. Las coordenadas de la huella provienen del contorno ya versionado de la maqueta, no de un replanteo de obra.
