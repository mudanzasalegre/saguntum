# Canal de la Lonja · playa del Puerto

El canal de la Lonja es el aliviadero de pluviales que atraviesa las dunas desde el paseo. En este tramo se ha modelado la depresión real y el estrechamiento hacia la arena. Las imágenes de años distintos muestran condiciones de humedad y crecimiento vegetal diferentes. El modelo deja libre el cauce y evita fijar una lámina de agua permanente o prolongar la zanja hasta el mar.

## Evidencia contrastada

- La [Demarcación de Costas en Valencia](https://www.miteco.gob.es/es/costas/participacion-publica/46-aut-canal-lonja-puerto-sagunto.html) identifica su función y el ámbito de los trabajos propuestos por el Ayuntamiento de Sagunto.
- El [proyecto de Aigües de Sagunt de abril de 2022](https://www.miteco.gob.es/content/dam/miteco/images/es/_proyecto_basico_compressed_tcm30-540426.pdf#page=12) documenta en las fotografías de las páginas 12 y 13 el inicio del canal, los taludes, el fondo y el estrechamiento. Los planos 3.1 y 3.2 recogen la planta. Las hojas 4.1 a 4.5 presentan 22 perfiles entre los puntos kilométricos 0+000 y 0+103,387.
- La [tesela 739-4394 de LiDAR-PNOA-cob3](https://centrodedescargas.cnig.es/CentroDescargas/detalleArchivo?sec=12600098) contiene las cotas empleadas, tomadas el 1 de agosto de 2023. Créditos a SCNE, IGN y CNIG, [CC BY 4.0](https://www.ign.es/web/ign/portal/politica-datos).
- La [ortofoto verdadera del ICV de 2025, a 15 cm](https://terramapas.icv.gva.es/0202_2025PVAL0015?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&SRS=EPSG%3A25830&BBOX=739218%2C4393510%2C739374%2C4393594&WIDTH=1040&HEIGHT=560&LAYERS=2025PVAL0015_RGB&STYLES=&FORMAT=image%2Fjpeg) permite contrastar los bordes, la franja oscura y la transición final a arena. CC BY 4.0 Generalitat Valenciana. La ortofoto PNOA MA © IGN ya incorporada al Atlas aporta una segunda lectura de la planta, en la hoja 18_2 del mosaico local.

## Ajuste y alcance

En ETRS89 / UTM 30N el arranque estimado está en **739.243,44 E y 4.393.562,67 N**. El extremo del eje de levantamiento está en **739.341,12 E y 4.393.528,81 N**. Los decimales sirven para reproducir el encaje. El proyecto no proporciona un replanteo geodésico de esos dos extremos.

La calibración gráfica usa las cotas impresas de cada perfil y el datum de su recuadro. Para registrar la planta sobre el terreno se han alternado las secciones. Once ajustan la posición y el giro, y las otras once contrastan la altura sin desplazar el datum. En 384 muestras de estas últimas la mediana de la diferencia absoluta es de **9 cm**. La comparación abarca un año de cambios en la duna.

El terreno del modelo se obtiene de la clase 2 del vuelo de 2023 en una rejilla local de 0,625 m. El centro conserva los rasgos medidos y la unión se difumina hacia el relieve general. El área total afectada, incluidos los encuentros, es de unos 2.480 m². Hay 97 grupos representativos de vegetación baja seleccionados con la clase 3 y el contraste espectral. La geometría de cada mata se comparte con la playa del Atlas.

## Comprobación geométrica

Se reservaron 795 retornos de terreno separados por celdas espaciales del ajuste local. Las cifras siguientes son diferencias absolutas medias frente a esos retornos. Cuantifican la representación del vuelo en el modelo. La topografía actual puede variar después de temporales y trabajos de limpieza.

| Muestra | Antes | Con el canal |
| --- | ---: | ---: |
| Consulta directa de terreno | 36,5 cm | 4,0 cm |
| Malla próxima del Simulador | — | 4,4 cm |
| Malla intermedia del Simulador | — | 4,4 cm |
| Malla del Atlas en escritorio | 35,5 cm | 4,1 cm |
| Malla del Atlas en teléfono | 42,5 cm | 4,1 cm |

La prueba compara triángulos, raíces y perímetro de la tesela de 600 m en tres resoluciones. Las celdas exteriores conservan la recta del encuentro con sus vecinas. El sombreado, los materiales y la reducción de vegetación en teléfono siguen la implementación de la playa. El levantamiento no representa una simulación hidráulica ni un inventario actual de vegetación.

## Reproducción

- `node research/ciudad/canal.mjs` prueba la geometría con los archivos del producto y ambas proyecciones.
- Con la nube autorizada ya indexada, `python research/ciudad/lonja.py --fuentes` comprueba las fuentes públicas y reconstruye `lonja.bin`. La prueba adicional `node research/ciudad/canal.mjs --referencia` lee los retornos reservados.
- `node research/ciudad/barrio.mjs lonja` prepara la malla de control a escala real para Blender 4.3.2. Las colecciones de apoyo anterior y de 2023 permanecen separadas.
