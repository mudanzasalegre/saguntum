# Alto Horno n.º 2 · unión de las diagonales junto al puente inferior

**Visita 22, parada 16. Diagnóstico de forma, no reconstrucción.** En el frente que se ve entre los dos conductos verticales, una X grande reúne sus cuatro diagonales en una cartela casi cuadrada. Está a la altura de la viga del puente grúa inferior. Las ménsulas exteriores que sujetan el voladizo son otras piezas. La maqueta reparte este frente en dos cruces, una por encima del puente y otra por debajo.

## Referencias

- [Commons 05](https://commons.wikimedia.org/wiki/File:Alto_Horno_n2_Puerto_Sagunto_05.jpg), [Commons 07](https://commons.wikimedia.org/wiki/File:Alto_Horno_n2_Puerto_Sagunto_07.jpg) y [Commons 02](https://commons.wikimedia.org/wiki/File:Alto_Horno_n2_Puerto_Sagunto_02.jpg), 2 de junio de 2023. Medidas gráficas en píxeles EXIF orientados, sin rectificación métrica:

| Fuente | Recorte | Centro de la cartela (x, y) | Tramo visible de la cara de la viga junto a ella |
| --- | --- | --- | --- |
| 05 | [1375,1255,1565,1425] | (1488,1358) | x≈1543, y≈1345–1369 |
| 07 | [880,1090,1045,1240] | (970,1162) | x≈1008, y≈1159–1178 |
| 02 | [1600,1810,1760,2070] | (1687,1953) | x≈1739, y≈1944–1970 |

- La [sección 3.2 de la rehabilitación](https://www.contrastapips.com/IHACM/IBP/Port/HORNO-03-2.pdf) distingue el puente grúa inferior (nivel 10, cota de proyecto +42,50) del nivel de mecanismos de campanas (nivel 11, +46,80). No fija las caras o los anclajes de esta X en la perspectiva de las fotos. En la [vista municipal publicada en 2020 desde el interior del puente](https://aytosagunto.es/media/3qyptnu2/83c_altohorno2.jpg) se lee la relación de las vigas desde otro ángulo, pero no se resuelven los extremos de la cruz del frente fotografiado.

## Contraste en la maqueta

Ejecutar `node research/validation-v22/check-horno-lower-bridge-cross.mjs .` (Node 24 y canvas CPU, commit `ed2605a9644520ad0a2d7a19a0057ba187cc1440`). Los componentes de diagonales y estructura principal tienen atributos idénticos en el módulo nativo y el constructor del worker. En seis rayos por nivel se comprueba que las diagonales pasan por x≈0 a y local 40,40 y 44,85; a y=42 sólo se detecta la viga transversal. Son coordenadas del modelo, no son altitudes de la foto ni se modifica el alzado. La prueba es de geometría, sin raster de navegación ni navegador.

No colocar sólo la cartela sobre la viga: se vería separada de las diagonales. Antes de reemplazar las dos cruces, localizar los encuentros con los montantes de referencia arriba y abajo en el mismo frente y una sección o un alzado que permita contrastarlos. Parte de los anclajes bajos queda detrás de la tubería, y los cambios de proyección entre los encuadres no justifican fijar un nivel. No se toca la cara oculta ni se añaden pernos, horarios o accesos. Las fotos sólo se enlazan.
