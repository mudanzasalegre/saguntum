# Del Atlas a Blender y vuelta

Este taller conserva el original, la georreferenciación y las fases de cada visita. Trabaja con Blender 4.3.2 y Cycles. El navegador usa los materiales del Atlas y solo descarga cambios de las visitas revisadas. Los editables, las ortofotos de apoyo, las nubes de puntos y las capturas intermedias se quedan fuera del sitio público.

## Preparación

Use Node 24 o posterior con `@napi-rs/canvas@0.1.80`, Blender, Python 3.12 y NumPy. Los cálculos de luz usan además Pillow, SciPy, trimesh, xatlas y embreex. Los estudios territoriales usan laspy, lazrs, shapely y pyproj. El [inventario de descargas](lidar-cnig.json) permite comprobar las teselas de [LiDAR del PNOA, tercera cobertura](https://centrodedescargas.cnig.es/CentroDescargas/lidar-tercera-cobertura). Obra derivada de LiDAR-PNOA-cob3 2022–2025, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.es), [SCNE](https://www.scne.es/). Mantener las atribuciones del Catastro, IGN, ICV y OSM de cada ámbito.

Ejemplo para construir una **base de trabajo**. Esta operación por sí sola no acredita una visita como revisada. Use una carpeta privada nueva para el editable y la revisión, y la ruta completa a Blender en `$bin`. Si el módulo de Canvas está instalado aparte, `SAGUNTUM_CANVAS_ROOT` apunta al directorio padre de su `node_modules`.

```powershell
$work = "$HOME/Documents/Saguntum-Blender/Ensayo"
$raw = "$work/raw"
$tools = "research/blender"
$visit = "plaza-mayor"
node --max-old-space-size=12288 research/blender/native-scene.mjs $visit "$raw/$visit"
& $bin -b --factory-startup --disable-autoexec --python-exit-code 1 -P "$tools/import-native.py" -- "$raw/$visit" "$work/02-base.blend"
```

El extractor usa los constructores originales de Three.js, el terreno y las máscaras de la maqueta. La ficha de la base identifica la revisión y las entradas leídas. Las coordenadas de Blender son metros locales, este, norte y altura, con el origen en EPSG:25830. La conversión al visor intercambia los dos últimos ejes y cambia el signo del norte.

## Controles de cada intervención

1. Contrastar planos, fotos fechadas, perfiles y puntos. Reservar observaciones de control. Documentar dudas y cotas relativas por separado. Conservar las vistas históricas y las paradas existentes.
2. Versionar el editable sin sobrescribir el anterior. Conservar los identificadores de origen de cada malla. Registrar los reemplazos y el propietario de cada elemento nuevo. Comprobar el resultado después de abrirlo otra vez, incluidas las partes que debían permanecer intactas.
3. Renderizar con cámaras comparables en Cycles y revisar en el visor. Validar también las transiciones de escena y los perfiles de baja memoria.
4. Capturar únicamente la escena aprobada y producir el GLB de las partes que cambian. Comprobar glTF 2.0 y el manifiesto. El catálogo rechaza dos sustituciones del mismo objeto durante una misma fase. La geometría original permite cambiar de época o continuar sin conexión al servidor de detalle.

[Visita 01 y entorno](../../docs/sagunto-miniatura/blender-visitas/01-santa-maria/README.md) · [Interior V36](../../docs/sagunto-miniatura/blender-visitas/01-santa-maria/luz-interior.md) · [Visita 02](../../docs/sagunto-miniatura/blender-visitas/02-plaza-mayor/README.md)

Ejemplo de empaquetado con el trabajo conjunto de 01 y 02. La base compartida de la segunda visita reaprovecha las alturas revisadas de la plaza. Cada informe de edición debe corresponder al SHA-256 del editable. El último comando solo se ejecuta tras verificar en el servidor las piezas publicables seleccionadas.

```powershell
& $bin -b --factory-startup --disable-autoexec "$work/02-plaza-mayor-v01.blend" --python-exit-code 1 -P "$tools/snapshot.py" -- "$work/pm02"
python research/blender/visit-web.py "$raw/plaza-mayor" "$work/pm02/02" "$work/modelos" "$work/pm02-qa.json"
python research/blender/catalogue.py "$work/modelos" santa-maria plaza-mayor
node research/blender/check-ensemble.mjs "$work/modelos"
node research/blender/check-ensemble.mjs --remote
```

Para la [entrega web](../delivery/README.md) solo se admite el subconjunto de `modelos/public` descrito por el catálogo vigente. La carpeta completa puede contener ensayos anteriores. Tras cambiar fuentes o datos del visor, regenerar el paquete y el índice de caché según la [guía del sitio](../site-pack/README.md).
