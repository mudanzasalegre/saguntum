# Conservación de la revisión v95

El commit `2b7783e15f58bfb3a1d4a3e2c4add6082ae7ed20` une la cabecera de `main` (`9a5ceaed`) y `sagunto-miniatura-recopilacion` (`1e364407`). Los 145 y 94 commits propios de cada lado conservan su autoría. Las correcciones siguientes aplican al motor actual las observaciones que seguían como propuestas dentro de los [cinco archivos históricos](../../docs/sagunto-miniatura/checkpoints/).

## Alcance

El [inventario de las 79 propuestas](report/propuestas.csv) recoge el estado **antes** de aplicar los cambios. La [comparación de fragmentos](report/hunks.csv) identifica solapes, con los nombres de archivos antiguos. Los ZIP son fuentes de consulta. Los módulos de ejecución están separados por calle, detalle fino y vista aérea. Se conservan las versiones actuales del sistema de coordenadas, la carga por sectores, los materiales y los trabajadores.

- En 24 cuerpos de Sagunto y 42 del Puerto, las referencias catastrales del [registro de prioridad](report/prioridad.json) prevalecen frente al ajuste automático de cubierta. Hay 11 ajustes locales de cubierta y 4 correspondientes a la vista aérea. Las [lecturas de geometría](report/lecturas-guardadas.json) permiten comprobar que una modificación del inventario de partida no se aplique a una parcela distinta.
- Escola 13, Luis Cendoya 49, Llibertat 28 y el árbol 17 de la Glorieta conservan la revisión posterior. Se consolidan las aportaciones 11 y 49, y las 27, 28, 50 y 51. El resalte del portal mantiene su propiedad y la franja de zócalo tiene un valor independiente en WebGL y WebGPU.
- Los ajustes de los árboles de Chabret y de la Glorieta, el banco de Independencia y el alumbrado se contrastan con el suelo construido. Las propuestas 19 y 29–31 siguen teniendo incertidumbre documental sobre su vigencia en la calle.
- En Conqueridor, Quartell y Terol se comprueban las alturas de las marcas y la recuperación de la representación anterior si faltan datos. En el entorno de la plaza se suprimen solo los bordillos sintéticos duplicados. En la variante clásica de Terol hay una junta pequeña en las bandas 2 y 3. La prueba conserva también las capas existentes de Capità Pallarés.

## Verificación

Desde la raíz, con Node 26 y el historial de Git disponible, se pueden ejecutar las cuatro pruebas por separado. Los informes derivados se escriben en `research/qa-archived-surveys/`. Las pruebas comparativas cargan del commit de integración solo los tres constructores de referencia. Los mapas y las dependencias se leen de la edición en prueba.

```sh
node research/archived-surveys/qa/surveys.mjs
node research/archived-surveys/qa/avenues.mjs
node research/archived-surveys/qa/environment.mjs
node research/archived-surveys/qa/crossings.mjs
```

El primer contraste comprobó 136 mallas modificadas y 18.267 filas vecinas. Los demás comprueban cobertura, mobiliario, contacto, continuidad de paso y propiedad de los lotes. La coincidencia entre versiones de un buffer permite detectar regresiones, pero por sí sola no certifica el estado físico de una fachada.
