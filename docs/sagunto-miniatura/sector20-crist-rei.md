# Franja sur del 20: Crist Rei, Mestre y pie de ladera

Se contrastó la transición de la calle al talud. Esta revisión no autoriza el paso por la ladera, no reemplaza el relieve y no cierra el sector.

![Ortofoto del pie de ladera con tres perfiles y la discrepancia principal marcada](sector20-crist-rei-icv.jpg)

## Relieve y red

- El [callejero ICV](https://datos.gob.es/es/catalogo/a10002983-callejero-digital-normalizado-de-la-comunitat-valenciana) devuelve **11 ejes bajo Cristo Rey, 8 para vehículos y 3 peatonales**, no once calles. Al oeste distingue dos ramales que confluyen en E 732724 / N 4395738; también distingue los enlaces peatonales 12037849, 12039704 y 12040724. No reducir toda la zona a un único ribbon, ni considerar paralelos todos los trazos. Los ejes no dan la anchura de las aceras o de las escaleras.
- La capa del Simulador lleva [OSM 163061726](https://www.openstreetmap.org/way/163061726), tipo `living_street`, y [163061728](https://www.openstreetmap.org/way/163061728), tipo `pedestrian`. Sus tres segmentos exportados no participan en la red peatonal ni motorizada. Esa clasificación de la **maqueta** no equivale a cierre físico; los datos de OSM consultados no incluyen una restricción de acceso explícita en esos dos ejes. Tampoco basta para activar la circulación sin reconciliar el ramal, el pavimento y el encuentro con los frentes.
- Se cotejaron 27 puntos en tres perfiles con [las mismas fuentes IGN 5 m e ICV 1 m de 2015](sector20-perfiles.md). Se comparó el relieve base de la escena, no la malla de calle. En Oeste, ICV menos escena: mediana −0,04 m; en Mestre +0,17 m. En Centro aparece un máximo de discrepancia de **−2,43 m** a 10 m del borde, E 732748 / N 4395739. Esa posición queda en la franja de casas inmediata a la ladera en la ortofoto. Es una alerta de interpolación/encuentro de suelo con muros, no medición de un nuevo escalón ni motivo para bajar todo el talud. [Tabla de cotas](sector20-crist-rei-cotas.tsv).

## Separar lo que cambió de lo que solo está anunciado

- El [Ayuntamiento, 11/09/2026](https://aytosagunto.es/es/actualidad/2026-09-11-comienzan-los-trabajos-de-retirada-de-arbolado-muerto-o-danado-en-el-nucleo-historico/) comunicó trabajos selectivos iniciados en Sant Cristòfol y una fase posterior en las laderas del Castell. Sus fotos muestran restos de madera y una ladera arbolada, pero **no se han podido registrar a Crist Rei**. Las 23,88 ha corresponden al ámbito combinado, no a una superficie talada. No retirar árboles o dibujar barreras concretas en la maqueta sin ubicación comprobada.
- La [memoria 3047457E](https://contrataciondelestado.es/FileSystem/servlet/GetDocumentByIdServlet?DocumentIdParam=f94W4RBcNnZwJr1ZOxmrdSrC5CjcWaD63aqQNcNWfOBE196g%2FuyWR0E2aTB9nWhWCoofXjyN6eMl5d7MVl9pHfcI4hqQDRNl8O5dOIuyGozVTD3T98KC0nSgQFM0q%2B5s&cifrado=QUC1GjXXSiLkydRHJBmbpw%3D%3D) propone un diagnóstico y cita los lados de Crist Rei y Vista Alegre. La [ficha del resultado](https://el-vinculo.com/licitacion/servicios-de-arquitectura-ingenieria-arqueologia-y-otros-servicios-profesionales-5875237) distingue el expediente declarado desierto del anuncio clasificado como adjudicación. No es un levantamiento realizado ni una obra de estabilización.
- Se revisaron las tres fotos panorámicas señaladas del [recorrido Calvari–Castell subido en octubre de 2026](https://es.wikiloc.com/rutas-senderismo/ermita-del-calvario-y-castillo-de-sagunto-desde-iglesia-de-santa-maria-290939501). Enseñan vistas distintas, desde estructuras del conjunto, la ladera junto a defensas y un recinto interior con montañas al fondo. Ninguna permite fijar individualmente árboles retirados o los muros de las parcelas del perfil Centro. No se reaprovechan como texturas.

**Fuente de la imagen:** [ICV, ortofoto 2025, CC BY](https://datos.gob.es/es/catalogo/a10002983-ortofoto-de-2025-de-la-provincia-de-valencia-en-rgbi-y-de-15-cm-de-resolucion), WMS `0202_2025PVAL0015`, RGB, BBOX `732600,4395680,732850,4395810`, 1250 × 650 antes de reducir, EPSG:25830. Los perfiles no son itinerarios: cruzan parcelas o superficies que no son pasos públicos.

## Comprobación en Atlas (antes de corregir)

![Mestre hacia Crist Rei, izquierda; Crist Rei hacia la ladera, derecha](sector20-crist-rei-atlas.jpg)

Capturas locales de Atlas con Chromium/WebGL desde el borde de Mestre (E 732816,6 / N 4395707,6) y la unión de Crist Rei (E 732765 / N 4395753), a 1,70 m sobre el terreno de escena. Se completaron cuatro vistas sin errores de página. En estos dos encuadres se ven bandas con suelo dibujado entre tramos o bordes demasiado separados del relieve. Esto justifica probar el contacto de la superficie con la malla, no modificar los niveles de la ladera entera. La vista occidental y aérea son referencias de contexto. El Simulador se cotejó por **datos de relieve y red**, sin hacer el recorrido en esta ronda.

Para repetir la tabla, con los rásteres del [control de Gilet](sector20-perfiles.md): `node research/geospatial/sagunto_crist_rei_terrain_profile.mjs > puntos.tsv` y `python research/geospatial/sample_sagunto_elevation.py puntos.tsv ign5.tif icv2015-1m.tif`.
