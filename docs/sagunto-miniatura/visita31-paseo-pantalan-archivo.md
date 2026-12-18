# Paseo del Pantalán · fotografías aéreas de las dos épocas

La primera parada incorpora un encuadre repetido en 1982–1986 y en primavera de 2025. En la parada de la cinta se añaden tres imágenes locales de archivo con el mismo eje y encuadre. Permiten distinguir el tablero industrial continuo, la costa de entonces y los primeros apoyos sobre el agua sin confundirlos con el camino ni con una ruta marítima pública. El modelo histórico sigue usando la costa contemporánea como contexto; no se modificó ningún modelo.

## Procedencia, crédito y reutilización

Recortes del **Institut Cartogràfic Valencià / Generalitat Valenciana**. Los catálogos de datos abiertos publican los cuatro productos con [Creative Commons Attribution](http://www.opendefinition.org/licenses/cc-by). Se conserva la imagen en color o pancromática según el original; la adaptación consiste en rectificar el encuadre al eje local y reducir a WebP de 1440 × 384. Las fuentes y la adaptación figuran también bajo cada imagen en la app.

| Catálogo ICV | Capa en Terramapas ICV | Ventana temporal de la serie | Dónde aparece |
| --- | --- | --- | --- |
| [Vuelo interministerial 1977, 25 cm](https://dadesobertes.gva.es/es/dataset/ortofoto-de-1977-interministerial-de-la-comunitat-valenciana-pancromatica-y-de-25-cm-de-resoluc) | `1977INTM0025_PAN` | 1976–1978 | Cinta |
| [Vuelo nacional 1985, 50 cm](https://dadesobertes.gva.es/es/dataset/ortofoto-de-1985-nacional-de-la-comunitat-valenciana-pancromatica-y-de-50-cm-de-resolucion) | `1985NACI0050_PAN` | 1982–1986 | Conjunto y Cinta |
| [Vuelo de costas 1989, 10 cm](https://dadesobertes.gva.es/es/dataset/ortofoto-de-1989-de-la-costa-de-la-comunitat-valenciana-en-rgb-y-de-10-cm-de-resolucion) | `1989COST0010_RGB` | 1989–1990 | Cinta |
| [Provincia de València 2025, 15 cm](https://dadesobertes.gva.es/es/dataset/ortofoto-de-2025-de-la-provincia-de-valencia-en-rgbi-y-de-15-cm-de-resolucion) | `2025PVAL0015_RGB` | 30/03–24/05/2025 | Conjunto |

Extracción: WMS 1.1.1 EPSG:4326, lon −0.21340…−0.20380 y lat 39.65070…39.65620; rotación al eje local del Pantalán, estaciones −45…555 m y banda transversal −73…87 m. Los nombres de las series no se presentan como fechas exactas del fotograma. La ortofoto documenta la huella y el contexto, no la altura ni si una máquina estaba en funcionamiento.

`node research/validate-costa-paseo-archivo.mjs`: rutas, licencia y dimensiones de las cuatro imágenes, y presencia de fotografías históricas y actuales en la presentación compartida por los visores.
