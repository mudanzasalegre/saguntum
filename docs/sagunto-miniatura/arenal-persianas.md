# Puerto · Concepción Arenal: dos ventanas altas con persianas

Base `06b9edb1ea04b02111b3f3a8ee6bb07336e41c85`; referencia pública v91 `135e0abf64cab3ed1169c412b163d8a2b34328e3`. Parte `cat-8440228YJ3984S_part1-0`, ordinal 1828 tile 16_2, e2 [8320,6;1154,5]→[8317,2;1152,5], junto al nº83. Sólo se modifica el nivel alto en Atlas progresivo y Simulador.

## Evidencia y límite
[Catastro RC exacta](https://ovc.catastro.meh.es/OVCServWeb/OVCWcfLibres/OVCFotoFachada.svc/RecuperarFotoFachadaGet?ReferenciaCatastral=8440228YJ3984S) y observación manual de agosto 2022 corroboran dos huecos separados aproximadamente cuadrados sin balcón. La fotografía catastral muestra dos persianas cerradas con lamas horizontales. No acredita dimensiones, fecha actual, material ni color medido. No se copian fotos.

Se mantiene el centro de altura y receso virtual 0,17 m del modelo; el ancho de cada vano es aproximado. Se modelan dos luces con pilar, jambas, fondos y normales. La primera iteración (ranuras altas) se descartó; en la siguiente (dos nichos con fondos de revoco) el render tampoco leía ventanas. Esta variante usa la persiana opaca ya incluida en Atlas, sin nueva textura, shader, marcos ficticios ni cristal expuesto. El render es más frío y oscuro que la fotografía (gris verdoso vs pardo gris); el tono es interpretativo, no medición. La planta baja, cubierta/pretil, suelo, ruta y vecinos se preservan. Classic no cambia ni se certifica aquí.

## Pruebas sobre base exacta
- CPU auténtico: Street 34→64 tri, Fine 72→86, Wide igual byte a byte; 667 sondas altas y otras 667 bajas por modo, huecos bajos y tejado preservados, 45 vecinos/control y seis mutaciones negativas. Se mantienen los casos Catorce, Vives, Libertad y Segorbe. El hook próximo ya integrado no se duplica. De nichos a persianas sólo cambian los atributos de cuatro triángulos de fondo, malla y colisión idénticas. Muestreo de atlas de textura en escritorio/compacto: 4.225 puntos, opacidad 255, sin vidriado.
- [Comparativa](arenal-persianas-visores.webp): WebKit de nube y WebGL2; misma cámara por par. NW normal: eye [8312,7.7,1145.37], target [8318.9,10.2,1153.5], FOV60, 56 edificios y 294→295 aberturas; fabric asentado, errores cero. Atlas pendiente1/1 de fondo; Sim pendiente0/0 al capturar. Ambos difieren exactamente en 6.144 píxeles >10 confinados a x372–434/y213–369, sin afectación vecinal.
- SE diagnóstico aislado, patrimonio desactivado sólo para la prueba: eye [8325,7.7,1153.23], mismo target/FOV, 62 edificios y 343→344 aberturas; las cuatro capturas listas, pendientes cero y sin errores, fabric asentado. Diferencia idéntica en Atlas y Sim: 26.369 píxeles >10, x279–472/y121–423. En ambas direcciones se reconocen dos cierres separados, no los nichos de revoco ni el hueco grande original.
- Alternativa plano 2D: cuatro capturas listas, sin errores e igualdad binaria por visor; no prueba de Safari físico, WebGPU o fidelidad de toda la fachada/calle.

Sólo rama de recopilación, sin main ni publicación.
