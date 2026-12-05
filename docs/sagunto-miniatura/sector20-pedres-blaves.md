# Pedres Blaves: el arranque desde Gilet y el tramo hacia Crist Rei

La [prova de camp de la SEMCV del 6/05/2023, p. 2 del PDF](https://semcv.org/images/stories/valencia/olimpiada2023/Provincial/A_camp_provincial_2023.pdf#page=2) muestra dos encuadres de la subida desde Gilet: el acceso desde la acera, entre dos frentes y muros de piedra, y un tramo cercano con peldaños y pasamanos que separan una banda lateral. La ficha no da medidas ni valida la accesibilidad de esa banda. No se copian las fotos al modelo.

![En amarillo, eje peatonal ICV desde Gilet hasta Crist Rei sobre el vuelo de 2025](sector20-pedres-blaves-icv.jpg)

## Identificación y geometría

- En la [ortofoto ICV 2025 de 15 cm](https://datos.gob.es/es/catalogo/a10002983-ortofoto-de-2025-de-la-provincia-de-valencia-en-rgbi-y-de-15-cm-de-resolucion), frente al recinto sur de Pedres Blaves, se distingue un paso estrecho y prácticamente recto desde Gilet hasta el cruce alto de Crist Rei. El extremo bajo (E 732732,68 / N 4395790,44) y el alto (E 732724,00 / N 4395738,02, EPSG:25830) coinciden con el [eje peatonal ICV](https://datos.gob.es/es/catalogo/a10002983-callejero-digital-normalizado-de-la-comunitat-valenciana) **12040724**. La ortofoto y los dos frentes en las fotos respaldan el encaje, pero la sombra no permite contar peldaños. No es el eje OSM 163061728, situado unos 60 m al este, ni la pequeña escalera 1421545163 junto al límite 20/21.
- El MDT ICV 2015 de 1 m da aproximadamente 52,3 → 56,2 → 59,6 → 66,0 m en los puntos del eje, y el MDT IGN 5 m da 53 → 55 → 59 → 66 m redondeados. Ambos apoyan que el acceso sube hacia el sur, no fijan los centímetros de un peldaño. El muestreo en planta del tramo bajo admite 1,8 m de ancho gráfico sin invadir las piezas catastrales; a 2,5 m el contorno ya cruza una parte próxima.
- Se modela de forma **interpretativa solo el arranque de unos 18 m**, con huellas, contrahuellas, banda pavimentada y pasamanos bajo separados. La geometría compartida toma altura del terreno de cada visor. No se reconstruyen los muros laterales ni la parte alta por extrapolación, no se cambian huellas, circulación o colisiones, y no se presenta el detalle como levantamiento. El trazado anterior de OSM no dibujaba este ramal.

## Plaça del Pi, referencia de mobiliario

La [página 3 del mismo PDF](https://semcv.org/images/stories/valencia/olimpiada2023/Provincial/A_camp_provincial_2023.pdf#page=3) aporta dos vistas a ras de suelo de la zona infantil, con pavimento rojo y verde y varios juegos. Sirven como estado de referencia de 2023, no como inventario actual. [SAG menciona una campaña de renovación de jardineras de 2026](https://sag.es/va/noticies/sagunt-installa-jardineres-millorar-lestetica-urbana-infraestructura-verda-local/), sin localizar cada elemento de la plaza. No se colocan ni sustituyen juegos a partir de estas fotos.

## Comprobación local

![El arranque desde la acera y un segundo encuadre sobre el eje, en Atlas antes y en ambos visores candidatos](sector20-pedres-blaves-render.jpg)

Tres cámaras por visor (desde Gilet, cerca del arranque y sobre el eje) sin errores de página en Chromium/WebGL. En ambas candidatas se distinguen los peldaños donde Atlas solo mostraba la ladera. La unión con la acera, los muros, la lectura del tramo alto y las fachadas siguen pendientes. No se verificó un recorrido a pie, WebGPU ni móvil. Doce pruebas de regresión pasan. **Sector 20 abierto.**
