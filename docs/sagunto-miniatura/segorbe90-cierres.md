# Puerto · Segorbe 90 — dos puertas y dos ventanas enrejadas

Barrio Obrero–Gerencia, subzona B. Parcela 8441824YJ3984A, parte 1, arista 1, 6,637 m. Foto catastral y dos vistas de agosto de 2022 con juntas del nº88 y nº92: de noroeste a sureste dos hojas estrechas cerradas alternadas con dos ventanas elevadas protegidas con rejas diagonales. El zócalo de piedra se interrumpe en las dos puertas, no al pie de las ventanas.

- [Catastro: fachada](https://ovc.catastro.meh.es/OVCServWeb/OVCWcfLibres/OVCFotoFachada.svc/RecuperarFotoFachadaGet?ReferenciaCatastral=8441824YJ3984A)
- [Vista SE agosto 2022](https://www.google.com/maps/@?api=1&map_action=pano&pano=RntllbVNaKb1Lrxh1y8Wbw&heading=330&pitch=7&fov=90), [contravista NO](https://www.google.com/maps/@?api=1&map_action=pano&pano=9QdIRWzb2K7vNNhUAd3ECQ&heading=76&pitch=6&fov=90) (observación histórica, no levantamiento ni textura)

El modelo genérico mostraba dos cierres. Se corrige sólo la parte baja visible P1 e1 en detalle cercano, conservando el zócalo salvo las dos puertas y el fondo sólido sin textura de fábrica; se desactiva el marco genérico únicamente mientras la parte Fine exacta está activa. Se conserva P4, que se encuentra detrás y sigue pendiente de reconstruir su volumen/alzado superior con fuentes de altura y salientes verificables. No añadir huecos de la planta alta por deducción. Tejado, vecinos, huellas, Street/Overview y colisiones no cambiaron. Proporciones y colores interpretativos; no se afirma estado reciente ni acceso abierto.

## Validación
Base b3f1be9be24231bef1dffba3eca7e0e61e3b6eeb. CPU: 5040 rayos de cierre y 40 controles de rejas, 44→140 triángulos del paño Fine, P4 y ambas escenas previas Sant Ramon14, Escola20 y Catorce59 idénticas en controles. Shaders no cambiados.
WebKit software: 8/8 casos listos con la parte exacta activa, 0 errores JS/shader, antes/después en Atlas compatible y Simulador, alejamiento a 0 chunks de detalle y retorno a la misma cámara (flag de marco activo sólo en detalle). Recortes de los cuatro cierres: cambio RGB>8 A 58716 y B 44374 en cada visor; candidato local idéntico tras retorno y entre visores. Vista lejana idéntica en cada pareja, modo 2D idéntico byte a byte; otros sectores podían seguir cargando. No se probó WebGPU físico/Safari físico. No es un levantamiento de precisión.
[Comparativa](segorbe90-cierres-visores.webp).
