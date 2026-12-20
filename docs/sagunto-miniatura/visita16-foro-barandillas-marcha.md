# Visita 16 · La marcha y las barandillas de la excavación del Foro

La [fotografía 6 de SEGIPSA](https://www.segipsa.es/wp-content/uploads/2025/05/CASTILLO-DE-SAGUNTO-6-scaled.jpg), publicada en 2025 y sin fecha conocida de toma, separa el firme de grava junto al atril de dos frentes de barrotes: uno en primer plano y otro al fondo hacia Almenara. La [ortofoto ICV 2025](https://datos.gob.es/es/catalogo/a10002983-ortofoto-de-2025-de-la-provincia-de-valencia-en-rgbi-y-de-15-cm-de-resolucion) ayuda a identificar el quiebro del firme y el borde de la excavación, no mide el metal ni su altura. No es el [umbral occidental de Armas](visita16-umbral-occidental-armas.md).

[Plano con el itinerario digital y los dos frentes](visita16-foro-barandillas-marcha.webp). La foto de SEGIPSA se enlaza, no se redistribuye. Ortofoto: Institut Cartogràfic Valencià, CC BY 4.0, vuelo 2025, reproyección local ETRS89 / UTM 30N.

Sobre `3e4ac41b3141acc7b2b7482cf5a9661d06f00606` se probó en CPU la entrada patrimonial territorial `buildHeritageModel('castle')`, con su relieve y contexto, y la selección real de la parada `foro` en estado actual y sin sección. Se vuelve a muestrear su grupo activo como hace el visor al entrar en una parada. Los 61.679 segmentos totales del banco incluyen otras fábricas, pero las dos barandillas no aportan ninguno por sí solas.

| Tramo en la maqueta | Extremos E / N (m) | Longitud digital | Estaciones con metal en un rayo lateral | Estaciones bloqueadas en el eje del metal |
| --- | --- | ---: | ---: | ---: |
| Sur | 733580,91 / 4395327,59 → 733596,24 / 4395332,03 | 15,96 m | 30/30 | 0/30 |
| Este | 733592,77 / 4395346,88 → 733595,00 / 4395332,96 | 14,09 m | 27/27 | 0/27 |

Tres estaciones por panel, siete desviaciones de ensayo (eje y ±0,22, ±0,44 y ±0,85 m) y radio de marcha de 0,32 m. El filtro patrimonial deja pasar las 399 consultas, tanto con todas las fábricas del Castillo como al aislar el componente correspondiente. El corte por alturas se diseñó para fábrica más ancha: omite caras de poco espesor vertical y descarta pares de corte de menos de 0,08 m. No es preciso redibujar el hierro ni mover la grava para corregir el filtro.

Un **ensayo**, no instalado en el visor, añadió sólo un segmento de colisión por cada panel, sin unir extremos ni cerrar el resto del perímetro. Bloqueó las 171 consultas pegadas al metal (eje y ±0,22 m) y mantuvo libres las 228 exteriores (±0,44 y ±0,85 m). Las 276 consultas al eje del firme de 2025 y a ambos lados hasta 0,50 m conservaron todas la decisión de marcha. Cada cifra describe el modelo y su prueba, no una sección topográfica. El diagnóstico no prueba por sí solo el desplazamiento del jugador con las demás capas de colisión, el Atlas clásico, Safari físico ni la apertura de un itinerario en el monumento. Se conservan el terreno, las barandillas y el recorrido; no se añade una cancela ni se interpreta un paso.

[Resultado numérico de los ensayos del corredor y de las barandillas](visita16-foro-barandillas-marcha-prueba.json).

## Contraste posterior en los visores

Las dos barandillas dibujadas conservan su forma y ahora detienen la marcha virtual. Se añadieron 19 segmentos, uno por panel (diez al sur y nueve al este), sin unir otros extremos ni cambiar los 61.679 segmentos anteriores.

La [prueba de movimiento](visita16-foro-barandillas-contraste-visores.json) cruza un panel de cada barandilla desde ambos lados en la versión anterior; con el ajuste se avanza hasta el límite y se frena sin atravesar el metal. Los dos tramos de grava usados como control siguen siendo transitables. La conducta se conserva al cambiar a Almenara y regresar con el historial. Las pruebas empezaron después de comprobar el Castillo nativo y la tesela de suelo y mobiliario activa; no se deshabilitaron otras colisiones para conseguir el resultado.

Se repitieron ocho paradas en Atlas, Simulador y sus alternativas en plano con el paquete combinado. El Simulador se verificó en dos sesiones consecutivas con una parada común; el intento previo en una sola sesión terminó por cierre de WebKit, sin una causa establecida. Son pruebas en WebKit emulado, no en Safari físico, y no indican por dónde se permite entrar en el Castillo real.
