# Sector 21 · Revisar por tramos y manzanas

La revisión no se repite por edificio. Se genera una tanda por zona con los candidatos, su huella exacta, alturas de entrada, evidencia de relieve, contactos y los recortes de ortofoto que sirven para todo el grupo.

## Preparación

Con el recorte de relieve normalizado ICV 2015, hoja 0668, en EPSG:25830 y el checkout de esta rama a la vista:

```sh
# Python con bindings GDAL. No modifica la aplicación.
python3 research/geospatial/audit_roof_heights.py \
  /ruta/al/relieve-icv-2015-0668.tif dist/assets/territory/b/6_-2.json > /tmp/sector21-relieve.tsv
python3 research/geospatial/prepare_sector21_batches.py \
  --relief /tmp/sector21-relieve.tsv --output /tmp/sector21-lotes.json
```

El manifiesto agrupa cada candidato una sola vez: norte, oeste, centro-este o sur. Cada grupo lleva una ventana reutilizable de ICV 2025 y dos épocas PNOA para aclarar sombras. Un aviso de solape OSM no permite borrar ni añadir geometría: antes se comprueba cuál de los modelos aparece realmente. Un resultado favorable en relieve histórico tampoco acredita acabado o altura actual.

## Cómo usar cada tanda

1. Abrir la ortofoto una vez por zona. Revisar todas las huellas, la cubierta y el patio; apartar las discrepancias sin cobertura clara. Usar fotos de calle para los detalles de fachada, no para inferir cubiertas que no se ven.
2. Aplicar juntas las correcciones respaldadas. Comparar vistas a pie y aéreas en ambos visores, agrupadas en una sola sesión por visor y versión; guardar también los descartes explicados.
3. Medir avance por calles y manzanas recorridas y verificadas, no por el número de commits ni por las entradas de la lista. Ninguna pieza pasa a verificada al generar el manifiesto.

Primera preparación, 8 de diciembre: 34 candidatos a revisar en cuatro grupos (norte 6, oeste 12, centro-este 12, sur 4). Tres tienen coincidencia OSM que merece contrastar antes de insertar otra pieza. Estos recuentos se regeneran con el estado del repositorio y no cierran el sector.
