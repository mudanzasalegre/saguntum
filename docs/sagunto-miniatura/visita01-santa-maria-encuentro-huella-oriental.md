# Santa María 01 · encuentro oriental de la escalinata

En la parada 05, desde abajo se veían piezas grises atravesando el primer peldaño y una junta oscura irregular. Ya estaban en el [antes de la pilastra](visita01-santa-maria-pilastra-oriental-visores.webp). La [foto 233 de Recorriendo Europa](https://www.recorriendoeuropa.es/2026/09/iglesia-de-santa-maria-sagunto-valencia.html) (tomada el 18 de abril de 2024) y la [vista desde la Plaça Major de agosto de 2022](https://www.google.com/maps/@?api=1&map_action=pano&pano=_q_VlIQ0oKwZLPNsyWLrlg&viewpoint=39.6792045,-0.2787831&heading=256&pitch=-4) muestran la continuidad del pavimento real al llegar a la escalera. No dan la cota exacta, el despiece, el número de peldaños ni las medidas de la junta. No se reutiliza ninguna foto.

## Qué producía la irregularidad

La baldosa detallada terminaba antes de llegar al primer peldaño. Por las celdas vacías de su máscara (32 cm) quedaban visibles fragmentos de la acera territorial OSM `1204891837:0`, que sigue el MDT sin corregir. En otros puntos se veía directamente el terreno. No se corrige la escalinata, ni se borra esa vía: se acorta sólo el hueco oriental del pavimento detallado, unos 18 cm en coordenadas **internas del modelo** (0,762 m² añadidos). La superficie conserva su tessellación y rasante, y enlaza con el frente de piedra ya existente. Los otros dos polígonos, la huella y número de peldaños, la pilastra, la red de acceso, el terreno y las cámaras no se alteran por este cambio.

## Comprobación por malla

- El [generador](../../research/prepare_santa_maria_corridors_v47.py) volvió a producir los tres polígonos: 861,943 m² de cobertura derivada, sin solapes con otras plazas o edificios; seis puntos de control previos siguen cubiertos.
- La [prueba de regresión](../../research/test-santa-maria-east-paving-contact.mjs) arma en CPU la escena territorial compartida por Atlas progresivo y Simulador, con relieve regional, acera territorial y máscara de pavimento. Compara 2.240 rayos en cada una de dos cámaras de la parada 05: la acera genérica pasa de 102 a 0 y de 136 a 0 impactos visibles. En 1.922 comprobaciones verticales se conservan los mismos 1.674 contactos de escalera a idéntica altura; 61 puntos sobre relieve, 46 sobre la acera y 3 sin superficie pasan al enlosado detallado.
- El relieve y las dos mallas de piedra comparan idénticos.
- [Cuatro comparativas A/B](visita01-santa-maria-encuentro-huella-visores.webp), dos por visor, muestran cómo desaparecen las placas de acera y la ranura oscura, sin tapar la piedra de los peldaños. [Registro WebKit/WebGL2](../../research/validation-v22/santa-maria-east-paving-contact-webkit.json): las ocho tomas conservan parada, cámara e iluminación diurna, sin errores de aplicación ni de carga local. No verifica el Atlas clásico, otros perfiles de iluminación ni Safari en un iPhone real.

La barandilla mural y el reborde real de la acera quedan fuera de esta corrección. No se deduce una cota real ni se remodelan los peldaños.
