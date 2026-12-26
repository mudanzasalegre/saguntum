# Capità Pallarés — acabado de calzada de Glorieta

Sector 21-B; base de la modificación `1a7fcd4012fb3a4197ac0d05ea98ddd94f42ceec`, comparación v91 `135e0abf64cab3ed1169c412b163d8a2b34328e3`. Esta revisión mantiene la fachada del nº 3 ya incorporada y no afecta a la del nº 8.

## Evidencia y alcance

Una observación manual [Street View desde Capità Pallarés nº4](https://www.google.com/maps?layer=c&cbll=39.68038,-0.2792472) de agosto de 2022, contrastada con ICV 2025 y PNOA, identifica asfalto en el tramo. En la primera comprobación visual, el modelo local nativo de Glorieta ofrecía una calzada plana gris azulada sin textura y ocultaba el asfalto del modelo territorial; los rayos CPU verifican que era `Pavimentos sobre trazado OSM`, no un agujero de relieve ni cielo. No se descargan ni incorporan fotos externas como textura.

Se modifica exclusivamente el acabado superficial de 10 cuadriláteros existentes (20 triángulos) del tramo interior nativo `78286156:8`, de E733331,76 / N4395822,71 a E733355,16 / N4395819,87, 23,57 m georregistrados. No se altera la cota, anchura, pendiente, topología, ruta, colisión, Glorieta histórica, Plaça dels Furs, borde del pavimento, aceras ni paso de peatones. La guarda exige la identificación y tres pares de coordenadas exactos, el contexto Glorieta y los rangos de índices existentes. La textura procedimental de grano fino 256×64 (64 KiB base) y los extremos con transición gradual de 0,65–3,8 m no son una medida del color real. Una variante anterior pasó las pruebas geométricas, pero fue descartada por su aspecto excesivamente azulado y ondulado; esta segunda variante busca textura más fina y gris en sombra, con tono moderadamente cálido al sol.

## Validación

CPU: 120 mallas y sus posiciones, colores base, normales, UV, índices y matrices sin alteración; 164.902 celdas de la máscara y 21.560 triángulos de terreno iguales. Sólo se crean dos grupos de dibujo adicionales del pavimento; no hay nuevos triángulos. Los 15 trazos de los tres pasos de peatones quedan fuera de la banda (separación mínima 2,64 m), terminales blancos exactos MIP0–3; el guard falla cerrado si cambian las coordenadas o el contexto. Rayos de las dos cámaras confirman la misma geometría antes/después.

WebKit/WPE con WebGL2 (no iPhone físico). Primera cámara, Atlas progresivo y Simulador: cuatro capturas listas con `pending=0`, sin errores. Se modifican 71.599 píxeles por visor, 55.069 en más de diez niveles RGB; sólo calzada y composición del HUD transparente. Se mantienen 3.292.159 triángulos/196 geometrías; 432→436 llamadas de dibujo y 46→47 texturas. Muestra de sombra: mediana RGB 124/144/143→109/108/108, estimación de apariencia, no color medido. Las cuatro capturas de fallback 2D listas sin errores son idénticas por píxel. Contravista desde el extremo opuesto: cuatro capturas listas, mismo alcance y sin errores. 60.814 píxeles cambian por visor, 47.658 más de diez niveles RGB, dentro de la calzada y HUD; 1.669.565 triángulos/147 geometrías se conservan; 228→230 llamadas de dibujo y 42→43 texturas. La apariencia está corregida a gris con grano fino en sombra y matiz cálido en iluminación directa. Las discontinuidades preexistentes en el suelo de zonas no incluidas, el resto de la calzada y su detalle físico quedan pendientes; esta mejora no representa el sector completo.


[Comparativa Atlas y Simulador](capita-pallares-calzada-visores.webp).
