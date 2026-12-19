# Edificación territorial

La [guía visual](../../docs/edificios/README.md) reúne las comparativas y las fuentes de las 18 vistas. Todos los datos de ejecución se sirven desde `dist/`. La preparación separa una fase de análisis geográfico en Python de la construcción de las mallas en el navegador.

## Cómo leer el inventario

- [coverage.json](coverage.json) describe los recortes del Atlas. [sectors.tsv](sectors.tsv) cruza los recortes con los 430 sectores municipales originales. Sus 504 filas con datos incluyen sectores con geometría exterior sin suficiente superficie para el Simulador.
- [adjoining.json](adjoining.json) cuenta las piezas retenidas en los tres municipios colindantes. La cuadrícula navegable se genera en [sector-index.js](../../dist/js/sector-index.js) después de añadir los 71 sectores nuevos y fusionar diez sectores limítrofes con datos municipales. El destino de la cámara se calcula en el interior de una pieza del sector.
- [overlap.json](overlap.json) registra la proporción ocupada de las huellas complementarias. El visor vuelve a comprobar las coincidencias con las piezas de Catastro visibles para conservar el entorno de los modelos patrimoniales.
- [icv-profiles.json](icv-profiles.json) guarda para cada ajuste adicional el perfil, las muestras y el error absoluto mediano. Las 773 incorporaciones incluyen 656 perfiles a dos aguas y 117 a un agua. El ajuste contrasta la altura, evita los límites de las fachadas, descarta residuos grandes y conserva la altura de referencia. Se limita a geometrías compatibles con el vuelo de 2015.
- [sheets.json](sheets.json) registra los recortes, la extensión UTM, la resolución solicitada al ICV y la suma de comprobación de cada JPEG. Las imágenes se usan bajo CC BY 4.0. El visor solo necesita la lámina local en uso.

Las coordenadas se expresan en metros de ETRS89 / UTM 30N. El eje X corresponde al este menos 730.000 y el eje Z a 4.395.000 menos el norte. La clave de sector es `floor(x/500)_floor(z/500)`. El Atlas usa su proyección local. Se vuelven a registrar los tramos contra cada contorno y se transforman los perfiles al cambiar de proyección.

Los archivos `*-fachadas.bin` de las cinco escenas regionales son JSON con gzip. La versión 2 relaciona cada identificador con el índice de sector, año, uso, tramos, acceso, perfil y exposición. Los tramos separados por `/` corresponden a aristas del anillo exterior. Cada carácter representa una fracción de la arista. Se distinguen frente a vía (`f`), patio (`c`), medianera (`s`) y sin clasificar (`?`). Los dos últimos permanecen ciegos. Un portal estimado solo se coloca en un frente a vía. Se omiten los ceros finales del código de exposición. El perfil expresa la normal en planta, la posición de la cumbrera o `null` para un solo faldón y la pendiente.

## Exteriores en el teléfono

Sirve `dist/` en el puerto 8000 en un entorno con Chromium, Playwright y meshoptimizer 0.25.0. El [generador](bake-town.mjs) obtiene los exteriores de los modelos del proyecto. La opción `--archaeology` actualiza solo Diana, Circo, Fórum y Necrópolis junto con sus recortes. Omítela para recalcular los 26 exteriores y el inventario de parcelas.

```sh
node research/regional-buildings/bake-town.mjs http://127.0.0.1:8000/ --archaeology
node research/regional-buildings/bake-plazas.mjs
node research/test-town-overviews.mjs
node research/test-phone-excavations.mjs
```

El Castillo conserva su sistema de coordenadas SAG1. SAG2 guarda vértices relativos a un anclaje en una cuadrícula de 25 mm. SAG3 usa el mismo esquema con pasos de 1 mm en los tres recintos compactos de Diana, Circo y Fórum. El paso describe la precisión del fichero. Las dimensiones de la recreación siguen siendo interpretativas.

La [prueba de zoom](../mobile-atlas/free-zoom.mjs) mantiene la vista regional sin elegir monumento. Registra las cámaras y las listas de modelos en `free-zoom.json`. Usa directorios de salida distintos para cada versión. Revisa las capturas con la misma pantalla y tarjeta gráfica. Para comprobar solo Sagunto, añade `sagunto` tras el nombre del perfil.

