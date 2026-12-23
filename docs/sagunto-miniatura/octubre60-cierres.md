# Avinguda Nou d’Octubre 60 — tres cierres de planta baja

Corrección del frente del Puerto, sector Barrio Obrero–Gerencia. La fachada genérica del modelo situaba dos ventanas a ambos lados de una puerta central; la documentación muestra otra composición.

## Identificación y fuentes

- RC 8339814YJ3983G, parte 1, e3 [8203.9,1284.8]→[8211.4,1289.7], 8,959 m en planta cartográfica. Portal ICV 704281 y dos linderos fijan el frente, no los anchos individuales.
- [Foto exterior del propio local](https://audiopolo.com/wp-content/uploads/2025/04/Fachada-del-centro-auditivo-AUDIOPOLO-en-Puerto-de-Sagunto.jpg) (ruta editorial abril 2025, no fecha de toma probada) y [observación a pie agosto 2022](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=39.65999444%2C-0.22331179&heading=32&pitch=6&fov=90). El machón claro del noroeste y la junta del sureste con el paño ocre/puerta de madera del nº58 permiten reconocer acceso comercial estrecho al NO, escaparate central ancho con antepecho y portal estrecho claro al SE. No se copiaron imágenes, texturas, publicidad, tonos medidos o geometría de Maps. No se presupone que la actividad comercial continúe hoy.

## Modificación

Sólo en la capa Fine/Near se representan las tres funciones visuales con proporciones interpretativas: entrada noroeste cerrada, escaparate central opaco con antepecho y portal sureste claro y cerrado. Sin interior transparente, marca, acceso transitable, cambios de huella, alturas, cubierta, plantas superiores, vecinos o camino. Street y Overview conservan sus datos anteriores. El marco genérico antiguo sólo se oculta cuando el detalle Fine de esta fila catastral exacta está publicado; vuelve al retirarlo. La primera iteración mostró tres restos del dibujo de dinteles stock sobre los nuevos huecos. La V2 neutraliza solamente esos tres fragmentos del revestimiento hasta la junta existente, sin desplazar superficies ni cambiar las plantas altas.

## Validación

- Base exacta `3ce94eef216bb28f8d61a379393e5056884514e9`, modificaciones acotadas en `territory-building-worker.js`, `territory-facades.js`, `territory-stream.js`. CPU: 3.960 rayos en cierres opacos, Street/Overview y negativos de vecinos/bloques previos exactos (incluidos Casal Santa Anna y Banys 3); 12 contextos de transición, 9 estados publicación/Heritage. V2 añade seis triángulos respecto a V1 al subdividir sólo los tres fragmentos, 375 rayos inferiores y 390 superiores con una superficie por muestra y deriva geométrica <4e−12 m; los demás triángulos no cambian.
- Atlas progresivo y Simulador WebKit en nube, dos poses a 8,6 y 9,2 m de la fachada. En las pruebas de navegación se comprobó la fila Fine exacta activa, se elevó la cámara hasta que salió del detalle y se devolvió a la posición inicial en la misma sesión: indicador local activo → inactivo → activo, los tres cierres aparecen al regresar. Para observar esos estados el arnés de prueba expuso un indicador y reutilizó la función real de restauración de cámara; esos ganchos de prueba no forman parte del producto.
- ROI de frente bajo: A 28.991 píxeles cambiados >8 en ambos visores; B 24.687/24.688. Los píxeles del candidato en el frente son idénticos entre los visores y antes/después de regresar. Los restos de dinteles no aparecen en V2. La vista lejana A es byte-idéntica antes/después; B tiene diferencias de carga de fondo, por lo que no se afirma igualdad del fotograma global. Las tareas de fondo no terminaron (4–6 pendientes); la fila del frente sí se presentó. Las pruebas 2D dieron imágenes idénticas antes/después en ambos modos. No se certifican Classic, Safari físico, WebGPU ni la publicación pública.

![Comparativa desde dos ángulos](octubre60-cierres-visores.webp)
