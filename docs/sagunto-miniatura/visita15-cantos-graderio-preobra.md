# Teatro antes de 1990 · cantos del graderío

El canto superior de las gradas del modelo histórico ahora tiene una franja clara discontinua, más lisa que la superficie pisada. El ajuste es de acabado: no cambia el desnivel ni la silueta de una sola grada. El edificio rehabilitado no se modifica.

![El mismo encuadre del modelo antes y después del ajuste de los cantos](visita15-cantos-graderio-preobra.webp)

*Prueba WebGL del componente histórico en luz y cámara fijas. El fondo neutro permite comparar el material; no es una fotografía ni la vista del Site público.*

## Qué muestran las fuentes

- [Almagro, lámina III, vista desde poniente](https://rodrick.uv.es/rest/api/core/bitstreams/aa8a6ab1-f6c7-427f-b60d-fdeab6c172de/content#page=18) y [lámina IV, desde la escena y vista oblicua](https://rodrick.uv.es/rest/api/core/bitstreams/aa8a6ab1-f6c7-427f-b60d-fdeab6c172de/content#page=19), publicadas en 1979. Distinguen el borde de las gradas, las caras gastadas y los huecos altos sobre ellas.
- [García Garrabella y Cía., postal n.º 1](https://www.andreas-praefcke.de/carthalia/europe/e_sagunto_teatroromano.htm), registrada como circulada en 1976. En color se ven claros interrumpidos en el borde y un hueco oscuro cercano al arco de un extremo. La fecha exacta de toma no consta. La vista oblicua no permite etiquetar cada apertura ni su profundidad.
- [Planta 2, AA-013_03](https://www.academiacolecciones.com/arquitectura/inventario.php?id=AA-013_03), [planta 4, AA-013_05](https://www.academiacolecciones.com/arquitectura/inventario.php?id=AA-013_05) y [sección D, AA-013_10](https://www.academiacolecciones.com/arquitectura/inventario.php?id=AA-013_10). Recogen las gradas y huecos en distintas cotas o corte. No se convierte la mancha de una foto en un vano métrico nuevo. Se conservan las aberturas y el corte ya documentados. Tampoco se atribuye una fase o fecha a cada reparación.

Los originales se enlazan, no se redistribuyen. La lámina IV se puede consultar desde las paradas de ima cavea, media cavea y vomitorios. El color y desgaste son interpretativos, no mediciones ni texturas copiadas.

## Comprobaciones

- Atlas y Simulador importan la misma escena histórica. Comparada la escena de 51 mallas en dos orígenes, coinciden posiciones, normales, colores y cámara. El acabado reaprovecha la textura de 512 px: se mantiene idéntica toda la mitad de las caras verticales y se alinea el desgaste superior con el orden real de las gradas, sin reiniciarlo en cortes internos de teselado.
- Conservadas las 6.640 caras del componente de graderío y las UV de los 7.452 vértices de contrapaso. Las 3.952 muestras de rasante de las dos proyecciones dieron idéntico resultado.
- Las tres paradas y sus enlaces de archivo se comprobaron en los dos paneles a 390 y 980 px (12 comprobaciones); el orden y las 16 paradas no cambian. Pruebas de componente, no publicación ni prueba integral del Site. La galería aislada comprobó enlaces, no toda la carga de fotografías existentes.