```sh
node research/mobile-atlas/free-zoom.mjs http://127.0.0.1:8000/ ../revision-ordenador desktop
node research/mobile-atlas/free-zoom.mjs http://127.0.0.1:8000/ ../revision-telefono phone
```

## Reproducción

Usa una copia de trabajo aislada desde la raíz, Python 3.11 o posterior con NumPy, Shapely 2, pyproj y rasterio. El directorio de caché debe quedar fuera de `dist/`. Los comandos regeneran los datos de la aplicación. La primera descarga de rasters y GML puede ocupar varios cientos de MB. [sources.py](sources.py) exige que los SHA-256 de los archivos de origen coincidan con el corte. Si el servicio ha rotado una descarga, recupera el archivo histórico o revisa las correspondencias antes de adoptar un corte nuevo.

```sh
python research/regional-buildings/fit_roofs.py ../cache-saguntum
python research/regional-buildings/prepare.py ../cache-saguntum
python research/regional-buildings/adjoining.py
python research/regional-buildings/sectors.py
python research/regional-buildings/overlap.py
python research/regional-buildings/dormida.py
python research/regional-buildings/streets.py
python research/regional-buildings/street-union.py
python research/regional-buildings/sheets.py
python research/territory-aerial-buildings.py
```

La primera orden se puede omitir si se conserva el inventario de ajustes incluido. El recorte de ortofotos depende del WMS del ICV. Revisa los cambios en el inventario después de una nueva descarga. La geometría de calles es visual y no sustituye a la red de navegación.

La malla del castillo para la vista general se genera por separado con Playwright, Chromium y meshoptimizer 0.25.0. Con el servidor local de abajo activo, ejecuta `node research/regional-buildings/bake-castle.mjs http://127.0.0.1:8000/` cuando cambie la geometría del castillo. El script toma como entrada el propio modelo del Atlas.

## Verificación

El recorte de las calzadas combina los nueve planos de calles y el de Ciudad Dormida. Tras modificar cualquiera de ellos, `street-union.py` requiere Shapely 2.1 o posterior y Node.js para leer ambas series. Conserva los patios y las parcelas excluidas. `node research/test-street-coverage.mjs` comprueba la continuidad de Carrer Major, el recorte de siete teselas de la red, la integridad de las rutas y la ausencia de huecos cortados sobre el alero de los tejados a dos aguas.

Las pruebas de datos y de mallas usan Node 22.15 o posterior y Three.js incluido en el repositorio. Comprueban la relación de las máscaras con todos los contornos, la coherencia de los perfiles, los accesos, la ausencia de duplicados en la extensión municipal, las rutas y los encuadres. También ejercitan la lectura gzip sin descompresión nativa, 22 portales de Ciudad Dormida y nueve patios del carrer de la Gola.

```sh
node research/test-regional-buildings.mjs
node research/test-sagunto-aerial-coverage.mjs
node --test research/geospatial/test_sector20_gilet_fronts.mjs research/geospatial/test_sector20_crist_rei_fronts.mjs
python research/site-pack/pack.py verify
node research/site-pack/validate-runtime.mjs
python -m http.server 8000 --bind 127.0.0.1 --directory dist
```

Para las pruebas de navegación se necesita Playwright con sus navegadores instalados. En otra terminal, con el servidor activo, se pueden ejecutar las siguientes órdenes.

```sh
node research/mobile-atlas/sector-visits.mjs http://127.0.0.1:8000/ chromium small all
node research/mobile-atlas/sector-visits.mjs http://127.0.0.1:8000/ webkit mobile all
node research/mobile-atlas/sector-visits.mjs http://127.0.0.1:8000/ chromium tablet all
node research/mobile-atlas/sector-visits.mjs http://127.0.0.1:8000/ firefox desktop all
node research/mobile-atlas/sector-visits.mjs http://127.0.0.1:8000/ chromium tablet progressive
```

Las pruebas usan vistas de 320 × 568, 390 × 844, 820 × 1180 y 1440 × 900. Cambian la orientación de las vistas táctiles, abren la foto y la cuadrícula, cambian de visor y regresan a Sagunto. El modo `2d` recorre únicamente guía y plano. La emulación de un navegador de escritorio no reproduce los límites físicos de memoria de cada teléfono.
