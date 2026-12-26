# Atlas vivo · Integración de la revisión 99

La entrada sigue siendo `#atlas`. Las 37 visitas y sus 579 paradas conservan identificadores y vistas regionales. Para despejar la imagen se puede plegar el minimapa mediante el botón junto a su título y recuperarlo con el icono del mapa. La preferencia queda guardada por visor en el dispositivo si el navegador lo permite. El Atlas y el Simulador retiran el panel de [sectores](../../research/sector-reference/README.md). Sus antiguas direcciones se resuelven desde la entrada y la cartografía sigue disponible como referencia.

## Procedencia

- El merge `2b7783e15f58bfb3a1d4a3e2c4add6082ae7ed20` conserva los 145 commits propios de `main` hasta `9a5ceaed` y los 94 de `sagunto-miniatura-recopilacion` hasta `1e364407`. La revisión de [79 propuestas archivadas](../../research/archived-surveys/README.md) distingue solapes, observaciones históricas y correcciones trasladadas al motor actual.
- Los dos conflictos de datos del Puerto afectaban a diez registros ya incorporados en la base más amplia de `main`. Se mantiene la codificación de coordenadas actual, junto con la separación de fachadas y cubiertas, los modelos aéreos y los trabajadores. El material del zócalo tiene código propio para conservar el acristalamiento y los herrajes.
- Los cambios de Blender entran en la visita detallada. La luz de las capillas de [Santa María](blender-visitas/01-santa-maria/luz-interior.md) y el frente occidental de la [Plaça Major](blender-visitas/02-plaza-mayor/README.md) comparten un único conjunto. Las dos intervenciones se aplican sobre mallas identificadas. Los [editables](../../research/blender/README.md) permanecen fuera del servidor.
- La documentación conserva las discrepancias. El interior de Santa María es una restitución parcial. En la plaza hay incertidumbre en el patio del número 14. Las distancias de los ensayos LiDAR miden cubiertas o superficies visibles dentro de muestras definidas, no la exactitud total de la visita.

## Calle y territorio

El [pavimento de la plaza](entornos/02-placa-major.md), los accesos del templo, el [viario y el arbolado](ciudad/calles-y-arbolado.md), las [tapias](ciudad/cierres.md) y el [canal de la Lonja](ciudad/canal-de-la-lonja.md) se comprueban con ensayos de paso, encuentros y contraste de perfiles. En el área industrial, 76 naves incorporan la pendiente de cubierta y los cambios de cota a las escalas cercana y aérea. [Datos de trabajo](../../research/blender/lidar-cnig.json) y [ensayo](../../research/ciudad/ensayo.py) identifican el material y las pruebas.

## Entrega y comprobación

El [transporte de materiales y modelos](../../research/delivery/README.md) separa las ocho imágenes generales de los ficheros de visita. Cada mejora depende de la verificación del archivo. Si falla una descarga, el visor conserva el modelo incluido. Los [35 documentos comprimidos](../../research/site-pack/README.md) tienen comprobación de contenido al descomprimir.

Para comparar los materiales agrupados y originales se emplea `research/delivery/material-parity.mjs` sobre el mismo fotograma. Para cada perfil se registra la dimensión del búfer, el número de píxeles distintos, los triángulos y la restitución de los materiales al terminar el dibujo. Las medidas de rendimiento con emulación de pantalla se interpretan sobre el equipo que ejecuta la prueba. Para el minimapa, se comprueban puntero, tacto, teclado, recarga y rotación con `research/mobile-atlas/sector-visits.mjs` y `research/delivery/responsive.mjs`.
