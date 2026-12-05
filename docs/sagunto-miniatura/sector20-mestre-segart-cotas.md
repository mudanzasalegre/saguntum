# Sector 20 · Cota absoluta de dos cubiertas en Mestre y Segart

Se contrastaron las dos piezas pendientes de la [pasada de Petrés](sector20-petres-cubiertas.md). El objetivo era separar una altura baja guardada en la tesela de una cubierta realmente mal situada. **No se cambian geometría ni materiales en esta comprobación.**

## Mestre: no añadir 5 m a la cubierta frente al n.º 27

El portal ICV n.º 27 (E 732896,24 / N 4395698,23) cae sobre el frente de `cat-3058406YJ3935G_part2-0`, cerca del eje `11880647`. El n.º 29 está al oeste, fuera de su huella. Esto ancla la comprobación a la calle, no asigna por sí solo todos los cuerpos interiores al mismo acceso.

| Pieza | Base del Simulador | Altura guardada | Cota nominal en Simulador | Cota mediana ICV 2015 |
|---|---:|---:|---:|---:|
| `3058406YJ3935G_part1-0` | 69,06 m | 3,00 m | 72,06 m | 67,51 m (2 celdas, insuficiente) |
| `3058406YJ3935G_part2-0` | 68,74 m | 2,00 m | 70,74 m | 71,04 m (52 celdas) |
| `3058406YJ3935G_part3-0` | 69,07 m | 2,00 m | 71,07 m | 71,26 m (8 celdas) |
| `3061001YJ3936A_part31-0` (Segart) | 48,57 m | 8,80 m | 57,37 m | 52,18 m (26 celdas) |

La parte 2 de Mestre mide 7,05 m **sobre el terreno histórico de cada celda**, no sobre los 68,74 m de la base de malla. En esa pieza la base matemática de la escena y el terreno ICV mediano difieren unos 4,23 m. La mediana de la suma por celda (71,04 m, intervalo 69,81–71,91 m) queda a 0,30 m de la cubierta nominal de la escena. Aplicar 7,05 m directamente levantaría la cubierta hasta 75,79 m. Esto explica por qué no se modifica, aunque no certifica el alzado hacia la calle. El Atlas usa otro muestreo y dos fuentes de fondo; estos valores nominales corresponden al Simulador, no a una medición de vértices del Atlas.

Las tres [fotos municipales de las obras de 2020](https://aytosagunto.es/es/actualidad/comienzan-las-obras-de-acondicionamiento-y-repavimentacion-de-las-calles-dos-de-mayo-y-mariano-mestre-de-sagunto/) muestran un paso lateral elevado, peldaños, barandilla y distintos niveles de entrada junto a la parte excavada. El [informe ARSE, pp. 193–194 impresas](https://centroarqueologicosaguntino.es/wp-content/uploads/2021/03/9.-art.pablo_perales.pdf#page=3) distingue el lado de los pares y sus propias tomas de los números 28, 22 y 18–16. No se ha asignado una foto municipal al n.º 27 ni se acreditan el acabado de la acera, la posición de cada peldaño o una traza visible del acueducto hoy. Las fotos no se reproducen.

## Segart: diferencia real en la comparación, altura actual no resuelta

La discrepancia es de 5,18 m en cotas absolutas; no se explica por la base del terreno. Sin embargo, la rejilla IGN de 5 m tiene dos centros dentro de la pieza y **ninguna celda íntegramente interior**. Los valores 59 y 54 m recogen, respectivamente, 21,74 y 11,72 m² de la huella de cada píxel de 25 m². El centro de la primera celda queda a 2,08 m del borde, menos que los 3,54 m de media diagonal del píxel. La ortofoto ICV 2025 muestra el recuadro claro pero no permite leer un alzado. Falta una vista oblicua o una superficie más reciente de resolución suficiente; queda abierta, sin trasladar la altura de la pieza contigua.

## Repetición

- Cota de escena: `node research/geospatial/sagunto_mestre_roof_datum.mjs`, sobre los datos del repositorio. Usa las cotas de los vértices, la mediana superior de la huella, la altura guardada y el mínimo de 0,60 m sobre el vértice más alto antes de acabados.
- Cota histórica: sumar por celda el [MDT ICV 2015](https://datos.gob.es/es/catalogo/a10002983-modelo-digital-del-terreno-mdt-de-lidar-de-1-metro-de-resolucion-de-la-provincia-de-valencia-2015) al [MDSnE ICV 2015](https://terramapas.icv.gva.es/030521_2015PVAL0100_hojas), hoja 0668, EPSG:25830, rejilla de 1 m. Excluir las celdas con centro a menos de 1 m de cualquier borde y calcular la mediana de las sumas, no la suma de las medianas.
- Para el IGN de 5 m y las capas de ortofoto, véanse [el control de cotas](sector20-perfiles.md) y [la pasada de cubiertas de Petrés](sector20-petres-cubiertas.md).
