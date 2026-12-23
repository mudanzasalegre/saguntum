# Puerto · Concepción Arenal 74 — cierres de planta baja

Barrio Obrero–Gerencia, subzona B. Parcela 8440427YJ3984A, parte 2, arista 4, 6,054 m. La foto catastral sin fecha y la vista de agosto de 2022 identifican el nº74 entre los vecinos nº76 y nº72: hoja estrecha clara al noroeste y cierre ancho gris azulado al sureste. No se ha supuesto un capialzado, ventanal ni puerta abierta.

- [Catastro: fachada](https://ovc.catastro.meh.es/OVCServWeb/OVCWcfLibres/OVCFotoFachada.svc/RecuperarFotoFachadaGet?ReferenciaCatastral=8440427YJ3984A)
- [Vista de calle agosto 2022](https://www.google.com/maps/@?api=1&map_action=pano&pano=1DkToa4v3SBu_zofsIVzWg&heading=7&pitch=7&fov=90) (observación histórica, no levantamiento ni textura)

Se sustituye la planta baja genérica con dos grandes huecos acristalados y orden inverso por dos cierres opacos, preservando el zócalo excepto en los umbrales, el alzado superior, la cubierta y los vecinos. El marco genérico se omite únicamente con la parte Fine exacta activa. Street/Overview, colisiones y shaders sin cambios. Proporciones y colores interpretativos; no se afirma estado reciente.

## Validación
Base 84ca143cb2e14c9ad42fa0dc3a42cb2f102962f7. CPU: 122→150 triángulos Fine; 4560 rayos de cierre y 1410 controles superiores, 399 huecos intactos. Segorbe 90, Catorce 59, Sant Ramon 14 y Escola 20 preservados. WebKit software: 8/8 casos listos con la parte exacta activa, 0 errores JS/shader, antes/después en Atlas compatible y Simulador, alejamiento a 0 chunks de detalle y retorno a cámara (flag activo sólo en detalle). Una espera de carga inicial del Atlas en B agotó el plazo; el reintento con idéntica cámara completó la transición. Recortes de cierres: cambio RGB>8 A 54787 y B 59691 en cada visor; candidato local idéntico tras retorno y entre visores. Vista lejana idéntica por pareja, modo 2D idéntico byte a byte; otros sectores podían seguir cargando. No se probó WebGPU ni Safari físico. No es un levantamiento de precisión.

[Comparativa](arenal74-cierres-visores.webp).
