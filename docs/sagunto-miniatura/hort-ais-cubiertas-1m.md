# Hort d’Ais: cotejo de cubiertas con LiDAR de 1 m

Cruce de los sectores 20/21, no cambio de geometría ni cierre. [Comprobación de Catastro y soportales](sector20-hort-ais.md) · [Límite del MDS de 5 m](sector20-perfiles.md).

![Ortofoto verdadera ICV 2025 y MDSnE ICV 2015. Contornos en la misma cuadrícula; el tono beige continuo del ráster representa cotas cercanas a terreno.](hort-ais-cubiertas-1m.jpg)

El [MDSnE del ICV](https://dadesobertes.gva.es/es/dataset/modelo-digital-de-superficies-normalizado-de-edificaciones-mdsne-de-lidar-de-1-metro-de-re-2015) es un ráster **normalizado** de 2015, paso 1 m, derivado del PNOA, licencia CC BY 4.0. No se le resta de nuevo el MDT. Se leyó la hoja 0668, producto `030521_2015PVAL0100`, por ventana de 115 × 90 m, E 732950–733065 / N 4395810–4395900 en EPSG:25830. Origen verificado (732950, 4395900), píxel (1, −1), NoData −9999. Se excluyen NoData y píxeles que cruzan el contorno o los huecos; el cero válido se mantiene como observación, no como prueba de inexistencia de un forjado.

Los resultados comprenden **158 partes catastrales o cartográficas** en el recorte, 105 con al menos cinco muestras interiores válidas y 16 sin ninguna. La tabla compara el valor de escena con la mediana de 2015, no certifica alturas de edificios actuales.

| Parte de 3160210YJ3936A | Altura en Simulador | Mediana 2015, separación ≥1 m | Resultado |
| --- | ---: | ---: | --- |
| 25, ocho plantas | 21,4 m | 21,57 m (8 muestras; 21,53–21,64) | Concuerda, mantener. |
| 22, ocho plantas | 10,6 m | 21,81 m (7; 21,80–22,03) | Desfase de 11,21 m; verificar primero en un levantamiento reciente o vista oblicua registrable. |
| 15, dos plantas | 20,6 m | 5,94 m (6; 4,06–9,35) | Posible cuerpo bajo que hereda altura de uno vecino. Falta confirmar qué superficie es en el vuelo actual. |
| 35 | 16,0 m | 0,00 m (221; 128 ceros; máximo 15,57) | Patio o paso abierto en parte, con bordes altos. Priorizar segmentación, no sustituir toda la huella por altura cero. |
| 36 | 14,0 m | 1,08 m (350; 151 ceros; máximo 19,59) | Mezcla de patio y cuerpos; el valor agregado no es una altura utilizable. |

La parte 22 se alinea con una franja clara estrecha en la [ortofoto verdadera ICV 2025](https://dadesobertes.gva.es/es/dataset/ortofoto-de-2025-de-la-provincia-de-valencia-en-rgbi-y-de-15-cm-de-resolucion), pero el vuelo no mide altura ni descarta cambios entre 2015 y 2025; no sustituir el valor en los dos visores por una cifra histórica sin resolver esa diferencia. El patrón bajo y alargado de las partes 35 y 36 se distingue de los volúmenes altos en el mapa de 2015 y por una franja sombreada en la ortofoto. Es una pista útil para localizar el patio, **no** prueba de que todo el soportal sea permeable, ni identifica la altura libre o el acceso. Mantener el paso sin cambios.

## Repetición

- [Distribución oficial WFS, hoja 0668](https://terramapas.icv.gva.es/030521_2015PVAL0100_hojas?SERVICE=WFS&VERSION=1.1.0&REQUEST=GetFeature&TYPENAME=ms:distribucion_descargas&BBOX=732990,4395840,733040,4395880,EPSG:25830). El campo `link_tif` da el fichero en el que usar `gdal_translate -projwin 732950 4395900 733065 4395810`. La ortofoto de contraste usa RGB `0202_2025PVAL0015`, no la serie rápida.
- Desde la raíz: `python research/geospatial/audit_roof_heights.py recorte.tif dist/assets/territory/b/5_-2.json dist/assets/territory/b/6_-2.json`. [Tabla completa](hort-ais-cubiertas-1m.tsv). Para el control estricto, añadir `--prefix cat-3160210 --margin 1`: [tabla del bloque](hort-ais-cubiertas-1m-bloque.tsv). Hace falta Python con GDAL/OGR y NumPy. Una prueba local verifica la exclusión de NoData y huecos conservando ceros.
