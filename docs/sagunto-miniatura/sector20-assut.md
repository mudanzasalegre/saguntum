# Sector 20 · Assut de la Vila (Pedres Blaves)

El azud se distingue como una caída ancha inclinada sobre el cauce seco, no como un puente ni como dos obras separadas por cada marca del mapa. El Atlas usaba un mosaico borroso que borraba el labio y los contrafuertes al acercarse. Esta revisión mejora **la imagen de suelo** en un recorte acotado: no altera cotas, agua, caminos, colisiones ni el terreno del Simulador.

![Ortofotos fechadas y perfiles transversales del azud](sector20-assut-contraste.webp)

## Ubicación, fuentes y límites

- La [foto histórica de Federic Aznar, reproducida por Manuel Civera en ARSE, p. impresa 264](https://www.centroarqueologicosaguntino.es/uploads/descargas/522_011-1%20laxarxahidraulica.pdf#page=16) muestra el labio, la caída inclinada y un contrafuerte en planta. No se usa esa foto como textura ni se deduce que todo el azud visible sea romano. El autor describe losas de caliza dolomítica azul en la parte antigua y [distingue otro azud unos 500 m aguas arriba](https://centroarqueologicosaguntino.es/wp-content/uploads/2018/09/352_010_els_aqueductes.pdf#page=15).
- Las marcas OSM [733336650](https://www.openstreetmap.org/way/733336650) y [4811562525](https://www.openstreetmap.org/node/4811562525) se sitúan en torno a E 732545 / N 4395791 y E 732576 / N 4395787, a unos 31 m. Son puntos de orientación sobre la misma franja, no extremos ni prueba de dos piezas. El recorte abarca E 732500–732650 y N 4395740–4395850, EPSG:25830. La estructura visible continúa fuera del recorte; no se publica una longitud total.
- El labio y la caída se distinguen en PNOA 2015, PNOA 2021 e ICV 2025. En las ortofotos, la senda clara que discurre al sur y sigue hacia la ladera no coincide con la cara del azud. Se conservan como elementos distintos, sin habilitar un cruce.

## Relieve: qué mantiene la maqueta y qué queda pendiente

[Tabla de 196 lecturas](sector20-assut-perfiles.tsv): siete cortes N→S, con paso de 1 m y el MDT ICV 2015 de 1 m (hoja 0668), MDT/MDS IGN 5 m y relieve servido por el Simulador. Es un contraste de mallas, no un levantamiento reciente; valores cercanos de IGN repiten celdas y el MDS puede incluir vegetación.

Ejemplo, E 732602: el MDT ICV pasa de 43,32 m en N 4395801 a 48,42 m en N 4395788. En las mismas posiciones, el relieve servido pasa de 44,05 a 47,30 m. El simulador coincide en la dirección del desnivel, pero suaviza su quiebro. El aumento máximo por paso de metro resulta 0,71 m en ICV y 0,35 m en la escena. No convertir la diferencia en una losa elevada ni fijar como actual el perfil de 2015: queda pendiente cotejar el MDT reciente de 50 cm y medir el pie y el labio sin confundir las aletas o el borde de la senda.

## Ajuste visual y comprobación

![Atlas antes y después y Simulador sin cambios, desde arriba y desde el cauce](sector20-assut-visores.webp)

En Sagunto se aplica el recorte ICV al final de la composición de ortofoto del Atlas. Transición de 10 m de opacidad gradual, sin extender el recorte a otras riberas, forzar agua ni añadir un tablero. Si la imagen no carga, se conserva el mosaico anterior. El Simulador mantiene su PNOA y su relieve. Se repitieron dos cámaras del Atlas antes y después y se comprobó el Simulador con Chromium/WebGL, sin errores de página. Tres pruebas verifican composición, límite y recuperación si falta el recorte; no se certifica una ruta caminable, WebGPU ni móviles.

**Créditos.** Institut Cartogràfic Valencià, [ortofoto RGBI de 2025, 15 cm, CC BY](https://datos.gob.es/es/catalogo/a10002983-ortofoto-de-2025-de-la-provincia-de-valencia-en-rgbi-y-de-15-cm-de-resolucion), WMS `0202_2025PVAL0015`, capa `2025PVAL0015_RGB`, BBOX indicado, 750 × 550 de salida; recortada, degradado alfa y conversión a WebP. IGN/CNIG [PNOA histórico, CC BY 4.0](https://www.ign.es/wms/pnoa-historico?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetCapabilities), `PNOA2015` y `PNOA2021` en la figura, no añadidas como texturas. [Fuentes de elevación](sector20-perfiles.md) y [contexto de cruces occidentales](palancia-occidental.md). Sector 20 abierto.
