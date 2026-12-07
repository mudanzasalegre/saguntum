# Sector 21 · Anexo de Berenguer y frente del Carrer del Castell

Control de correspondencia antes de intervenir. No modifica mallas, alturas ni accesos.

| Portal ICV | Coordenada E / N · EPSG:25830 | Parte de huella más próxima en la tesela territorial |
|---|---|---|
| Berenguer 5 · `705326` | 733355,27 / 4395633,70 | `cat-3558201YJ3935G_part2-0`, dentro de la parte; la parte 1 de la misma parcela queda a 3,83 m |
| Sagrari 17 · `702424` | 733366,56 / 4395643,70 | `cat-3558202YJ3935G_part3-0`, a ~0,03 m |
| Berenguer 3 · `705809` | 733339,04 / 4395629,90 | `cat-3458806YJ3935G_part1-0`, dentro de la parte |
| Castell 23 · `703172` | 733452,69 / 4395617,12 | `cat-3558701YJ3935H_part2-0`, dentro de la parte |
| Castell 38 · `708532` | 733448,85 / 4395555,82 | `cat-3557912YJ3935H_part1-0`, dentro de la parte |

Las distancias enlazan material de referencia y geometría servida, no acreditan el punto de la cámara ni el replanteo de los huecos.

## Berenguer: mantener el anexo abierto que ya existe en el modelo detallado

La [nota municipal de agosto de 2025](https://aytosagunto.es/es/actualidad/2025-08-04-concluye-la-primera-fase-de-las-obras-en-el-inmueble-anexo-a-la-casa-dels-berenguer/) separa demolición parcial, estabilización y arqueología de la consolidación futura. La [imagen 7417](https://aytosagunto.es/media/afxjjexz/img_7417_c.jpg?width=850) enseña el centro de visitantes, no el anexo. Las [fotos 7441](https://aytosagunto.es/media/lomp0e2s/img_7441_c.jpg?width=850) y [7460](https://aytosagunto.es/media/yvyjgfkx/img_7460_c.jpg?width=850) muestran huecos, muros y restos de un arco; la [7454](https://aytosagunto.es/media/l4rmazpn/img_7454_c.jpg?width=850) es un detalle de fábrica, no un alzado. La [foto catastral del anexo](https://ovc.catastro.meh.es/OVCServWeb/OVCWcfLibres/OVCFotoFachada.svc/RecuperarFotoFachadaGet?ReferenciaCatastral=3558201YJ3935G) lleva fecha EXIF de 2014 y sí enseña la fachada anterior, más alta. No inferir el estado posterior a partir de ella. El [expediente 1083935Q / 46/22-C, Junta de junio de 2026](https://aytosagunto.es/media/gehdg0d1/extracto-web-jgl260612.pdf#page=2) es de servicios de redacción y dirección; la ficha de visita ya lo distingue de una ejecución final.

La tesela `6_-2` conserva dos partes genéricas del n.º 5 con alturas de 8 y 9 m. Sin embargo, [el modelo dedicado](../../dist/js/berenguer.js) representa **un anexo sin cubierta completa y dos arcos interpretativos**; ambas partes y las cuatro del centro vecino figuran en las exclusiones principales del conjunto. No hay motivo para derribar otro cuerpo en la escena cercana ni sustituir todos los datos catastrales. Si se observa un techo anterior en el Simulador al cambiar de distancia, comprobar qué representación y exclusiones están activas en ese encuadre antes de tocar volumen o cubierta. No abrir una conexión pública sin evidencia.

## Castell 38: referencia específica para una fachada actualmente genérica

La [foto catastral del 30-06-2014](https://ovc.catastro.meh.es/OVCServWeb/OVCWcfLibres/OVCFotoFachada.svc/RecuperarFotoFachadaGet?ReferenciaCatastral=3557912YJ3935H) muestra el arco de madera con reja en el frente pétreo y dos huecos superiores. El arco ancho a la izquierda es otra entrada: no trasladar todo el encuadre a la parte que contiene el portal no. 38. [Camino del Cid](https://www.caminodelcid.org/en/node/20906) y [Caminos de Sefarad, p. 12](https://caminosdesefarad.com/wp-content/uploads/2023/05/Sagunto-web.pdf#page=12) identifican la jamba derecha con la pequeña ranura conservada. No es una referencia de todo el interior ni de dimensiones.

Para validar un primer cambio: anclar el frente de `cat-3557912YJ3935H_part1-0` al portal ICV y comprobar orientación; el borde oriental próximo mide aproximadamente 4,7 m en los datos servidos. La parte posterior del mismo inmueble queda aparte. Ambas partes están en `juderia-context.json` y en su lista de exclusiones del caserío genérico; para el encuadre cercano, contrastar el dueño **`juderia-context.js`** antes de cambiar el constructor general y verificar el worker del Simulador. Usar muros pétreos, arco y huecos documentados, conservando techo y niveles; no copiar píxeles, plantas, puerta contigua ni cartelería. Los encuadres caminados [Castell](https://s2.wklcdn.com/image_71/2159496/33834593/21817868.700x525.jpg) y [subida](https://s0.wklcdn.com/image_71/2159496/33834592/21817866.700x525.jpg) apoyan el relato del corredor, pero no se identifican en ellos el portal 38 o el cruce sur.
