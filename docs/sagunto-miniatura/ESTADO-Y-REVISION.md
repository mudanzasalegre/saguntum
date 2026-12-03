# Sagunto en miniatura: rama de recopilación

Trabajo para una futura versión del Atlas, **sin publicar ni fusionar con main**. Alcance: núcleo de Sagunto, ambas orillas del Palancia y accesos inmediatos. Puerto y litoral quedan fuera. Los límites son de trabajo, no administrativos; se audita además el borde para detectar continuidad que quede fuera del recorte.

## Cambios acumulados

- Trinquet Municipal, Sant Cristòfol y Alquería de l’Aigua Fresca: exteriores detallados y maquetas ligeras, no levantamientos exactos de interiores.
- Nueva ortofoto central ICV 2025 y ajuste de la lectura de las cubiertas; Plaza Mayor nº 9 contrastada a pie de calle. Ortofoto central en Atlas, no en la extensión territorial del Simulador.
- Estación, gasolinera Sendra, vías y pasarela: primera reconstrucción exterior. Cruces de núcleo registrados por grupos; algunos siguen siendo tableros aproximados. No confundir vías paralelas con un solo puente ni considerar reconstruido el intercambiador de 2026.
- Visitas numeradas dejando Sagunto primero. La rama no publica el Site ni instala datos en Unreal.

Detalles de fuentes, licencias y límites en [la ronda de fotos](ronda-fotos-corredor.md), [los tres exteriores](realismo-ronda-local.md) y [el inventario de cruces](cruces-nucleo.json). Para probar localmente: `python -m http.server 8467 --bind 127.0.0.1 --directory dist`. Abrir `http://127.0.0.1:8467/#salvador` y activar la capa urbana para ver la estación, o usar `#plaza-mayor`. Sin garantía de pruebas en dispositivos físicos o Unreal.

## Qué queda por contrastar

La auditoría inicial de los **36 sectores** contiene **11.431 partes de edificios** y **3.873 relaciones tramo–sector**, correspondientes a **1.902 identificadores originales de vías y ferrocarril**. No son recuentos de edificios, calles con nombre o puentes físicos. Los dos listados registran la base incluida en la cartografía actual, no sustituyen un cotejo externo para detectar omisiones.

- [Partes de edificios](inventario-partes.tsv). Color y altura son datos de partida; no acreditan el tejado o la fachada.
- [Red de calles y ferrocarril](inventario-red.tsv). Se anotan también los tramos sin nombre; un tramo puede tocar más de un sector.
- [Camí Reial, manzana 39588](cami-reial-39588.md): primeras fichas de contraste de una fachada continua.

**Por defecto, toda entrada está pendiente de contraste visual individual.** Anotar por separado la fecha y fuente de cubierta, fachada, plantas y rasante; marcar sin evidencia, documentada, modelada o verificada en render por cada aspecto. En cada ronda revisar ambos lados, medianeras visibles, patios, callejones, escaleras, aceras, equipamientos y uniones con sectores contiguos. Cotejar Catastro y callejero con ortofoto: registrar también elementos reales que no aparecen en la base. No usar una ficha histórica como foto actual ni contar un edificio genérico como revisado. Subir solo material con derechos verificados.

Regenerar las dos tablas de la base con `python research/geospatial/inventory_sagunto_core.py`; los resultados de revisión deben quedar en fichas separadas, no sobrescribirse al actualizar la cartografía.
