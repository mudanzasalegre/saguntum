# Santa Anna, Plaça del Pi y calles de la manzana

Tanda del sector 20 y su continuidad con el 21. [Fuentes y fotos de Santa Anna](santa-anna-placa-del-pi.md). No incorpora una visita nueva, no altera la navegación y no cierra el sector.

## Qué cambia en el Atlas

Se conservan las huellas, la cubierta existente y las cotas base. Se sustituyen los huecos residenciales genéricos en **dos alzados orientales**, los que se ven desde la plaza:

- **Iglesia**, `cat-3059414YJ3935G_part5-0`, arista 3: portada, hueco central, óculo, remate curvo escalonado y espadaña en el extremo norte, con espesor y dos vanos. El frente de Catastro mide unos 10,2 m en planta; no hay alzado medido. Las proporciones se interpretan a partir de [la vista frontal de Joanbanjo](https://commons.wikimedia.org/wiki/File:Esgl%C3%A9sia_del_convent_de_santa_Anna,_Sagunt.jpg) y [su detalle de la espadaña](https://commons.wikimedia.org/wiki/File:Espadanya_de_l%27esgl%C3%A9sia_del_convent_de_santa_Anna,_Sagunt.jpg), de 2018, CC BY-SA 4.0. El [inventario de julio de 2026](https://www.campaners.com/php/campanar.php?numer=1193) confirma dos campanas, no las cotas de los vanos.
- **Ala de la plaza**, `cat-3059414YJ3935G_part2-0`, arista 5: revoco claro, zócalo de piedra que sigue el desnivel local y huecos más estrechos. La arista mide unos 31,1 m en planta. El ritmo es interpretativo: [la foto de Joanbanjo de 2018](https://commons.wikimedia.org/wiki/File:Fa%C3%A7ana_del_monestir_de_la_mare_de_D%C3%A9u_al_Peu_de_la_Creu_i_santa_Anna,_Sagunt.jpg) no permite medir cada apertura.

No se incorporan las fotos al modelo ni se dan por medidas las fachadas laterales, la escalera, los contrafuertes o el jardín. La espadaña es un modelo exterior simplificado; no representa las campanas individualmente.

## Cruce de calles reutilizable para la siguiente manzana

Con Callejero ICV y Catastro/Atlas en EPSG:25830, recorte E 732835–733030, N 4395680–4395870: **58 registros de portal** en cuatro calles, no 58 edificios: 21 de Cruz Santa Ana, 21 de Dos de Mayo, 8 de Emilio Llopis y 8 de Plaça del Pi. Se cruzan los dos lados de la costura E 733000 sin traer el resto del sector 21. Los números 3–8 de la plaza tienen anclas candidatas para comparación fotográfica; el más cercano no acredita acceso ni frente.

El polígono OSM `1425386115` asociado al entorno del nº 7 tiene **94,78 m²**, de los que **86,49 m²** (91,2 %) solapan con la unión catastral, principalmente con partes 1 y 2 de `3159901YJ3935G`. Quedan **8,29 m²** fuera; no se elimina automáticamente el cuerpo. Debe cotejarse la cubierta y el frente efectivo antes de quitar un volumen visible.

Reproducir con el nuevo `research/geospatial/audit_street_fronts.py`, exportando `Callejero.Portales` como GeoJSON en EPSG:25830. Unir las dos exportaciones de la costura mediante `--extra-portals`, fijar los cuatro nombres con `--street`, usar `--bbox 732835 4395680 733030 4395870 --check-way 1425386115`. El script calcula una unión geométrica, no suma superficies superpuestas.

## Comprobación y límites

![Comparación del Atlas: iglesia y ala de Plaça del Pi](sector20-santa-anna-comparativa.jpg)

En cuatro encuadres locales del Atlas (dos desde la plaza, uno en Creu y uno aéreo) no hubo errores de página. Los dos alzados dejan de parecer bloques residenciales genéricos; la transición con los cuerpos adyacentes, escalera, arbolado y acabados actuales sigue en revisión. La vista equivalente de control en Simulador WebGL2 mostraba todavía la fachada genérica en esta primera tanda, que solo cambiaba Atlas. No se acredita un paseo. La integración posterior se documenta en [Santa Anna en Simulador](sector20-santa-anna-simulador.md). Seis pruebas de regresión de Santa Anna, Crist Rei y Gilet pasan en local.
