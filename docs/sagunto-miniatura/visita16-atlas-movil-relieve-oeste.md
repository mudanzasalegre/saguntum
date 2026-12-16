# Castillo, visita 16 · El terreno occidental en Atlas móvil

![Antes y después en el Atlas móvil emulado, con dos encuadres iguales](visita16-atlas-movil-relieve-oeste.webp)

En el Atlas móvil, la reducción de detalle dejaba parte de la ladera del Castillo en celdas anchas de terreno. Al suroeste de San Fernando una de esas celdas levantaba el terreno hasta **6,91 m respecto al mismo modelo en escritorio**. No era un desnivel documentado del monumento. El Atlas subdivide ahora las celdas del lado oeste **sólo al abrir la visita del Castillo en móvil**. Conserva los bordes de la cuadrícula que ya usaba, el detalle de la zona oriental y la fuente de elevaciones.

Al reaparecer el terreno bajo la senda baja, también se veía un corte de su pavimento y del faldón genérico que lo apuntalaba. Se ajusta sólo el render de la senda ya dibujada (OSM 523551304) en el entorno inmediato del punto, fundiendo el ajuste con el resto. Se conserva el eje, el ancho, el recorrido de visita y los datos de acceso. No se convierte la senda en un enlace con la puerta ni se abre la cubierta.

| San Fernando, mediciones emparejadas | Móvil anterior | Móvil corregido |
| --- | ---: | ---: |
| Diferencia máxima frente al Atlas de escritorio, 6.076 muestras | 6,91 m | 0,72 m |
| Diferencia cuadrática media frente a escritorio, mismas muestras | 0,88 m | 0,10 m |
| Diferencia cuadrática media frente al MDT de 2015, 2.090 muestras de terreno abierto | 0,52 m | 0,14 m |
| Vértices / triángulos de la malla de terreno móvil | 99.273 / 182.447 | 109.817 / 203.829 |

El filtro de terreno abierto usa concordancia del MDT y MDS ICV (2015, 1 m) en la celda y sus vecinas. Ambos productos son del mismo vuelo; el filtro es orientativo, no un levantamiento independiente. La diferencia de 0,72 m es el máximo **en la ventana de San Fernando**, no una cifra para toda la fortaleza. En otras 24.563 muestras del oeste, la diferencia cuadrática media frente a escritorio baja de 0,73 a 0,29 m. En el entorno del cuello baja de 0,95 a 0,28 m; quedan diferencias puntuales en la pendiente, que no se han usado para reinterpretar la roca. Las 3.950 muestras del control oriental permanecen iguales. Se revisó el paso alto, el Espolón y la cubierta en vistas de control, sin mover sus plantas ni los datos del recorrido. El Simulador conserva su terreno y no se cambia el Atlas de escritorio.

Fuentes: [MDT ICV de 2015](https://dadesobertes.gva.es/dataset/modelo-digital-del-terreno-mdt-de-lidar-de-1-metro-de-resolucion-de-la-provincia-de-valenc-2015) y [MDS ICV de 2015](https://dadesobertes.gva.es/dataset/modelo-digital-de-superficies-mds-de-lidar-de-1-metro-de-resolucion-de-la-provincia-de-val-2015), hoja 0668, Generalitat Valenciana, CC BY. [Contraste de la cubierta y el pie de muralla con CNIG](visita16-san-fernando-cubierta-contraste-2023.md). La prueba se hizo con WebKit emulado a 375 × 812 y en el plano alternativo; no se probó en teléfono físico. No se ha actualizado el Site público.
