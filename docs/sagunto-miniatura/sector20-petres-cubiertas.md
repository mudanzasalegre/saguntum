# Sector 20 · Cubiertas, patios y desniveles entre Petrés, Segart y Mestre

La tanda contrasta un recorte de **310 × 290 m**, E 732615–732925 / N 4395665–4395955 (ETRS89 / UTM 30N). Atraviesa varias manzanas de Petrés y Segart, Gilet y Dos de Maig, y llega a Mestre. De 585 partes intersectadas de la tesela `5_-2`, 338 conservan al menos cinco muestras interiores válidas; 106 no conservan ninguna con un margen mínimo de 1 m. Doce casos con 15 muestras o más y diferencia de al menos 3,8 m se revisaron individualmente en los recortes de las ortofotos. No equivalen a doce errores ni a doce inmuebles.

[Comparativa de las tres ortofotos y las huellas](sector20-petres-ortos.jpg).

## Aplicado en Atlas y Simulador

En tres piezas interiores, el modelo levantaba una caja hasta la cota de la azotea o por encima. La ortofoto ICV 2025 muestra el recuadro interior y el contraste con los planos que lo rodean; la serie PNOA de 2015 y 2021 aporta vistas con direcciones de sombra distintas. El modelo ICV de 2015 da una mediana de 5,7–6,6 m desde el terreno, aunque algunas celdas aún toman el borde alto. La combinación respalda **representar un plano inferior**, no determinar el uso, la profundidad actual, si tiene cubierta ligera o el acabado.

| Pieza (prefijo `cat-` omitido) | Altura original territorial | Mediana ICV; muestras interiores | Plano inferior dibujado |
|---|---:|---:|---:|
| `2960401YJ3926B_part1-0` | 15,2 m | 6,63 m; 16 | 6,6 m |
| `2960401YJ3926B_part22-0` | 20,0 m | 6,24 m; 18 | 6,2 m |
| `2860603YJ3926B_part11-0` | 18,0 m | 5,68 m; 15 | 5,7 m |

Se comparte el mismo ajuste selectivo entre el Atlas, la malla normal y fina del Simulador y su malla aérea de Sagunto. El Atlas obtiene alturas de dos cartografías de fondo: se conserva cada fuente original. Se reutilizan las huellas existentes, sin borrar piezas ni tocar las alturas vecinas, terreno, materiales fotográficos, calles o navegación. Las alturas mostradas son aproximadas y se contabilizan aparte de las mediciones directas. No se convierte ningún recuadro en un patio abierto hasta disponer de alzado o vista oblicua suficientemente reciente.

## No aplicado
[Comprobación posterior de las cotas absolutas de Mestre y Segart](sector20-mestre-segart-cotas.md).

- Sectores de cubierta al lado de estos huecos: hay dos partes de niveles similares cuya sombra sale del polígono en otras fechas, y otras con una mezcla de puntos altos y bajos. No se extiende el cambio a toda la manzana.
- `3061001YJ3936A_part31-0`, cerca de Segart: 8,8 m en el modelo, 2,83 m en ICV 2015; la ortofoto muestra un cuadrado claro contiguo a una cubierta, pero el centro de la malla nacional de 5 m indica unos 10 m. Esa malla puede captar la parte contigua y no prueba una altura nueva. Se conserva.
- `3058406YJ3935G_part2-0`, cerca de Mestre: 2,0 m en tesela territorial, 2,0/5,0 m en los dos fondos Atlas y 7,05 m de mediana ICV. La secuencia aérea identifica la cubierta, pero el lado de acceso está en pendiente y la diferencia de base entre mallas puede explicar parte del desfase. No se sube todo el volumen sin contrastar el alzado.
- Dos partes verdes cerca del corredor oeste y dos terrazas meridionales: en distintos años se confunden con copas, sombra, terraza inferior o cambios de parcela. El cero histórico no prueba que hoy deba borrarse un edificio.
- No se asigna el número de portal más cercano al centro de cada parte; el callejero sitúa los accesos, no las cubiertas interiores. Falta contraste fotográfico a pie para las fachadas de las manzanas.

## Fuentes y repetición

- [ICV, ortofoto RGBI de 2025 de 15 cm](https://datos.gob.es/es/catalogo/a10002983-ortofoto-de-2025-de-la-provincia-de-valencia-en-rgbi-y-de-15-cm-de-resolucion), CC BY. WMS `https://terramapas.icv.gva.es/0202_2025PVAL0015`, capa `2025PVAL0015_RGB`.
- [IGN/CNIG, PNOA histórico](https://www.ign.es/wms/pnoa-historico?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetCapabilities), capas `PNOA2015` y `PNOA2021`, Sistema Cartográfico Nacional, CC BY 4.0. No usar el recorte PNOA2023 para este análisis: la capa no mostró imagen útil en el recorte y la fecha por sí sola no acredita una observación.
- [ICV, superficie de edificaciones normalizada de 1 m](https://terramapas.icv.gva.es/030521_2015PVAL0100_hojas), vuelo 2015, hoja 0668 `030521_MDSnE_2015PVAL0100_25830_01_Hoja_CV50_0668.tif`. Recorte por rangos HTTP, 310 × 290 px. Auditoría: `/usr/bin/python3 research/geospatial/audit_roof_heights.py recorte.tif dist/assets/territory/b/5_-2.json --margin 1`. Para la malla nacional de 5 m, véase [control de terreno](sector20-perfiles.md).
- Las ortofotos se usan aquí para revisar geometría, sin incorporarlas como texturas nuevas. La pasada es parcial: **el sector 20 sigue abierto**.

## Comprobación local

[Comparativa renderizada antes/después](sector20-petres-render.jpg). Cada visor repite su propia cámara y el cambio en píxeles queda acotado al entorno de Petrés. Controles aéreos y a pie en Mestre fuera del área modificada. Las pruebas comparan vértices y cota en las dos cartografías Atlas y en las tres mallas Simulador, conservan los anillos y prueban una parte vecina que debe quedar intacta. Nueve pruebas Node y una prueba de auditoría GDAL, correctas. Estas comprobaciones no acreditan navegación a pie por los recuadros ni calidad en móviles o WebGPU.
