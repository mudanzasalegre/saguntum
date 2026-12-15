# Ciudadela · La terraza detrás de los almacenes

![Perfiles del Simulador antes y después, con los impactos en la malla visible](visita16-ciudadela-tras-almacenes.webp)

Al norte de la torre del telégrafo, el suelo de la plataforma alta del Simulador caía hacia el recorte de los dos almacenes abovedados, aunque el terreno del ICV sigue aproximadamente a la misma altura en esa franja. El recorte de los almacenes es intencionado; lo que se corrige es que el mallado de la visita arrastraba ese nivel bajo al terreno de arriba, fuera del recinto cubierto. El ajuste no afecta al escarpe sur ni añade una entrada.

Se usa la altura del terreno local ya comprobada y se subdividen sólo las celdas que la rodean. La corrección se desvanece antes del recorte de los almacenes. Donde no hay corrección, las nuevas subdivisiones mantienen el plano de los triángulos originales. El Atlas y la geometría del Castillo no cambian. Tampoco se añaden cambios al modelo de la torre, a las paradas ni a los recorridos.

### Comprobación

- En cinco impactos verticales sobre la malla visible, a E 733118 entre N 4395374,5 y 4395378,5 (EPSG:25830), el error RMS del Simulador frente al MDT pasa de **3,03 m a 0,31 m**. La altura de paso en el punto sur pasa de 167,66 a 171,06 m; allí el MDT da 171,16 m. No es una cota medida de la cubierta ni debe trasladarse a todo el recinto.
- 6.625 muestras fuera de la zona de ajuste mantienen exactamente la misma altura de paso. En 36 puntos sobre los dos umbrales, el frente y los primeros 3,6 m de las bóvedas, la altura de paso no cambia y la variación máxima en los impactos de la superficie es inferior a 0,1 mm. Los inventarios de mallas del monumento, la torre y las cotas del Atlas coinciden antes y después.
- Comprobadas las entradas a Ciudadela en Atlas y Simulador en WebKit móvil emulado a 375 px y en la vista plana de Chromium. No se ha comprobado en un teléfono físico ni se ha actualizado el Site.

Fuentes y separación de roca, terreno y fábrica en el [contraste del escarpe sur](visita16-ciudadela-escarpe-contraste.md). El tramo alto se contrastó con el [MDT ICV / PNOA / SCNE de 2015, 1 m](https://datos.gob.es/es/catalogo/a10002983-modelo-digital-del-terreno-mdt-de-lidar-de-1-metro-de-resolucion-de-la-provincia-de-valencia-2015) y con las dos ortofotos de esa lámina. Los almacenes se documentan en [Arranque de las bóvedas](visita16-ciudadela-bovedas.md).
