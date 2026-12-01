# SAGUNTUM — cobertura arquitectónica y evidencia geoespacial

Iteración complementaria a Unreal 1.2.1. La revisión de geometría de referencia de Unreal sigue siendo Atlas v66 (`93bebc9be140d677788af6d2e73a1d5a63e85aea`). Este cambio no altera las mallas, alturas, coordenadas ni ortofotos de v66.

## Materiales web

`architectureScans()` ahora inicializa cuatro capas independientes. Cada una prueba su resolución preferente y después la alternativa. Las capas que sí cargan siguen activas si una falla; las ausentes tienen texeles semánticos neutros, no falsas ventanas. La función `architectureScanStatus()` devuelve estados pending/loaded/fallback y resolución; no se presenta una textura neutra como una fotografía real. Ambos renderizadores comparten los slots. Validar visualmente WebGL2 y WebGPU, escritorio y móvil; las pruebas del cargador son sintéticas y no certifican render.

```sh
node --test research/test-architecture-layer-loader.mjs
python -m unittest discover -s research/geospatial -p test_facade_evidence.py -v
```

## Fuentes geográficas

`research/geospatial/sources.json` es un catálogo de fuentes verificadas documentalmente a 2026-12-01, no evidencia de descargas nuevas. El Atlas y Unreal usan el mismo rectificador offline de fotografías autorizadas. PNOA, Catastro y OSM existentes se conservan; nuevos vuelos, nubes y fotos necesitan adquisición y revisión. Mapillary requiere revisar cobertura local y licencia de cada foto; Google Maps no es una fuente para extracción o reconstrucción offline.

`facade_evidence.py` acepta inventarios con `buildings[].id` (por ejemplo un sector Atlas), un manifiesto con `schema: saguntum-facade-evidence/1` y `photos[]`, un directorio de fotos locales y un directorio de salida independiente. Cada fila exige id, building_id, facade_key, provider, license, attribution, capture_date, image, sha256, quad_px (TL/TR/BR/BL en la imagen orientada por EXIF), facade_width_m, facade_height_m, rights_confirmed y privacy_reviewed. source_url es obligatorio para Mapillary/Wikimedia. Las salidas PNG rectificadas tienen hash y créditos. La revisión de la proyección sobre el paramento sigue siendo obligatoria; no hay asignación automática ni material nuevo aplicado al mundo sin una captura real autorizada. Mantener atribución y compartir derivados bajo la licencia aplicable.

```sh
python research/geospatial/facade_evidence.py --inventory dist/assets/territory/b/7_0.json --manifest /ruta/reviewed-photos.json --image-root /ruta/photos --output /ruta/rectified-pack
```

No publicar automáticamente fotos, matrículas, personas o contenido sin derechos. Priorizar una calle piloto y comparar imágenes, fecha, dimensiones y oclusiones antes de ampliar a toda la ciudad.
