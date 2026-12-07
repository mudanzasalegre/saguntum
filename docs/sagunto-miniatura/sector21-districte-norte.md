# Sector 21 · Del Districte a Doctor Palos

## Fachada de la parroquia del Bon Succés

Es la parroquia del Districte, no la ermita de Santa Anna. La fachada curva hacia la plaza corresponde a la parte `cat-3161602YJ3936A_part5-0`, no a toda la nave. El material genérico del Atlas y del Simulador le dibujaba pisos, ventanas rectangulares y puertas de comercio. Para el frente sur, la revisión reproduce los tres ventanales apuntados, la puerta de reja central, el pequeño óculo a la izquierda según se mira, los pilares y la modulación en ocre. Es geometría y color procedurales sobre el frente existente: no se copian texturas fotográficas. La composición es interpretativa y las cotas del edificio no cambian.

Registro: Atlas, aristas 2/1/0 de oeste a este; tesela detallada `6_-2` del Simulador, aristas 8/9/10, con dos remates en 7 y 11. Se exige normal exterior hacia el sur y rango de altura y longitud; no se aplica a la nave ni al anillo interior. No se toca la planta, la cubierta, la rasante, las colisiones o la navegación. No se puede inferir de las fotos la altura actual de torre o cubierta ni trasladar al modelo las medidas de un proyecto de campanario. Las fachadas laterales y su secuencia de luces quedan para otro registro de aristas y fotos.

Fuentes de proporción: [Joanbanjo, foto del frente (9 de abril de 2018), CC BY-SA 4.0](https://commons.wikimedia.org/wiki/File:Esgl%C3%A9sia_de_la_Mare_de_D%C3%A9u_del_Bon_Succ%C3%A9s_de_Sagunt,_fa%C3%A7ana.jpg) y [Catastro, referencia 3161602YJ3936A (EXIF 30 de junio de 2014)](https://ovc.catastro.meh.es/OVCServWeb/OVCWcfLibres/OVCFotoFachada.svc/RecuperarFotoFachadaGet?ReferenciaCatastral=3161602YJ3936A). Son referencias históricas, no certificación del acabado de 2026.

## Sant Francesc 27: parcela y edificio no son lo mismo

El [expediente municipal 1901883E, pp. 26–28](https://aytosagunto.es/media/bfcnyfpr/pv250605-anonimitzada.pdf#page=26) distingue el inmueble `3360304YJ3936A` al sur de una tira municipal independiente. El croquis incorporado a la página 27 deriva de cartografía de Catastro, no de una nueva medición de campo. Sus cuatro vértices en EPSG:25830 son **(733192,63; 4395905,44), (733196,00; 4395906,11), (733196,37; 4395904,55) y (733193,10; 4395903,56)**. El polígono tiene 6,059 m²; coincide con la parcela `3360320YJ3936S` en la descarga INSPIRE de agosto de 2026 y no se superpone con la parcela del edificio. En la tesela detallada no hay una pieza edificada independiente para la tira; los 0,027 m² de intersección con la parte 2 de la casa son compatibles con redondeo de coordenadas a 0,1 m. No justifican recortar la pared.

La foto catastral del n.º 27 (EXIF 9 de noviembre de 2011) muestra una puerta, un hueco alto y la teja de alero. La ortofoto ICV 2025 sitúa el tramo de calle y la cubierta por detrás de la tira, pero la sombra no permite atribuir el acabado actual ni la cota del bordillo. No se levanta un volumen de tres plantas sobre la tira, no se usa el PB+II del expediente como medición, y no se reconstruye el acabado de calle a partir de la foto de 2011.

## Roma 9: el límite cruza Catastro, no el polígono OSM

Referencia oficial del [Centro Cultural Mario Monreal](https://aytosagunto.es/es/ayuntamiento/areas-y-servicios/cultura-y-educacion/departamento-de-cultura/centros-culturales/centro-cultural-mario-monreal/). No usar el punto situado al norte del corte para asignar el edificio. La [huella OSM 733325340](https://www.openstreetmap.org/way/733325340), proyectada a EPSG:25830, queda 0,06 m al norte de N4396000; su intersección con el sector 21 es 0 m². La parcela catastral **3162603YJ3936A** sí cruza: 33,960 de 732,956 m² quedan al sur. En las piezas detalladas del modelo cruzan las partes **1, 4, 6 y 11**, con **33,675 m²** en el 21. Las cuatro las sirve la tesela norte `6_-3`, no `6_-2`. No duplicarlas ni cortarlas por el límite. El juzgado de Doctor Palos 24 es otra parcela (`3162604YJ3936A`) y no es una banda del centro cultural.

El [proyecto ejecutado y las fotos de Diego Opazo](https://www.estructurassingulares.com/proyectos/centro-cultural-mario-monreal/) acreditan el retranqueo de la planta baja bajo cuatro altos en la fachada principal y lamas verticales en ambos frentes. Eso no autoriza a rebajar una pieza en la cara del juzgado sin registrar a qué parte y a qué frente corresponde la foto. La luz estructural de 12 m no es una anchura medida de fachada. Se conserva la propiedad de tesela y se deja el posible ajuste de la cara de Roma para una pasada con la manzana del norte.

Cartografía del contraste: [Catastro INSPIRE, parcelas de Sagunt](https://www.catastro.hacienda.gob.es/INSPIRE/CadastralParcels/46/46222-SAGUNTO%20SAGUNT/A.ES.SDGC.CP.46222.zip), [ICV, ortofoto 2025 RGBI 15 cm](https://terramapas.icv.gva.es/0202_2025PVAL0015?SERVICE=WMS&REQUEST=GetCapabilities) y división original de sectores de 500 m. Son notas de comprobación, no cierre del sector.

## Comprobación en los dos visores

Cámara de partida **E733071,2 / N4395878,5**, a 1,66 m sobre el terreno, fijada hacia **E733075 / N4395899,2**. Se repitió el encuadre antes y después en Atlas y en el Simulador WebGL2; no se registraron errores de página. La pasada norte cargó simultáneamente `6_-2` y `6_-3` en el Simulador. En Sant Francesc 27 la acera existe en el Simulador pero en Atlas queda arenosa junto a la línea de fachada: es un pendiente de pavimento, no una prueba de que falte una calle. Las 32 pruebas de las dos cuadrículas pasaron, incluidas las dos que verifican las aristas exteriores del frente parroquial.

![Antes y después de la parroquia del Bon Succés en Atlas y Simulador](sector21-parroquia-bon-succes-comparacion.webp)
