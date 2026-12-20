# Visita 15 · Control del canto interior del muro alto anterior a la reforma

Diagnóstico del Teatro **antes de la reforma de 1990** sobre `8f31f2a0271a7d6491679b272492b4bf43cf32f3`. No es una corrección de la maqueta ni una reconstrucción romana. Se contrasta el borde de los dos paños largos por encima de los cinco huecos documentados. No son las cabeceras de las escaleras, la interrupción del eje o el anillo exterior.

- **Sección de contraste**: [Antonio Almagro Gorbea, sección C, AA-013_09, RABASF](https://www.academiacolecciones.com/arquitectura/inventario.php?id=AA-013_09), [PDF vectorial](https://www.academiacolecciones.com/arquitectura/pdf/AA-013_09.pdf). Levantamiento publicado en 1979. En la hoja rasterizada a 5.200 × 3.678 px, el eje A/B está en x = 2.589, el punto 0 de la regla en x = 1.714 y el de 30 m en x = 3.027: 43,77 px/m. La línea interior se sigue justo encima de los tres vanos al este y dos al oeste. No se toman como su cota las trazas más altas del fondo (y ≈ 1.310 y 1.335).
- **Contraste fotográfico**: [HJPD, mayo de 1979, CC BY 3.0](https://commons.wikimedia.org/wiki/File:Sagunto-1.jpg) corrobora la lectura del frente suave y la separación visual entre canto interior y fondo. La perspectiva no fija diferencias de altura ni la pendiente transversal. El plano y la foto se enlazan, no se incorporan al repositorio.

## Lectura pareada

Cada distancia es x en proyección de sección, no un arco sobre la pared. Este es x negativo en el modelo, oeste positivo. Las coordenadas de la hoja son (x, y), con y hacia abajo. Se toma la fila con más tinta en ±16 px alrededor de cada estación, y = 1.349…1.366, gris < 130; variar el umbral a 155 y 185 conserva la lectura. Los dos bordes de la hoja y la regla marcan pendientes de fondo diferentes (−0,00079 a −0,00178 px/px); se usa su envolvente como corrección de la inclinación de la reproducción, no como pendiente del Teatro. La columna de la hoja añade ±1 px por lado para lectura de línea. El intervalo es orientativo, no probabilístico ni geodésico.

| Distancia simétrica (m) | Píxel E | Píxel O | Hoja corregida E−O (m), con tolerancia de lectura | Maqueta E−O (m) |
| ---: | :---: | :---: | ---: | ---: |
| 12 | 2064, 1360 | 3114, 1356 | −0,118 a −0,003 | +0,383 |
| 14 | 1976, 1359 | 3202, 1356 | −0,09 a +0,03 | +0,387 |
| 16 | 1889, 1358 | 3289, 1354 | −0,11 a +0,01 | +0,373 |
| 18 | 1801, 1359 | 3377, 1352 | −0,18 a −0,05 | +0,348 |
| 21 | 1670, 1358 | 3508, 1358 | −0,01 a +0,12 | +0,259 |
| 23 | 1582, 1358 | 3596, 1355 | −0,08 a +0,06 | +0,155 |
| 25 | 1495, 1359 | 3683, 1355 | −0,10 a +0,04 | +0,038 |

En cinco estaciones de mayor señal (12, 14, 16, 18 y 21 m), el modelo rebasa el límite superior legible del dibujo en ≈0,14–0,40 m, sin inferir una cota absoluta. En 23 m la discrepancia es menor; 25 m no queda separado del intervalo de lectura. El modelo genera una cresta ondulada provisional aplicada a las dos caras; que el frente documentado sea sensiblemente más parejo no demuestra que su canto trasero siga otra rasante. No se propone inclinar el plano superior ni mover ambos cantos juntos.

## Cómo repetir

Desde el checkout, con Node:

```sh
node research/validation-v49/theatre-historical-crest-profile.mjs
```

Emplea píxeles consignados arriba y 42 rayos verticales desde arriba en la única malla histórica `muro alto · cinco huecos documentados` (1.230 vértices sin indexar). En cada pareja se comprueba la cara superior a 35, 60 y 120 mm hacia dentro del paño desde el borde interior. Entre desplazamientos la diferencia E−O de una estación varía como máximo ≈0,005 m. Es la cávea que importa el conjunto histórico compartido por Atlas y Simulador; los rayos son una comprobación de geometría en CPU, no una prueba de pantalla o navegador.

Para repetir también la lectura del origen, descarga el PDF de la ficha (no se versiona) y pásalo a la misma sonda con Poppler instalado:

```sh
node research/validation-v49/theatre-historical-crest-profile.mjs AA-013_09.pdf
```

La sonda comprueba el SHA-256 del ejemplar medido, los píxeles y la inclinación aproximada de las referencias. No necesita red en ejecución. La siguiente prueba útil sería otra sección transversal o una oblicua registrable que identifique **los dos** cantos en el mismo paño, además de volver a comprobar separadamente el perfil histórico en los dos visores. Sin esa referencia se mantiene la geometría, accesos, cámaras, colisiones y estado actual.
