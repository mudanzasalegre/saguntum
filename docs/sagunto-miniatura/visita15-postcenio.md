# Teatro · los dos muros del postcenio antes de 1990

Se sustituye el rectángulo genérico de «Ver planta de las cloacas» por una lectura diferenciada del espacio posterior al escenario. El frente del cuerpo escénico y el muro de cierre al norte dejan una franja clara de **3 m**. La línea interior del muro muestra sus retranqueos en poniente. Donde no detallamos la cara, se usa un trazo discontinuo. El círculo y los dos ejes de drenaje quedan en las mismas coordenadas que en la lectura anterior; no se dibujan como zanjas abiertas.

![Antes y después de la lectura en planta](visita15-postcenio-contraste.webp)

## Qué respalda el dibujo

- La [planta 5 de Antonio Almagro, AA-013_06](https://www.academiacolecciones.com/arquitectura/inventario.php?id=AA-013_06) (publicada en 1979, 1:200) diferencia los dos muros y los ejes central y oriental. El tramo resuelto con entrantes es una lectura gráfica aproximada de la parte occidental de esa planta.
- [Hernández Hervás, 1986, pp. 249–252](https://rodrick.uv.es/rest/api/core/bitstreams/9cf42415-05d5-45ff-8e2c-966cf613200f/content#page=7) recoge la luz de 3 m, el cierre de 52,75 m (26,50 al este, 26,25 al oeste), el grueso máximo de 1,50 m, los retranqueos de 0,70 m de grueso y el saliente de 0,50 m de la cloaca central respecto al frente exterior. El ancho nominal de 2 m sitúa el conjunto de la salida; no se interpreta como la luz del arco.
- La [vista longitudinal de Almagro, lámina VII](https://rodrick.uv.es/rest/api/core/bitstreams/aa8a6ab1-f6c7-427f-b60d-fdeab6c172de/content#page=22) y la [vista frontal de Hernández Hervás, lámina I](https://rodrick.uv.es/rest/api/core/bitstreams/9cf42415-05d5-45ff-8e2c-966cf613200f/content#page=8) se pueden contrastar en la parada «Cloaca central». Se conoce el año de publicación, no el día de las tomas. Las imágenes se enlazan, no se incorporan.

Las referencias no dan un perfil completo de la superficie inmediatamente anterior a las obras. La franja es una convención de la planta: no deduce pavimento, cotas, continuidad bajo tierra, altura de bóvedas, ni accesibilidad. No altera el relieve 3D, la geometría del Teatro actual ni los recorridos.

## Comprobaciones

- `node research/validate-theatre-postcenium.mjs`: cotas en planta, posición del marcador, alcance exacto de la franja, retranqueos, rayos de inclusión y exclusión, restauración de la vista, 16 paradas y enlace fotográfico.
- Render WebGL aislado a 980 y 390 píxeles: primer plano de los muros y vuelta a la vista anterior. Los dos visores reutilizan el mismo módulo de planta.
- Plantilla real del Atlas y bloque de fuentes del Simulador montados en navegador a 980 y 390 píxeles: SVG alternativo, enlace a la foto de 1986 y cierre del plano al volver a «Actual» en el Atlas. No es una pasada completa del Site público.
