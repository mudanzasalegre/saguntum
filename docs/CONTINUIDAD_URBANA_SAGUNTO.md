# Sagunto · primera pasada de continuidad urbana

Se amplía el caserío lejano del núcleo de Sagunto desde el inventario existente. No se toca la marca, el arranque en Atlas, el catálogo ni los enlaces patrimoniales. La silueta ampliada se usa en el Simulador y el Atlas 3D compatible. En los constructores patrimoniales compartidos por las vistas se refuerza el comportamiento de los materiales de contexto ante descargas incompletas.

## Cambios y evidencia

- `sagunto.bin` pasa de 3.563 a 4.565 en la primera pasada, y a 5.830 partes de edificio en 46 teselas de 500 m. Son piezas simplificadas del Catastro/OSM ya presentes en los sectores de detalle, incluidas partes secundarias y contornos pequeños. No son mil edificios individuales nuevos. En la primera pasada, en `6_-2`, que incluye el corredor Plaza Mayor–Glorieta, el suplemento pasa de 1.015 a 1.235 partes. Los 3.563 IDs anteriores permanecen. Se conservan altura y color de cubierta de origen para todos los IDs.
- Distancia lejana: 182.201 bytes comprimidos en el suplemento. Las otras tres capas binarias no cambian. El detalle original de calle y el límite de sector conservan su propio flujo.
- El fallo de la capa inicial tiene un reintento y puede activar el antiguo panorama. Aunque falle permanentemente, los suplementos de Sagunto, Puerto y municipio mantienen sus cargas independientes. Se registra por separado panorama de respaldo, carga terminada, cobertura completa y paquetes fallidos.
- En el entorno patrimonial, los mapas de color y los de microrrelieve/rugosidad ya no dependen de que ambos archivos descarguen a la vez. No se altera el color de vértice, una foto existente ni las asignaciones de los monumentos.

## Comparación con Unreal

`research/urban-review-checkpoints.json` contiene doce anclas geográficas del inventario original, en EPSG:25830 y el marco local del Atlas. Incluye Plaza Mayor, Palacio Municipal, Glorieta, Santa María, Calvario, Judería, Salvador, Pòrtic, Domus, Circo, Fórum y Necrópolis. El mismo JSON se usa en Unreal. El radio es de inspección, no una delimitación de fachadas ni un camino peatonal certificado.

Recorrer a pie Plaza Mayor, calle Autonomía, Palacio y Glorieta. Comprobar ambos lados del umbral entre caserío de contexto y escena específica. Desde media altura, repetir hacia Calvario, Judería y Salvador. Comparar desde cámaras equivalentes con el render de la base anterior. Buscar edificios que desaparecen, medianeras duplicadas, paramentos planos inesperados, cambios de escala y asfaltos o aceras discontinuos. Repetir en escritorio y móvil. Registrar backend, revisión, cámara y los fallos por ubicación. La comprobación de los datos no certifica el acabado visual, la cobertura integral ni la exactitud de las alturas.

## Reproducción

```bash
python research/territory-aerial-buildings.py --only-package sagunto
node --test research/test-aerial-queue.mjs research/test-sagunto-aerial-coverage.mjs research/test-heritage-context-policy.mjs research/test-architecture-layer-loader.mjs
python -m http.server 8467 --directory dist
```

La regeneración necesita Shapely 2. La verificación comprueba pertenencia al parcelario, ausencia de IDs duplicados con otras capas, conservación de atributos, decodificación con el código de producción y tratamiento de fallos de red simulados. Las nuevas texturas fotográficas no forman parte de esta pasada.

Segunda pasada: se recuperan 1.265 partes estrechas con superficie de al menos 12 m² y altura LiDAR registrada de al menos 9 m. Se conserva cada ID anterior.
