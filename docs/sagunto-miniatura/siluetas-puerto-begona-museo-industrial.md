# Puerto: Begoña y Museo Industrial antes de cargar el detalle

Prueba aislada sobre `4be5b4fc2cabd8576319db19bcc54707439c95cb`. Dos entradas en el registro territorial compartido. **No** modifica el constructor, las puertas, el interior, el suelo de las visitas ni las reservas del Alto Horno y del Pantalán.

## Cómo se identifica cada edificio

- **Begoña.** Se usa el eje documentado en `begona.js`, que ya toma la huella OSM `443618470` y la contrasta con `8338803YJ3983N`. La nave central alta, las naves laterales bajas y las cornisas curvas quedan separadas. El campanario axial con cúpula y cruz conserva tres arcos geométricos en cada cara; se recogen también las dos torrecillas. Detrás se distingue la cubierta de la Casa Abadía del cuerpo parroquial bajo, conservando el entrante. El único volumen genérico que se deja de dibujar es `cat-8338803YJ3983N_part1-0`. La huella tridimensional del constructor cubre el **94,4 %** del polígono: el resto se concentra en la franja perimetral y un saliente delantero que no se justifica como otra cubierta en la ortofoto PNOA versionada. No se convierte la franja, el acceso, la Alameda ni el entrante en obra nueva. Ortofoto de unos 0,9 m/píxel, recuperada el 19/11/2026, no fecha del vuelo. El remate se interpreta a partir del modelo documentado, no de un nuevo levantamiento de alturas.
- **Museo Industrial.** La nave del Almacén de Efectos y Repuestos repite el eje y el contorno del constructor `museo-industrial.js`, aproximadamente 60,67 × 20,22 m, sin sustituirlos por las medidas nominales 70 × 18 m. Se distinguen el tejado metálico a dos aguas, los testeros y el cuerpo de servicio bajo flanqueado por dos cuerpos cuadrados. Las formas simples sobre los testeros no simulan nuevos accesos. Únicamente se ocultan `cat-8335601YJ3983S_part2-0` (nave) y `…part1-0` (anexo). Las parcelas vecinas `8335602` conservan todos sus cuerpos. Cobertura geométrica nave **99,75 %**, anexo **99,41 %**. El depósito ferroviario, la excavación y el vidrio interior sólo los sigue dibujando la visita detallada.

## Verificación CPU, antes de pedir GPU

- **584 + 170 = 754 triángulos**, dos mallas sin texturas, en dos draw calls, sin sombras adicionales. Incremento **7.310 B** en el módulo existente (**2.409 B** comprimidos con gzip). **Cero solicitudes nuevas** después del inventario de partida para crear las formas. No se importan `begona.js` ni `museo-industrial.js` desde este módulo.
- **4.375 muestras idénticas** en `createBuildings.safeToWalk` entre control y candidato; se comprobaron las tres partes visuales y cuatro predios vecinos. Sólo cambian los tres IDs exactos, y sólo en el canal visual. No hay `walkBarriers` ni canales históricos añadidos. Los hashes geométricos, número de mallas y contornos de las tres reservas anteriores (Alto Horno, Castillo y Pantalán) salen idénticos al control.
- Begoña: campanario con los doce rayos abiertos de extremo a extremo y cuatro rayos que tropiezan donde están los machones. Se mantiene vacío el entrante parroquial. Cotas internas del modelo (no medidas nuevas): cumbrera de nave principal ~20,43 m, cruz ~38,35 m. Las dos aguas de la nave industrial, el anexo y las dos torres quedan a las alturas relativas del modelo. Los rayos de techo dan 2.839/2.994, 1.338/1.343 y 2.667/2.667 muestras cubiertas en las piezas de iglesia, anexo y nave, respectivamente.

```sh
node research/mobile-atlas/territorial-silhouettes-puerto.mjs /tmp/atlas-base/dist --before > /tmp/atlas-puerto-base.json
node research/mobile-atlas/territorial-silhouettes-puerto.mjs /tmp/atlas-base/dist --compare /tmp/atlas-puerto-base.json
```

## Validación de los visores

[Comparativa con cámaras idénticas](siluetas-puerto-begona-museo-industrial-comparativa.webp) · [Resultados, trazas y huellas de las capturas](siluetas-puerto-begona-museo-industrial-qa.json).

- **Atlas progresivo y Simulador, WebKit WebGL2 móvil 375 × 664, DPR 3: 20/20 casos 3D más 2/2 en plano.** Prueba independiente A/B de Begoña desde 470 m mirando la Alameda y del Museo Industrial desde 405 m a tres cuartos. Se reconoce el campanario de Begoña y el testero y el tejado del almacén sin seleccionar ningún edificio. En la comprobación de Begoña a 98 m, se retrajo sólo el extremo del alero que se cruzaba con el paramento; se eliminó el punteado de teja sin tocar el entorno, el suelo ni los recorridos. El modelo detallado de cada visita sigue sin cambios.
- **Cambio de visita y vuelta:** 87 muestras repartidas en cuatro secuencias retienen ambas representaciones, sin momentos ausentes ni malla duplicada, y no pasan de un único modelo de detalle residente. El enlace directo de Begoña también conserva su parada en los dos visores 2D sin abrir WebGL.
- **Portada normal** A/B sin peticiones previas al primer fotograma de los modelos o contextos de este lote, ni las tres guías pesadas de Castillo/Teatro. En los encuadres dirigidos de cerca, la precarga previa sigue permitida. Sin errores JS ni activos 404. Esto no es una medición de velocidad ni una prueba de Safari en un iPhone físico.

La comparación se sirve desde una copia aislada de `4be5b4f` de la que se han cotejado los 2.768 archivos de `dist` con el árbol Git. El único cambio de ejecución es el módulo de siluetas; las imágenes y el informe quedan fuera de `dist`.
