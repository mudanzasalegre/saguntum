# Cartographic data credits

Terrain and orthophotography: **Obra derivada de IGN / PNOA · CC BY 4.0 · ign.es**.

Official services: https://www.ign.es/web/ign/portal/ide-area-nodo-ide-ign

Terms: https://www.ign.es/resources/licencia/Condiciones_licenciaUso_IGN.pdf

OpenStreetMap vector extracts: **© OpenStreetMap contributors**, licensed under the **Open Database License 1.0 (ODbL)**.

https://www.openstreetmap.org/copyright

https://opendatacommons.org/licenses/odbl/1-0/

The date 2026-11-19 in metadata is the retrieval date, not the date of imagery acquisition or survey. Data is simplified/resampled for visualization. Interpretative architectural meshes, colours and vegetation are not survey measurements.

## Historic-center expansion

Elevation sampling uses the official Terrain-RGB service derived from **MDT05 (5 m source grid)**. Its 1,025 × 1,025 application grid is interpolated at approximately 2 m; this does not establish 2 m survey accuracy.

Building roof-height estimates are derived from the **IGN/CNIG MDSnE2.5 normalized building surface model, first PNOA-LiDAR coverage**. Retrieval date is not survey date. Fields retain source and sample statistics, and OSM height/levels are unchanged.

Product metadata: https://datos.gob.es/es/catalogo/e00125901-spaignmds-normalizado

WCS: https://wcs-mds.idee.es/mds?request=GetCapabilities&service=WCS&version=2.0.1

PNOA images outside central Sagunto are resampled for the application. Source capture dates and native pixel resolution of each photograph have not been established.

Landmark coordinates, OSM object IDs, source URLs and interpretive placement notes are provided in landmarks.json. No third-party architectural photographs are redistributed as textures.

Central Sagunto ground and editorial roof imagery: **Institut Cartogràfic Valencià, Ortofoto verdadera de la provincia de Valencia 2025, CC BY**, layer 2025PVAL0015_RGB. Cropped and resampled via WMS, capture window March–May 2025. The outer extension and territorial Simulator retain their earlier aerial sources. [Official catalogue](https://datos.gob.es/es/catalogo/a10002983-ortofoto-de-2025-de-la-provincia-de-valencia-en-rgbi-y-de-15-cm-de-resolucion).

Exterior of Sagunt station: photographic reference by [Joanbanjo, 2015, CC BY-SA 4.0](https://commons.wikimedia.org/wiki/File:Edifici_de_l%27estaci%C3%B3_de_Sagunt.JPG). Municipal interchange photos consulted as references only. No exterior photographs shipped as wall textures.

## Sectores de Sagunto, Puerto, costa y paisajes

- Obra derivada de la [Dirección General del Catastro, INSPIRE Buildings](https://www.catastro.hacienda.gob.es/webinspire/), Sagunt, Canet d'en Berenguer, Almenara y Puçol. Trazado viario y parte del caserío de [OpenStreetMap y sus colaboradores](https://www.openstreetmap.org/copyright), ODbL.
- Obra derivada del [MDSnE IGN / PNOA-LiDAR](https://pnoa.ign.es/pnoa-lidar/modelo-digital-de-superficie-normalizado) y del [MDSnE de edificios de 1 m del ICV, 2015](https://dadesobertes.gva.es/es/dataset/modelo-digital-de-superficies-normalizado-de-edificaciones-mdsne-de-lidar-de-1-metro-de-re-2015), hojas 0668, 0669 y 0696. [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Se han ajustado planos de cubierta compatibles con la altura y el contorno del edificio.
- Institut Cartogràfic Valencià, [ortofoto 2025 de Valencia en RGBI a 15 cm](https://dadesobertes.gva.es/es/dataset/ortofoto-de-2025-de-la-provincia-de-valencia-en-rgbi-y-de-15-cm-de-resolucion), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Los 56 recortes JPEG de Valencia en `assets/territory/edificios/` proceden del WMS del ICV. Incluyen los sectores urbanos, la alquería, Sant Cristòfol, Almardà, las golas, el Palancia y la Marjal. Se han solicitado a resoluciones de 15 a 35 cm por píxel. La escala de presentación y el sombreado 3D varían según la cámara.
- Ortofoto PNOA Máxima Actualidad © IGN, [CC BY 4.0, scne.es](https://www.ign.es/web/ign/portal/politica-datos). Obra derivada de [PNOA, WMS del IGN](https://www.ign.es/wms-inspire/pnoa-ma?SERVICE=WMS&REQUEST=GetCapabilities) para la microrreserva de Almenara y el paseo de Casablanca, provincia de Castellón. Recortes y remuestreo para el relieve 3D. Las peticiones y huellas SHA-256 constan en `research/regional-buildings/sheets.json`.
- Referencias para el modelado de [Ciudad Dormida, catálogo del Ayuntamiento de Sagunto, fichas 2.3 a 2.10](https://aytosagunto.es/media/u1ip2u2f/03-97_catalogo_proteccion_patrimonio_puerto_sagunto_2-de-9_opt.pdf#page=109), [Grau Vell](https://www.boe.es/diario_boe/txt.php?id=BOE-A-2010-14557) y [Santa Anna, fotografías de Joanbanjo](https://commons.wikimedia.org/wiki/File:Esgl%C3%A9sia_del_convent_de_santa_Anna,_Sagunt.jpg). Los modelos interpretan acabados, huecos, arbolado y mobiliario. Las fotografías de referencia de las fachadas no se distribuyen en la aplicación.
