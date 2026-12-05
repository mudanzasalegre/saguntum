# Sector 20 · Pasada de toda la cuadrícula, de la huerta a la ladera

Recorte E 732500–733000 / N 4395500–4396000, ETRS89 / UTM 30N. La [ortofoto de las 25 celdas](sector20-malla-ortofoto.jpg) sirve para comprobar continuidad y cubiertas; no certifica fachadas ni accesos. La revisión de la red coteja todos los ejes ICV de longitud positiva y considera los ejes del modelo sin asignarles nombres por proximidad.

| Zona | Celdas | Observado / pendiente |
|---|---|---|
| Huerta y Palancia | A1–C1, A2–B2, A3 | Cultivos, manchas de arbolado, tramos de ribera y terraplenes. Trazas visibles no equivalen a vías practicables. El cruce occidental se documenta por separado en [Palancia occidental](palancia-occidental.md). |
| Borde norte urbano | D1–E1, C2–E2 | Glorietas, plazas, árboles, cubiertas mixtas y patios del entorno Segart–Emili Llopis–Petrés. Corrección del contorno genérico de la manzana. La foto aérea no distingue uso de patio o de terraza sobre otra planta, ni acredita ventanas. |
| Tejido residencial oeste y centro | B3–D3 | Dos niveles de urbanización entre el borde sur de Gilet y Crist Rei; calles angostas, giros y tramos peatonales. Dibujado el borde pavimentado de Gilet y mantenida la [escalera inferior de Pedres Blaves](sector20-pedres-blaves.md). Quedan alzados residenciales, pavimentos laterales y escalera alta por documentar. |
| Santa Anna y transición al 21 | E3–E4 | Plaza y convento, Plaça del Pi, Hort d’Ais, Mestre, Aqüeducte y Pare Maresme. Evidencias separadas para [Santa Anna](sector20-santa-anna-tanda.md), [cubiertas](hort-ais-cubiertas-1m.md) y [cota de Mestre](sector20-mestre-segart-cotas.md). No abrir el paso de Hort d’Ais sin verificar sus extremos. |
| Ladera | A4–C4, D4 y A5–E5 | Trazado de senderos, bancales, roca y claros; [plataforma y escalera en B4](sector20-ladera-b4.md), contrastadas con relieve y fotos; se conserva el volumen de referencia sin fachada residencial. El portal 213 de B5 no trae nombre de vía y queda sin atribución. No se asigna a la plataforma una función ni se interpreta un sendero como acceso autorizado. |

## Red: medida reproducible, no certificado de acceso

[Tabla de 80 ejes](sector20-contraste-ejes.tsv), 3.075,97 m sumados dentro de la cuadrícula. Hay 2.878,52 m a menos de 4 m de algún eje de la red servida (93,6 % de longitud, no porcentaje de sector completado). Comparación geométrica a 4 m con unión de buffers ANTES de intersectar: evita sumar dos veces un cruce y no interpreta automáticamente un eje cercano como la misma calle. La columna de modo compara estrictamente el campo ICV con el permiso representado; discrepancia no prueba que una calle deba abrirse al tráfico.

Seis ejes dan menos de 65 %: Gilet `11901811` y `11989024` (borde sur); tres peatonales de Crist Rei `12037849`, `12039704` y `12040724` (este último es Pedres Blaves, con arranque ya modelado fuera de la red); y `12066004` de Sants de la Pedra (corto, revisar posición y conexión). En Crist Rei varios ejes rotulados para vehículos coinciden geométricamente con calles de acceso restringido o clasificado distinto en el modelo; se conservan permisos. Si dos aceras no se distinguen en la vista aérea, no se inventan los escalones ni el ancho de las aceras.

## Cambios hechos

- **Gilet:** franja de referencia compartida a lo largo de los ejes ICV `11901811` + `11989024`, 102,36 m, entre el arranque de Pedres Blaves y la intersección oriental del tramo. La foto de 2025 muestra el lado pavimentado al sur de la hilera de coches. La franja de 2,72 m se mantiene separada de las huellas Catastro, se apoya en el terreno y se desvanece en los extremos. No es el ancho medido de un carril, no introduce bordillo ni reproduce las marcas de estacionamiento ni altera el grafo, restricciones, colisiones o accesibilidad.
- **Emili Llopis–Segart:** el contorno genérico OSM `733274711` tenía 3.904,5 m²; de ellos 3.073,9 m² ya representados por piezas Catastro. El contorno original daba un volumen continuo en el Atlas e invadía planos abiertos y patios. Se mantiene la huella catastral existente y se reduce solo el componente OSM visible a 109,4 m² de cubierta rojiza reconocible en 2015, 2021 y 2025, que quedaba fuera del Catastro. Contorno interpretado; no se atribuye altura de levantamiento. El Simulador no tenía la envolvente OSM redundante y conserva sus piezas de origen.
- **Al sur de Emili Llopis:** el volumen OSM `925106557` (28,6 m²) solapaba 27,3 m² de la pieza `cat-3059414YJ3935G_part10-0`; quedaron solo dos tiras menores de 0,7 m² que la ortofoto no distingue como construcción independiente. Se dibuja solo el cuerpo catastral. En los tres casos se conservan los datos originales de Catastro y OSM.

## Fuentes y reproducción

- [ICV, ortofoto de 2025 de 15 cm](https://datos.gob.es/es/catalogo/a10002983-ortofoto-de-2025-de-la-provincia-de-valencia-en-rgbi-y-de-15-cm-de-resolucion), CC BY. [Callejero digital ICV](https://datos.gob.es/es/catalogo/a10002983-callejero-digital-normalizado-de-la-comunitat-valenciana): capa `Callejero.Calles` WFS de `0901_Viarias`. [PNOA histórico](https://www.ign.es/wms/pnoa-historico?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetCapabilities), Sistema Cartográfico Nacional, CC BY 4.0, capas `PNOA2015` y `PNOA2021`.
- Huellas Catastro INSPIRE y OSM, incluyendo [OSM 733274711](https://www.openstreetmap.org/way/733274711). Contraste de 80 ejes reproducible con `/usr/bin/python3 research/geospatial/audit_sector20_axes.py Calles.gpkg` (o GeoJSON EPSG:25830 con las mismas propiedades).

## Comprobación local y estado

[Comparativa renderizada de Segart y Gilet](sector20-segart-gilet-render.jpg). En el Atlas repetimos cámara antes y después en Segart y Gilet; el cambio en píxeles queda en la zona intervenida, donde se ve el patio y la franja. También comprobamos el frente de Segart a pie. El Simulador WebGL2 cargó la franja de 102,37 m y las teselas 20 y 21, sin errores de página en las capturas válidas. Algunos encuadres adicionales con streaming no llegaron a completar la espera; no cuentan como pruebas pasadas. Pasaron 11 pruebas Node; la tabla de 80 ejes se regeneró con los datos del ICV. No es una prueba de todo el recorrido a pie, en móvil ni en WebGPU.

**Sector 20 abierto.** La pasada aérea y de ejes cubre la cuadrícula, pero siguen pendientes tramos peatonales de Crist Rei/Pedres Blaves, el borde sur de ladera y alzados de varias manzanas. El avance de cierre sigue en 0/12. No se toca el Site.
