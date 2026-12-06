# Sector 21 · Revisión integral del núcleo de Sagunto

**Estado: en curso, sin cierre ni cambios de modelo en esta tanda.** Tesela `6_-2`, E733000–733500 y N4395500–4396000 (EPSG:25830). Revisados la ortofoto y el inventario de las 25 celdas; no equivale a haber cotejado todas las fachadas a pie. El sector 20 queda en pausa y conserva su trabajo previo. Las costuras se comprueban desde el 21 sin reabrir el 20.

## Cobertura inicial

La consulta del [Callejero ICV](https://datos.gob.es/es/catalogo/a10002983-callejero-digital-normalizado-de-la-comunitat-valenciana) contiene **258 ejes recortados de longitud positiva, 98 rótulos y 1.398 registros de portal** en este cuadrado. Son registros, no edificios únicos ni accesos comprobados. Hay 3.319 entradas de partes y 337 de red en el inventario de la rama; ambas fuentes segmentan distinto.

La proximidad de ejes al trazado que sirve el Simulador cubre ~8.865 de ~9.148 m (96,9 %) con un margen de 4 m. Es un cribado horizontal: un eje cercano puede ser paralelo, de otro nivel o de otro modo. No se infiere que falten calles de los ~282 m restantes. No mide altura, aceras, paso, continuidad utilizable ni cobertura de render.

| Fila norte a sur | A | B | C | D | E |
|---|---:|---:|---:|---:|---:|---:|
| 1 | 9 / 33 | 15 / 32 | 12 / 39 | 16 / 37 | 6 / 13 |
| 2 | 20 / 58 | 13 / 79 | 22 / 45 | 11 / 46 | 8 / 19 |
| 3 | 23 / 78 | 15 / 84 | 19 / 72 | 15 / 55 | 20 / 86 |
| 4 | 11 / 63 | 10 / 90 | 13 / 76 | 22 / 51 | 21 / 97 |
| 5 | 1 / 6 | 4 / 35 | 1 / 2 | 17 / 100 | 24 / 102 |

Cada par indica ejes/portales; un eje puede repetirse en varias celdas. La [tabla de las 25 celdas](sector21-cobertura.tsv) incluye los rótulos para planificar las pasadas. La [comparación de ejes](sector21-ejes-vs-red.tsv) incluye resultados por tramo; su ubicación indica el centro del tramo, no la cámara ni el punto exacto del desajuste.

## Primeras comprobaciones a pie y desde arriba

- **Norte y oeste:** Doctor Palos, Sant Cristòfol, Districte y Hort d'Ais. Empezar por los ejes ICV `11825546`, `12074336`, `11852404`, `11932483` y `11964112`, sin dibujar accesos a garajes ni pasos privados a partir de líneas. Separar el juzgado n.º 24 de los volúmenes del n.º 25 del sector 20.
- **Manzanas centrales:** revisar viviendas, traseras, terrazas, patios y callejones de Bon Succés, Hospital, Cavallers y Na Marcena, no solo el monumento. Hospital `12027459` presenta ~40,4 m de eje fuera de la banda de 4 m; en Miguel de Cervantes `12034250` son ~40,1 m. Comprobar si son trazas distintas, accesos o diferencias de ubicación, cotejando foto de calle y ortofoto. Para Bon Succés, anclar la [foto del cruce](https://commons.wikimedia.org/wiki/File:Carrers_i_ermita_del_Bon_Succ%C3%A9s_de_Sagunt.jpg) con la [misma casa vista desde Santa Anna](https://commons.wikimedia.org/wiki/File:Casa_al_carrer_de_santa_Anna%2C_Sagunt.jpg); fuentes de 2018, no estado actual.
- **Casco histórico oriental:** revisar entornos de Santa Maria, Plaça Major, Glorieta y el Mercado donde entren en la cuadrícula, además de todas las calles de fondo y los frentes hacia el límite este. La [licitación de aseos del Mercado](https://aytosagunto.es/es/actualidad/2026-05-11-la-junta-de-gobierno-local-licita-las-obras-de-construccion-de-aseos-publicos-para-la-glorieta-en-el-mercado-municipal-de-sagunto/) no acredita una fachada ya modificada.
- **Sur y ladera:** seguir senderos y bancales aunque haya pocos ejes oficiales, y revisar continuidad con el Teatro y sus accesos. La [obra terminada en marzo de 2026](https://aytosagunto.es/es/actualidad/2026-03-30-el-ayuntamiento-de-sagunto-finaliza-las-obras-para-mejorar-el-entorno-monumental-del-castillo-y-del-teatro-romano/) es posterior a la ortofoto 2025: cotejar barandillas, rampas y bordes por separado. Berenguer `12035483` tiene ~19,4 m de eje fuera de la banda, sin prueba de ausencia.
- **Costuras:** en el borde occidental, la huella OSM `1425386115` y las partes de Catastro `3159901YJ3935G` pueden solaparse en Plaça del Pi. Medir y comprobar la carga desde los dos lados antes de retirar una parte. Mantener la plaza y las piezas que cruzan el límite con un único propietario, sin recortar por la cuadrícula.

## Reproducción

- Ortofoto [ICV 2025, vista de la tesela](https://terramapas.icv.gva.es/0202_2025PVAL0015?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&LAYERS=2025PVAL0015_RGB&STYLES=&SRS=EPSG:25830&BBOX=733000,4395500,733500,4396000&WIDTH=1800&HEIGHT=1800&FORMAT=image/jpeg), CC BY.
- WFS `https://terramapas.icv.gva.es/0901_Viarias`, WFS 2.0.0, `Callejero.Calles` y `Callejero.Portales`, BBOX `733000,4395500,733500,4396000,EPSG:25830`, salida GPKG. Desde la raíz: `python research/geospatial/audit_sector21_coverage.py Calles.gpkg Portales.gpkg` con GDAL.
- Para reproducir la comparación de red, usar `research/geospatial/audit_sector20_axes.py` con `SECTOR=(733000,4395500,733500,4396000)` y `zone=box(733000,4395500,500)` de `audit_sector21_coverage.py` antes de llamar a `main()`. Se verificó que el índice y las cuatro teselas de red del recorte con margen coinciden con la rama en `0c106a1`.
- Para cerrar: completar la evidencia por manzanas (dos aceras, huecos, cubiertas, patios, rasantes, pasos e infraestructura), aplicar solo correcciones respaldadas y validar a pie y desde el aire en Atlas y Simulador. La ficha no cambia render, colisión ni navegación.
