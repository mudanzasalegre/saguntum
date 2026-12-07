# Sector 21 · Acera sur de Sant Francesc y cola de fachadas

## Lo que cambia en el Atlas

En Sant Francesc, junto al n.º 27, el Atlas dejaba una banda de tierra entre la fachada y la calzada. El Simulador ya mostraba una acera pavimentada. En el Atlas se añade un tramo de **40,21 m² y unos 20 m de longitud**, siguiendo la rasante existente con un suplemento visual de 10,5 cm. La malla no introduce un bordillo nuevo ni cambia edificios, carretera, colisión o recorrido. Se eligió un tono de piedra neutro; no se pretende reproducir un acabado medido en 2026.

- El [Ayuntamiento anunció la finalización de la renovación en febrero de 2015](https://aytosagunto.es/es/actualidad/el-ayuntamiento-de-sagunto-ha-destinado-m%C3%A1s-de-175-000-a-la-reurbanizaci%C3%B3n-de-la-calle-san-francisco-con-el-ii-plan-de-empleo/), incluidas las aceras entre Cronista Chabret y Districte. Sus enlaces a fotos de la visita devuelven 404. La foto catastral de 2011 del n.º 27 es anterior a la obra.
- Se limita el cambio al lado sur identificado contrastando la [ortofoto ICV 2025, RGBI de 15 cm (CC BY)](https://terramapas.icv.gva.es/0202_2025PVAL0015?SERVICE=WMS&REQUEST=GetCapabilities) con los frentes y ambos visores. Se termina antes del siguiente cruce. No se asigna a la casa un volumen sobre los 6 m² de la parcela municipal ni se da por levantado su bordillo actual.
- Contorno EPSG:25830 en `dist/js/sagunto-sant-francesc-sidewalk.js`. Intersección medida con las huellas detalladas: **0 m²**; distancia mínima **0,057 m**. El corredor queda a **2,839 m** del eje modelado 87555750:5, fuera de su banda de calzada de 5,5 m. No se pinta la banda de aparcamiento ni se afirma que toda la calle esté cerrada.

## Un índice para evitar buscar ficha por ficha

El [ArcGIS PEPCHAS](https://services-eu1.arcgis.com/Et0t50k0BIgKUuLE/ArcGIS/rest/services/PEPCHAS/FeatureServer/0) devuelve **666 registros** para la envolvente del sector 21. El recuento separado coincide con la paginación por el identificador real, `FID`. Distribución: tomo I, 243; II, 4; III, 221; IV, 198. No son 666 fachadas verificadas ni 666 edificios únicos. Los campos Foto y Ficha contienen rutas a archivos, no enlaces de descarga públicos. El índice conserva solo el identificador de ficha y el tomo: los PDF se consultan en el [Archivo Municipal](https://aytosagunto.es/es/ayuntamiento/areas-y-servicios/archivo-municipal/documentos-digitalizados/plan-especial-proteccion-del-conjunto-historico-artistico/).

```sh
python3 research/geospatial/index_sagunt_pepchas.py --ref 32595
```

La clave recuperada para Bon Succés 13 es 32595-04, para el 15 es 32595-03 y para Na Marcena 12 es 32595-17. Cuadran con las cabeceras del tomo I ya contrastadas. La tabla permite ordenar por manzana y buscar una foto desde su referencia, pero ni la fecha de edición del portal ni la ficha antigua acreditan color, uso o alineación actuales.

## Casa de la Juventud: localizada la foto del mural, sin incorporarla

El [artículo municipal de junio de 2026](https://aytosagunto.es/es/actualidad/2026-06-04-siete-nuevos-murales-dan-color-a-las-calles-de-la-ciudad-de-sagunto-gracias-a-la-xi-edicion-del-mes-que-murs/) identifica el mural de Paula Fraile. La [foto municipal IMG_0878](https://aytosagunto.es/media/0ejdzdnf/img_0878_c.jpg) muestra la obra terminada y la placa de Doctor Palos en la esquina. La foto contigua IMG_0829 no es ese mural. La foto, la cubierta roja visible en la ortofoto y el [plano del equipamiento, p. 3](https://aytosagunto.es/media/a0vhvqay/deca_casa_juventud-fir.pdf#page=3) apuntan al frente norte de la nave occidental de la piscina, `cat-3261601YJ3936A_part5-0`, arista entre **E733145,1/N4395971,6 y E733165,4/N4395970,9** en el Simulador. Es una atribución de frente, no la delimitación del paño pintado. La vuelta de esquina y el alcance sobre la medianera alta quedan pendientes de registro. No se copió la foto ni se reprodujo el mural en esta tanda.

## Comprobación

Captura antes y después en Atlas desde **E733197,5 / N4395913,0**, a 1,66 m sobre la rasante, y vista desde 48 m para comprobar la continuidad sin invadir el cruce. Las mismas localizaciones se comprobaron en el Simulador WebGL2; no se modificó ese visor. Las cuatro comprobaciones terminaron sin errores de página. Pasaron 34 pruebas de los sectores 20 y 21, incluidas las comprobaciones del nuevo contorno, rasante y recorte.

![Acera de Sant Francesc antes y después en Atlas, con el Simulador como referencia](sector21-sant-francesc-comparacion.webp)
