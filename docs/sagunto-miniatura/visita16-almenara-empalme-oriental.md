# Almenara · El firme al salir de la puerta sí enlaza con el sendero

La [ficha de la salida oriental](visita16-almenara-salida-oriental.md) dejó pendiente distinguir si la falta de lectura en el empalme equivalía a un corte del suelo. En la maqueta de trabajo, **en el encuentro del firme claro con el sendero se identifica una sola superficie de paso dibujada en cada punto central**, y hay apoyo en ambos lados del cambio de pieza en los puntos medidos. La franja examinada no certifica anchos, cotas o acceso actuales. No se toca el modelo.

![Ortofoto y perfil virtual de la unión](visita16-almenara-empalme-oriental.webp)

## Qué se comprobó

- El cambio de componente está alrededor de **E733625,42 / N4395375,37** (ETRS89 / UTM 30N). Se examinó una franja de referencia de ±0,45 m respecto a los últimos controles del firme claro y su prolongación corta (24 rayos sobre v−18,50…−19,55). Los 24 impactan en el firme claro o el sendero, sin dobles superficies de paso ni terreno por encima del firme en esta franja. El valor dibujado y el consultado por los dos registros de suelo difieren como máximo **2 cm** aquí. La cota del centro pasa de 137,412 a 137,404 m entre los rayos consecutivos que cambian de pieza (−18,80 y −18,95). Es una diferencia virtual de 8 mm, no un escalón de obra.
- Se probaron **30 posiciones** en el tramo del eje OSM [733215256](https://www.openstreetmap.org/way/733215256) entre v−17 y v−24: 9 dan en el firme claro y 21 en el camino, las 30 tienen lectura de pavimento o losa y no detectan una barrera nativa a radio 0,32 m. El otro itinerario cartografiado [180732342](https://www.openstreetmap.org/way/180732342) intersecta antes; no se ha prolongado ni identificado con toda la franja. Es un control de geometría, no una prueba de navegación completa ni una indicación para acceder.

## El hueco en el muestreador está antes del encuentro

En **E733624,623 / N4395375,431**, unos 0,74 m antes del cambio en la dirección local, un rayo encuentra la superficie dibujada a **137,386 m**. Ahí ambos registros de apoyo quedan vacíos. El modelo del terreno de referencia da **137,011 m** de forma analítica y **137,028 m** en la malla de terreno. Existe una diferencia entre esas superficies de diagnóstico, **no un agujero** ni una medición de lo que hace el personaje con todas las redes cargadas. A lo largo de una malla local de 185 muestras, 23 no tienen dato en ambos registros, aunque el firme sí está dibujado.

La causa del punto testigo se reproduce con las celdas que consulta el programa:

| Consulta | Tamaño de celda | Centro E / N | Pendiente al cuadrado de la cara cuya planta cubre el centro | ¿Guarda una altura? |
| --- | ---: | --- | ---: | --- |
| Losa pública | 0,320 m | 733624,520 / 4395375,480 | 1,672 | No |
| Firme | 0,845 m | 733624,349 / 4395375,384 | 1,586 | No |

El constructor de muestreo descarta caras con pendiente al cuadrado mayor que 1,5; el rayo del punto cae en una cara más llana adyacente (**0,002**). Por eso el rechazo de las caras **en los centros de las celdas** no representa un corte de la malla. En un punto más lejano, E733627,426 / N4395375,511, los centros no cubren la misma banda de camino: ése no es el mismo fallo ni implica una continuación del hueco. No relajar el límite global ni rellenar las dos rejillas por extensión. Para intervenir, primero comprobar el soporte de la red, el borde de la franja construida y una sección contemporánea a pie. El recorte de 2025 sitúa la huella y no mide la cota.

## Fuentes y reproducción

Base exacta [569562d](https://github.com/mudanzasalegre/saguntum/commit/569562dc5dcc863c04c5fbfb432993ba1bcc6212). Atlas progresivo y Simulador usan el mismo constructor territorial nativo del Castillo. Se cargaron en CPU las mallas reales, con terreno local y regional asentado; se sustituyeron sólo peticiones de medios, sin GPU ni navegador. `v` se mide en la dirección local de la puerta y es negativo hacia el este, `t` es el desplazamiento lateral de prueba, no el límite levantado del sendero. [Sondas del empalme y del eje](visita16-almenara-empalme-oriental-controles.csv) · [Centros de celda y triángulos del diagnóstico](visita16-almenara-empalme-oriental-celdas.json). No se verificó la locomoción completa ni se usó el resultado para abrir un paso real.

Ortofoto RGB ICV [2025, GVA/datos.gob.es](https://datos.gob.es/es/catalogo/a10002983-ortofoto-de-2025-de-la-provincia-de-valencia-en-rgbi-y-de-15-cm-de-resolucion), EPSG:25830, ventana base E733420–733800 / N4395300–4395520, 0,25 m por píxel de la consulta. Recorte y anotaciones propias, ICV / PNOA / SCNE, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/); trazado © colaboradores de OpenStreetMap. [Vista hacia el reverso de la puerta](https://castillosricsol.es/wp-content/uploads/2022/03/sagunto-20.jpg), ya enlazada en la ficha original, como control visual del cambio de firme: no se incorpora y no se toma por una sección medida.
