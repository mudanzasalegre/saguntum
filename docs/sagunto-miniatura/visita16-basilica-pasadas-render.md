# Basílica del Castillo · desglose del dibujo por fotograma

Para explicar la [alternancia del contador](./visita16-basilica-contador-triangulos.md), se instrumentaron sólo las llamadas a las sombras y a la superficie del agua en una copia de prueba de `24a72706966cabb1de2fb2225764bf7b344fb1bb`. El producto no contiene los ganchos. WebKit WebGL2 en nube, viewport móvil 375 × 664. Nada de lo medido es tiempo de GPU de un iPhone.

En Atlas progresivo, con la cámara ya fija a 220 m, sectores 10/6 y sin teselas pendientes, el resto del dibujo se mantuvo exactamente en **1.095.589** triángulos. El refresco de la sombra añadió **1.246.890** y el reflejo del agua **1.105.171**. Cuando coincidieron, el contador marcó **3.447.650**. En Simulador se observó la misma descomposición: **1.097.797** de resto + **1.107.379** de reflejo + **1.121.873** de sombra = **3.327.049** cuando coinciden. En ambos visores permanece un solo modelo patrimonial. Esto explica los niveles observados, pero no demuestra que omitir sombras o reflejos no cambie lo que se ve.

La suma se construye con incrementos del contador antes y después de cada llamada. Si hay una sombra dentro del reflejo, se cuenta dentro de su grupo para no repetirla. «Resto» puede contener otras pasadas internas; no es el número de triángulos geométricos del Castillo. Los datos se recogen por fotograma, no de la etiqueta de parada.

[Datos exactos](../../research/mobile-atlas/castillo-basilica-passes-webkit.json). Reproducir: crear una carpeta de superposición con `js/` y ejecutar `python research/mobile-atlas/instrument-castle-render-probe.py dist/js/territory.js <overlay>/js/territory.js`. Luego usar `SAGUNTUM_WEBKIT_EXECUTABLE=<binario-WebKit> python research/mobile-atlas/test-castle-pass-breakdown.py dist <salidas> <overlay>`.

No se ha cambiado el render ni se ha deducido un ahorro de FPS. Para optimizar habría que demostrar primero en qué vistas el reflejo no contribuye, en particular sin degradar el litoral.
