# Sagunto · Cavallers 20 — balcón corrido del primer piso

Sector 21-B. Parcela 3359808YJ3935G, parte 4, arista 14 de 5,903 m en el modelo. El balcón del primer piso es una losa continua con barandilla a lo largo de los dos vanos, no un solo balcón oriental. Se distingue de las casas nº18 y nº22.

- [PEP tomo I, p.61](https://aytosagunto.es/media/y1zhyqmy/04-95pl_tomoi_opt.pdf#page=61), parcela 8 de la manzana 33598; [alzado municipal, p.22](https://aytosagunto.es/media/fm5jh2h0/pv100930.pdf#page=22) identifica nº22–20–18–16 sin acotar el balcón.
- Vistas históricas contrastadas: [agosto 2022 oeste](https://www.google.com/maps?layer=c&cbll=39.6793290,-0.2802274), [agosto 2022 este](https://www.google.com/maps?layer=c&cbll=39.6793302,-0.2800992), [diciembre 2018 este](https://www.google.com/maps?layer=c&cbll=39.6793282,-0.2800883). No se copiaron imágenes ni se midió la forja.

Se prolonga la losa y barandilla del módulo oriental conservando vuelo, canto y altura existentes, el material general, las puertas y ventanas, el segundo piso, vecinos y colisiones. Las piezas adicionales de barrotes sólo se dibujan si caben después de todos los elementos originales del lote. La distribución es interpretativa, no una réplica métrica de la herrería ni comprobación posterior a 2022. Classic no cambia.

## Validación
Base f4556e4be18c58446295c15b56c5d3a94b749b9c. CPU: 2/8→8/8 rayos de losa en ambos encuadres; la versión final conserva todas las instancias ajenas incluso a 4500/4500, sin nueva llamada de dibujo. 64 pruebas exactas de las cuatro condiciones de cierres de Puerto (16 combinaciones por edificio), 16 sin objetivo, segundo piso intacto. Worker, stream y materiales sin cambios.

WebKit software: 8/8 casos listos con la parte exacta activa, 0 errores JS/shader, antes/después en Atlas compatible y Simulador, alejamiento a 0 chunks de detalle y retorno. Cambio RGB>8 en recorte del balcón A 21161 y B 10054 en los dos visores, candidato local idéntico tras retorno y entre visores. A +145m siguen distinguiéndose 17 píxeles de la nueva losa en cada pareja, coherente con el nivel de fachada a esa distancia; no se afirma igualdad byte a byte en esa vista. Modo 2D idéntico, variación de otros sectores por carga progresiva fuera del recorte. No se probó WebGPU/Safari físico. No es un levantamiento de precisión.

[Comparativa](cavallers20-balcon-visores.webp).
