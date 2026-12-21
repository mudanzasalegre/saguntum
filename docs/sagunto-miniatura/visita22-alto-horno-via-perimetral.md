# Alto Horno n.º 2 · la vía perimetral no es el borde excavado

**Visita 22, Pabellón y alrededores.** La [fotografía de la curva, 2 de junio de 2023](https://commons.wikimedia.org/wiki/File:Alto_Horno_n2_Puerto_Sagunto_18.jpg) distingue la solera de hormigón, dos raíles sobre traviesas y balasto, y la calzada. La [vista desde la aproximación norte](https://commons.wikimedia.org/wiki/File:Alto_Horno_n2_Puerto_Sagunto_07.jpg) permite reconocer el ramal antes de que gire hacia el lado occidental. Ambas son de 19Tarrestnom65 (CC BY-SA 4.0, enlazadas; no se usan como texturas). El [decreto BIC, anexo I §3.4](https://www.boe.es/diario_boe/txt.php?id=BOE-A-2024-9526) distingue la vía añadida tras la remodelación urbana de la antigua rampa inclinada de carga. El decreto describe su finalidad, no el estado operativo actual.

[Plano esquemático de los controles](visita22-alto-horno-via-perimetral.svg) · [lecturas y consultas WMS reproducibles](../../research/validation-v22/horno-perimeter-rail-controls.json).

| Sector | Lectura frente al eje digital |
|---|---|
| Norte | En tres vuelos los raíles continúan hacia la mediana. Un control claro se ve **unos 30 m más al norte** que el extremo digital. El extremo del recorte no es el final real de la vía. |
| Oeste | En tres controles el eje digital queda **unos 2,4–2,7 m** por dentro. La traza visible va junto a la calzada, no junto al cerramiento excavado. En el control O700 se descartó la lectura de 2021 por sombra. |
| Sur | En cuatro controles la distancia en planta al eje digital es **unos 3,2–5,0 m**. La vía y la línea exterior de marcas de calzada no son el mismo elemento. |

Se leen a mano centros aproximados entre los dos raíles en PNOA 2021 y 2024 e ICV 2025, con estaciones coincidentes en ETRS89 / UTM 30N. La separación entre lecturas de los vuelos llega a aproximadamente 0,5 m. No equivale al error absoluto ni es una medición de ancho de vía. Las cifras comparan cada centro medio con el segmento más cercano de los 25 vértices digitales guardados en `horno-context.json` del commit `e813921`. El tamaño del píxel solicitado al servicio no es la resolución del vuelo.

### Control en planta del enlace norte

Una comprobación sobre la malla digital de `2b365a2` descarta **prolongar la vía por uno de sus extremos actuales**. En N350 el centro observado pasa a 3,71 m del primer segmento digital y su proyección cae dentro del segmento, no en el extremo. En N405 pasa a 1,93 m del segundo. N80 dista 31,88 y 31,89 m de los dos extremos; esa cercanía relativa no identifica una unión. La dirección del tramo más al norte es de unos 8° desde el norte de cuadrícula; la salida del primer segmento digital, unos 73°.

La [comprobación reproducible](../../research/validation-v22/check_horno_north_rail.py) usa las seis lecturas norte ya publicadas, sin volver a digitalizar ortofotos. De 42 puntos de prueba (siete posiciones transversales ilustrativas por estación, hasta ±1,25 m), 17 caen dentro de triángulos de acera del modelo, repartidos en 5 de las 6 secciones. En N80, N290 y N405 también coincide el punto central. Los desplazamientos de prueba **no miden el ancho de vía**; el solape es con la acera representada, no necesariamente con la acera real. El MDT05 que alimenta el contexto da 4,70–5,00 m en los seis centros, pero a 5 m de paso no resuelve el encuentro entre solera y bordillo.

[El arquitecto Carmel Gradolí, entrevista de 2013, respuesta 7](https://patrindustrialquitectonico.blogspot.com/2013/10/entrevista-al-arquitecto-carmel-gradoli.html?m=0) describe cómo la rehabilitación rehízo el encuentro viario con la mediana. No aporta la sección ni el extremo construido de la vía. Falta un perfil medido que distinga solera, balasto y bordillo, y una vista que registre la terminación. Hasta entonces no se añade un tramo ni se modifica el trazado, las cotas, la acera o el recorrido.

### Un tercer tramo de carril en la aproximación

Una [vista a pie de Europa Press publicada por Radio Valencia el 3 de mayo de 2024](https://cadenaser.com/comunitat-valenciana/2024/05/03/se-cumplen-cuatro-decadas-del-cierre-de-altos-hornos-del-mediterraneo-primero-fue-un-simbolo-de-derrota-pero-ahora-representa-la-dignidad-de-un-pueblo-radio-valencia/) muestra el lecho de grava entre el firme de la hilera de palmeras y el bordillo de la calzada. El frente inclinado del pabellón y el pedestal con el fondo de cuchara sitúan el encuadre en la aproximación norte. Entre los perfiles principales se distingue un tercer tramo corto de carril. La ortofoto archivada deja entrever otra traza en ese ámbito, sin resolver bien sus extremos. No se identifica como una aguja operativa, ni se afirma que la vía se bifurque o siga más allá. La foto no tiene fecha de toma confirmada; se cita la de su publicación.

El modelo de la visita sólo dibuja dos raíles paralelos sobre un eje de 25 vértices. Este contraste no fija una sección, rasante o ancho de vía, ni identifica un paso peatonal. Se enlaza la referencia sin copiar la imagen y se conserva la geometría existente.

Se ha actualizado la fototeca y la nota de fidelidad de la parada, **no la geometría, los pasos, el acceso, la calzada o la navegación**. Para rectificar juntos el tramo norte, la curva y el balasto faltan cotas de solera y un registro continuo del lado este y de la terminación de los raíles. No se conectan por suposición los extremos ni se señala la vía como un itinerario transitable.

[Prueba de fototeca](../../research/validation-v22/horno-perimeter-rail-plan-qa.json): **4/4** en Atlas clásico, progresivo, Simulador en plano y iPhone 13 mini emulado en ligero. Se conservaron las tres fotos y el enlace al estudio del pabellón audiovisual, y se comprobó el salto a Memoria. No se descargó malla, no se probó el 3D ni hardware físico.
