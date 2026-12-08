# Sector 21 · Una sola revisión LiDAR para las 28 cubiertas pendientes

En la rejilla nominal de 2,5 m, 23 de las 28 huellas pendientes no contienen un píxel completo. Una rejilla de 0,5 m con origen E732985/N4396015 admite entre 8 y 215 píxeles completos por huella (mediana 26). Es un **cálculo geométrico**, comprobado sobre las huellas exactas de Atlas, no un recuento de alturas válidas. Subir de resolución no basta para distinguir tejado, terraza, patio y árbol.

## Par oficial identificado

El filtro geográfico del Centro de Descargas del CNIG en **39,679 N / 0,279 O** devuelve un fichero por producto:

| Uso | Fichero | Catálogo |
|---|---|---|
| Terreno sin edificios | `MDT50CM-ETRS89-H30-0668-6-8-COB3-V2.tif` | [MDT, ficha 13151986](https://centrodedescargas.cnig.es/CentroDescargas/detalleArchivo?sec=13151986) |
| Superficie visible | `MDS50CM-ETRS89-H30-0668-6-8-COB3-V1.tif` | [MDS, ficha 13118296](https://centrodedescargas.cnig.es/CentroDescargas/detalleArchivo?sec=13118296) |

Ambos figuran con año 2023, huso 30, cobertura 3 y paso 0,50 m. El año de la ficha no reemplaza la fecha específica de adquisición. El buscador confirma el centro, no toda la extensión de las huellas. Los botones de descarga no entregaron los ficheros en esta comprobación; por eso todavía no están verificadas sus cotas, la cobertura de los extremos ni la alineación real. No se usará la rejilla de 2,5 m ampliada como sustituto. [Documentación PNOA de la tercera cobertura](https://pnoa.ign.es/pnoa-lidar/tercera-cobertura). Atribución: MDT50cm-cob3 y MDS50cm-cob3 2022–2025, CC BY 4.0, [SCNE](https://scne.es/). No se incluyen los TIFF en el repositorio.

## Qué hacer cuando estén los TIFF

1. Leer con `gdalinfo`: extensión, CRS, resolución, geotransformación, unidades, metadatos de adquisición, escalas y NoData de ambos. Solo tratar como pareja si las alturas ortométricas, procedencia y cuadrículas son compatibles. Si están alineados pero llegan con extensiones distintas, extraer en ambos el mismo rectángulo de la **rejilla nativa** con `gdal_translate -srcwin` y comprobar que el origen resultante coincide. Para el sector y sus bordes se busca aproximadamente E732985–733515/N4395485–4396015. No reproyectar ni interpolar para fingir coincidencia; no aceptar un recorte que deje incompleta una huella.
2. Con Python, NumPy y GDAL, ejecutar desde el repositorio:

   ```sh
   python3 research/geospatial/audit_lidar_pair.py --mds ruta/superficie.tif --mdt ruta/terreno.tif > alturas-revision.json
   ```

   Para empezar con tres casos, añadir `--prefix cat-3661313 --prefix cat-3459227 --prefix cat-3459230`. El script solo toma celdas que caben enteras en el contorno, fuera de huecos. Conserva los pares válidos, ceros aproximados, negativos y coordenadas para hacer perfiles. El resultado nunca propone automáticamente una nueva altura ni edita el modelo. `MDS−MDT` incluye vegetación y elementos distintos de edificios.
3. Contrastar primero **E1, Bru i Vidal**, parte 2 de 3661313 (23 celdas posibles, frente a dos muestras históricas), después los **D3** 3459227 parte 2 (186) y 3459230 parte 1 (116). En esta última planta en L, inspeccionar por separado el brazo de acceso bajo y el cuerpo alto. Si el perfil se mezcla con árboles, sombras, cuerpos vecinos o cambios de época, conservar el caso abierto. Solo entonces valorar una corrección visible en los dos visores.

Se probó el script con un par **sintético** de 0,5 m para las 28 huellas reales y pruebas de NoData, hueco interior, altura negativa, CRS/retícula incompatible y corte de huella. Los 9 m de diferencia de esa prueba son el dato de ensayo, no una medición de Sagunto. El balance se mantiene en **35 piezas recuperadas, 1 ya representada y 28 pendientes**.
