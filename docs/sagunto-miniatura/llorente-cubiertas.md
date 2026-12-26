# Puerto · Cuatro cubiertas de Teodoro Llorente

**Sector:** PUE-E738000-N4393500, tercio B, ICV 12965635. **Referencia:** comparación con v91 (135e0abf64cab3ed1169c412b163d8a2b34328e3) y rama 9b3092a1de906492864c6c99176df0243dbd2956.

La ortofoto rápida [ICV 2025, vuelo marzo–mayo](https://dadesobertes.gva.es/es/dataset/ortofoto-rapida-de-2025-de-la-provincia-de-valencia-en-rgbi-y-de-15-cm-de-resolucion), WMS `0202_2025PVAL0015_ORa`, EPSG:25830, bbox E738234–738363 / N4393775–4393867, muestra cuatro cuerpos de cubierta contiguos al lado sur de la calle. La planta catastral coincide con la secuencia de paños; el vuelo no permite medir aleros ni huecos en fachada. No hay fotografía reciente de estas cuatro fachadas que se haya podido verificar; la vista parcial de calle de 2022 no acredita sus ventanas individuales.

La rama había perdido cuatro perfiles de pendiente ya presentes en v91. Se restauran exclusivamente los campos de perfil `[3]` de `building-fabric/2_0.bin`, tile `16_2`:

| Fila | Parte | Perfil v91 |
|---|---|---|
| 1180 | 8340705YJ3984A part2 | -0.5547, 0.83205, 0.042, 0.3518 |
| 1181 | 8340706YJ3984A part4 | -0.54499, 0.83844, -0.0, 0.304 |
| 1182 | 8340707YJ3984A part3 | -0.54237, 0.84014, -0.636, 0.2892 |
| 1183 | 8340708YJ3984A part2 | -0.5547, 0.83205, -0.083, 0.3221 |

Se preserva la corrección anterior de Cendoya y todos los restantes registros. La restauración literal generaba huecos superiores cortados: el constructor usaba la cumbrera como alero y distribuía los dos niveles de stock (8 m de altura total) como bandas de 4 m. El shader seguía dibujando ventanas parciales incluso donde no se emitían sus entrantes. Por ello, sólo para los cuatro ID, perfiles, altura y número de niveles anteriores, se calcula el límite de fachada a partir del alero de calle del perfil restaurado (guardia de diferencia entre extremos <0,22 m). Se conservan las dos plantas interpretativas de stock, el mismo número previo de huecos procedurales y la huella, la cota de suelo, la cota de cumbrera y el tejado ajustado. No se declaran medidas reales de plantas, ventanas o balcones. No se modifica la altura de las construcciones vecinas, la navegación ni Classic.

## Comprobaciones

- CPU con terreno regional Puerto publicado: 26 piezas de control, 22 vecinas invariantes; vista overview bit a bit idéntica, ciclo de detalle estable. Los cuatro perfiles conservan cota mínima y máxima de cubierta de v91. Las cuatro mallas finas conservan los huecos procedurales de partida (6/4/6/6), sin el recorte de 11 huecos que producía la restauración literal. Las bandas resultantes son 3,110 / 3,217 / 3,422 / 3,285 m por cálculo del alero, no medición en obra. Las huellas de navegación y colisión no se modifican; el metadato `eaves` alimenta detalle visual y estimación de coste, no la red.
- Atlas progresivo y Simulador, WebKit WPE WebGL2, pose idéntica [8293,31,1154] / [8286,12.5,1182], FOV60, 800×600: ready con 0 pendientes, 22 sectores, 52 edificios de detalle y 271 aperturas antes y después; 1.058.908→1.055.708 bytes de fabric, sin errores. Cambios sólo bbox [135,218,659,461), 81.732 píxeles idénticos en ambos pares de diferencias. No se ha incorporado la versión intermedia de cubierta con recortes de ventanas.
- Vista intermedia, pose [8272,86,1095] / [8286,12.5,1182], FOV40: cuatro ejecuciones listas con 0 pendientes, 22 sectores, 52 edificios, 306 aperturas y 1.121.328 bytes de fabric iguales. Cambian exclusivamente 17.345 píxeles en ambos visores, bbox [293,230,517,396). Continúan visibles las cuatro cubiertas y el tejido adyacente.
- Modo plano explícito: cuatro pruebas listas, sin petición del fabric en ambos visores y capturas idénticas byte a byte por visor. No se ha comprobado Safari físico ni WebGPU. Las rutas y accesos permanecen sin cambios.

![Comparación de las cuatro cubiertas en ambos visores](llorente-cubiertas-visores.webp)
