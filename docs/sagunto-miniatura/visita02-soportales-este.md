# Visita 02 · suelo de los soportales orientales

En los números 1 a 5, las losas de los soportales acababan antes de llegar al adoquinado general. En Atlas y Simulador se veía una franja lisa de terreno entre las columnas y la plaza. Ahora el adoquinado llega al borde de cada rellano. Se mantiene la pendiente y los pequeños desniveles de los umbrales, sin añadir una rampa ni un bordillo genérico.

[Antes y después en Atlas y Simulador](visita02-soportales-este-visores.webp). Cada pareja usa el mismo encuadre WebGL2. La franja nueva se recorta contra las cinco losas, los pavimentos existentes y las huellas ya registradas.

## Fuentes y alcance

- [Fichas municipales, PEPCHAS Tomo I, PDF 179–183](https://aytosagunto.es/media/y1zhyqmy/04-95pl_tomoi_opt.pdf#page=179), y huellas ya registradas en el modelo: sitúan los frentes y los porches. No son un levantamiento actual de los umbrales.
- [Vista de Joanbanjo de abril de 2018](https://commons.wikimedia.org/wiki/File:Pla%C3%A7a_Major_%28Sagunt%29.jpg) e [ICV 2025, ortofoto de Valencia](https://datos.gob.es/es/catalogo/a10002983-ortofoto-de-2025-de-la-provincia-de-valencia-en-rgbi-y-de-15-cm-de-resolucion): contraste de la continuidad y el acabado general de plaza, no se usan como texturas. Ni las fotos ni la ortofoto acreditan el trazado exacto y el estado de cada rejilla de drenaje. No se añaden rejillas.

## Comprobaciones

- De las 1.350 posiciones medidas en el modelo frente a diez vanos, 290 sólo tenían terreno; ahora todas tienen superficie pavimentada. La franja añade unos 53,75 m² en la malla de prueba. En sus 2.134 centros de triángulo no se encuentra una segunda superficie de pavimento.
- La altura de suelo registrada por el Simulador se comprueba por separado de la malla visible. Se comprueban tres líneas longitudinales y tres líneas por acceso; no se interpreta como una declaración de accesibilidad física.
- El trabajador distribuido se reconstruye y se comprueba por separado. La malla ligera y el índice móvil resultan idénticos: ese nivel de detalle mantiene la misma representación simplificada. Catálogo, fotografías y paradas no cambian.
- **Filtro de paso en vivo.** En la escena cargada del Simulador se comprobaron 100 puntos con su filtro de colisión, antes y después. Se mantiene la misma admisión de paso en esos puntos (100/100 después, 100/100 antes); se comprueba la cota pavimentada en 100/100. Las pruebas muestrean la zona y no certifican el recorrido físico de la calle.
- Las pruebas de conjunto conservan las 32 paradas de Plaça Major y Santa María. No se ha actualizado el Site.

[Valores y alcance de las pruebas](visita02-soportales-este-qa.json).
