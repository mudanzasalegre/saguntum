# Paisajes · Imágenes de las ocho paradas de la Marjal

Cada parada de `marjal-moros` dispone de una ortofoto local reciente, con texto alternativo, pie, licencia y enlace al [conjunto de datos ICV 2025, RGBI de 15 cm](https://dadesobertes.gva.es/es/dataset/ortofoto-de-2025-de-la-provincia-de-valencia-en-rgbi-y-de-15-cm-de-resolucion). Los recortes están orientados al norte y proceden de `2025PVAL0015_RGB`. Se comprimen a WebP y se cargan de forma diferida al consultar la parada. El conjunto ocupa aproximadamente 380 KB, no se descarga entero por entrar a la visita.

| Parada | Recorte WMS EPSG:4326, oeste/sur/este/norte | Referencias públicas enlazadas |
| --- | --- | --- |
| L’Estany y su observatorio | `-0.25820,39.61782,-0.25544,39.62025` | Observatorio fotografiado en 2025 y 2023; reportaje publicado en 2013. |
| Pasarela · a baja altura | `-0.25510,39.62345,-0.25295,39.62542` | Dos vistas de la curva verificadas, una de 2023 y otra municipal sin fecha de toma. |
| El saladar | `-0.25456,39.62326,-0.25291,39.62472` | Reportaje de campo de 2023 y ficha de la microrreserva de flora. |
| Senillar | `-0.25667840,39.62623310,-0.25579840,39.62691310` | Torre y acceso en 2022, detalle de la estructura y panel de 2024. |
| Mirador panorámico | `-0.26222,39.62855,-0.26030,39.63031` | Dos tomas asociadas al mirador, de 2025 y 2026. |
| Les Fotges | `-0.25785070,39.63087770,-0.25697070,39.63155770` | Dos tomas del acceso y la cubierta, de febrero y agosto de 2025. |
| L’Era | `-0.26673620,39.62413500,-0.26585620,39.62481500` | Fachada en agosto de 2025 y galería de campo de abril de 2026. |
| Alqueria dels Frares | `-0.26696000,39.63206000,-0.26590000,39.63300000` | Ya incorporada en la [fase CEACV](paisajes-marjal-alqueria-fototeca.md). |

Las imágenes del archivo o de los autores de campo no tienen una licencia de copia verificada y se dejan en su emplazamiento original. Las fotos y los recortes muestran momentos documentados, no disponibilidad de paso, nivel actual de agua ni un inventario biológico. No se toca el modelo tridimensional ni el catálogo de otros espacios.

Comprobación reproducible con `node research/test-marjal-fototeca.mjs` (ocho fotos locales distintas y coherencia de las guías) y `python research/test-marjal-fototeca-browser.py <servidor-local>` (WebKit plano y lector ligero, apertura del recurso local, atribución, cambio de álbum y vuelta sin errores).
