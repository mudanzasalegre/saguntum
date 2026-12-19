# Basílica del Castillo · qué mide el contador de triángulos

El ensayo secuencial de las 25 paradas no mide el coste estable de una vista. En su fila de Basílica, la etiqueta ya había cambiado al registrar 3.647.046 triángulos, pero el motor publica sus estadísticas en ventanas de más de 900 ms. El contador puede corresponder al fotograma anterior o sumar pasadas internas. No es el número de triángulos del monumento.

## Comparación a pose final coincidente

Sobre `5d4c48b80eb9791869a2809c91ee928f64e83fb8`, WebKit WebGL2 en nube, escala táctil 375 × 664 (DPR 3): se abrió Basílica directamente y también tras pulsar Siguiente desde Conjunto pasando por Acceso, Foro, Templo y Curia. En los cuatro ensayos la cámara final coincide (rango 220 m, FOV 38°) y sólo hay un modelo de detalle residente: Castillo. Se tomaron doce lecturas de diagnóstico después de seleccionar la última parada, no doce fotogramas consecutivos.

| Visor y llegada | Primer conteo observado con pendiente 0, periferia 0 y pose final | Sectores finales edificios/viario | Lecturas observadas en ese estado |
| --- | ---: | ---: | --- |
| Atlas directo | 1.085.876 | 12 / 6 | 1.085.876 |
| Atlas secuencial | 1.103.794 | 10 / 6 | 1.103.794; 2.342.479; 3.447.650 |
| Simulador directo | 1.088.084 | 12 / 6 | 1.088.084 |
| Simulador secuencial | 2.221.658 | 10 / 5 | 1.097.797; 2.221.658 |

El Atlas directo llegó transitoriamente a 3.687.382 mientras había trabajo pendiente y posteriormente redujo el detalle periférico, aunque la calidad local seguía en 1. En el Atlas secuencial, con 10/6 sectores y cámara fija, el contador siguió alternando sin nuevas cargas pendientes. Así que el pico no equivale por sí solo ni a más sectores ni a un segundo Castillo. La marca `aerial.settled` puede estar activa mientras la red local aún carga. Las pasadas de sombras y reflejos son candidatas para explicar la alternancia; este ensayo no las aísla.

[Cuatro trazas](../../research/mobile-atlas/castillo-basilica-dwell-webkit.json) y reproducción: `SAGUNTUM_WEBKIT_EXECUTABLE=<binario-WebKit> python research/mobile-atlas/test-castle-baselining-webkit.py dist <salidas>`. No son cifras de FPS de un iPhone, ni se cambian calidad, terreno, reflejos o sombras para mejorar un contador.
