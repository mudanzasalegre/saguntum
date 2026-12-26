# Pavimento de Carrer dels Banys (Sagunto)

Revisión B27, sector 21-B. Base de trabajo `952305981b9e12d29a47239da6d09ce027286532`, con el adoquín de Abril y el recorte de Llorente–Dolores ya integrados. Contraste con v91 `135e0abf64cab3ed1169c412b163d8a2b34328e3`.

## Evidencia y alcance

Una observación manual de [Street View desde el nº2 de Banys](https://www.google.com/maps?layer=c&cbll=39.6802709,-0.2797352) (agosto de 2022, última fecha disponible en ese punto) muestra adoquín oscuro continuo en ambas orientaciones; la [ortofoto ICV 2025 de Valencia de 15 cm](https://dadesobertes.gva.es/es/dataset/ortofoto-de-2025-de-la-provincia-de-valencia-en-rgbi-y-de-15-cm-de-resolucion) y la red viaria oficial anclan ambas bocas. Se usa el material de adoquín ya existente como aproximación al aspecto observado; no se copia, descarga ni publica imagen de Google. El tamaño, distribución y tonalidad exacta de las piezas y la vigencia del acabado no están medidos.

Del arco `163568651:0`, 32,647516 m en total, sólo se corrigen 25,7543 m desde el lado de Abril. Los 6,8932 m hacia la conexión de Terol quedan como estaban: el paso de peatones existente `13656764190` y su margen se preservan. La guarda exige los tres vértices exactos, identificador OSM, clase residencial, ancho del modelo 5,5 m y ausencia de surface/offset/deck/puente/túnel. No cambia el eje, anchura, relieve, accesos, aceras, marcas ni circulación. El Atlas clásico tiene otra implementación y no se modifica aquí.

## Validación

CPU sobre 980 arcos y 15 rieles: la variante acumulada se compara con el estado tras Abril y con la base anterior. Sólo Banys cambia respecto al primero; sólo Abril y Banys respecto al anterior. Se conservan exactamente entradas, posiciones, UV e índices, y se rechazan 11 mutaciones de guarda por objetivo. Banys: 28 de 36 triángulos toman slot 4; ocho se mantienen originales. Las cinco rayas del paso de peatones están entre z−825,331 y z−822,569; la primera cara de adoquín nueva empieza en z−820,599, a 1,97 m de las marcas. El control de relieve da 0/5.508 muestras enterradas y un margen mínimo de 16,75 cm respecto de la superficie del modelo, no una cota levantada en obra.

Pruebas de visor local WebKit/WPE y WebGL2; no dispositivo físico iPhone. Mapas 2D antes/después en Atlas y Simulador listos con capturas idénticas y sin errores.

[Comparativa Atlas y Simulador](banys-pavimento-visores.webp).

### Resultado visual del tramo

- Ambos sentidos × Atlas progresivo y Simulador × base/candidato: ocho renders 3D con `ready=true`, `pending=0`, Ayuntamiento y Plaza Mayor cargados, sin errores de página. En sentido desde Abril, 2.166.723 triángulos, 239 llamadas de dibujo, 103 geometrías y 26 texturas; en el contrario, 3.102.714 triángulos, 770 llamadas, 425 geometrías y 58 texturas. Todas esas cifras son idénticas antes y después. Se mantienen 37 visitas, 9.682 m de recorrido y ocho sectores de red.
- Sentido desde Abril: 139.661 píxeles con diferencia máxima por canal >10 en ambos visores; cambio localizado en el firme de x0–799/y281–569. Sentido contrario: 131.865 píxeles en x0–799/y282–569, sin cambios por encima de y250. El adoquín se distingue en ambos sentidos, los bordes de la calzada permanecen.
- Cuatro pruebas 2D listas, capturas idénticas. La comprobación de la reserva de Terol se documenta por separado.

### Control negativo específico del paso de peatones

Se repitió la escena mirando directamente a `13656764190` (ojo `[3297.60,50.8,-819.8]`, objetivo `[3298,49.3,-823.95]`, FOV 70). Atlas y Simulador, A/B con `ready=true`, `pending=0`, Ayuntamiento y Plaza Mayor cargados, sin errores. Se ven las cinco franjas blancas y el paso de la calle perpendicular. Ambas parejas de capturas son **píxel a píxel idénticas**, incluidas las marcas y el asfalto de la reserva. Se conservan 2.018.611 triángulos, 228 llamadas de dibujo, 103 geometrías, 26 texturas y 9.682 m de recorrido en los cuatro casos. En total, 12 renders 3D y 4 pruebas 2D; no se ha tocado el Site público ni main.
