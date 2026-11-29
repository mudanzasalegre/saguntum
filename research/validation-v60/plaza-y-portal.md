# La plaza a los pies del Calvario

La parada **La plaza y el portal del Calvario** sitúa al visitante en la llegada desde el barrio. La **estación I** ofrece una segunda vista frontal del arco. Los dos enlaces conservan sus identificadores de la visita anterior.

![Vista desde la plaza en el Atlas. La franja de adoquines llega a la portada y la escalera lateral sube junto al muro izquierdo.](plaza-calvario.jpg)

| Fuente | Qué permite leer | Decisión en el Atlas |
| --- | --- | --- |
| [Visita de junio de 2016 del Col·lectiu pel Patrimoni Saguntí](https://pelpatrimonisagunti.blogspot.com/2016/06/cronica-de-la-visita-al-calvari-de.html) | La vista frontal muestra la relación entre el hueco y el contorno, la posición de los tres retablos, las impostas y el zócalo. La fotografía lateral recoge la casa de revoco rosado, los cipreses y los cantos rodados. | Frente blanco, anchura de la portada de unas 3,2 veces la luz del arco y altura hasta la coronación de unas 2,8 luces. Son proporciones estimadas en la fotografía frontal. |
| [Levante-EMV, imagen del 17 de noviembre de 2023](https://www.levante-emv.com/videos/el-camp-de-morvedre/2023/11/17/vandalizan-pintadas-entorno-calvario-sagunt-94765920.html) | Desde el eje de aproximación se distinguen el enlosado rojizo, los paños laterales de cantos, las líneas claras y el descansillo. A la izquierda, la escalera sube en diagonal hacia el muro con barandilla en aspa. A la derecha queda la señal. | Pavimento continuo, dos campos de textura, meseta de piedra de extremo a extremo, umbral, escalera con peldaños sólidos, farol y señal. |
| [Itinerario fotográfico de J. G. Lepervanche Valencia, 2022](https://storymaps.arcgis.com/stories/623b6e0c31154f5c87211f09f0c751d9) | El recorrido permite comparar el portal desde los dos lados y seguir su relación con la primera subida. | Las hornacinas se abren hacia la calle. El muro posterior cierra sus fondos. El paso central atraviesa las dos caras y continúa hasta el camino. |
| [Ortofoto PNOA de máxima actualidad, IGN](https://pnoa.ign.es/web/portal/pnoa-imagen/visualizadores-y-servicios-web), [red peatonal OSM](https://www.openstreetmap.org/way/733046160) y [área peatonal cartografiada](https://www.openstreetmap.org/way/733056578) | La ortofoto muestra un espacio ancho entre el recinto y las parcelas residenciales. El polígono peatonal de OSM incluye calles contiguas. El extremo del eje del camino cae al interior del umbral visible. | Registro del portal junto a la esquina catastral y del empedrado en el espacio exterior visible. Un corto tramo enlaza con el camino cartografiado. Las plantas de las casas proceden de los datos catastrales del Atlas. |

Las imágenes corresponden a estados y fechas diferentes. La reconstrucción representa la disposición contemporánea que comparten las fotografías. La dimensión absoluta de la portada, el despiece del pavimento, la pendiente, el número de peldaños laterales y la posición individual de los árboles son interpretativos. Los pequeños paneles pintados tienen motivos originales y esquemáticos. Las fotografías de referencia se consultan en sus publicaciones.

## Comprobación en el modelo

Desde la raíz del proyecto, `node research/validation-v60/check-entrance.mjs` comprueba la continuidad de los tres paños de pavimento, las cotas de la meseta y el umbral, el paso abierto y el fondo de las tres hornacinas sobre dos resoluciones del terreno. `node research/validation-v59/export-calvario-cameras.mjs` contrasta las 32 paradas, las 64 cámaras de la visita territorial y los dos modos del plano.
