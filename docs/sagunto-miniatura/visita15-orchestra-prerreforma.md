# Visita 15 · El suelo de la orchestra antes de 1990

![Vista y detalle antes y después de corregir el suelo de la orchestra](visita15-orchestra-prerreforma-contraste.webp)

Al cambiar a «Antes de la reforma», una franja del relieve actual sobresalía por encima del suelo histórico de la maqueta, justo entre las gradas y la plataforma de 1970. Ahora ese relieve queda por debajo de la superficie existente. En el modelo histórico se ve un suelo mate, ligeramente granuloso, más cálido en la media luna y más neutro junto al tablero. El contorno, la cota del suelo, las gradas y los peldaños de la maqueta no se han movido. No cambia el Teatro actual.

## Qué muestran las fuentes

- [Antonio Almagro, estudio de 1979, lámina III](https://rodrick.uv.es/rest/api/core/bitstreams/aa8a6ab1-f6c7-427f-b60d-fdeab6c172de/content#page=18): vista desde el oeste, con el espacio libre entre los primeros asientos y la plataforma. La [lámina IV](https://rodrick.uv.es/rest/api/core/bitstreams/aa8a6ab1-f6c7-427f-b60d-fdeab6c172de/content#page=19) muestra el mismo encuentro desde la escena. El blanco y negro no sirve para fijar el color.
- [Fundación Arquia, p. 6](https://fundacion.arquia.com/files/public/media/NmdNhaVFnqAh8SgaS4cCRV69rKs/MzU1NjE/MA/f_pdf.pdf#page=6) y [Prósopon, p. 82](https://prosopon.es/wp-content/uploads/2024/02/m7.pdf#page=82): dos vistas en color sin fecha de toma consignada. Apoyan la diferencia visual entre el espacio abierto, la piedra de la cávea y el tablero claro. No permiten identificar la composición exacta del suelo o una junta entre acabados.
- [Dossier de la Universitat de València, p. 6](https://parnaseo.uv.es/blogtheatrica/wp-content/uploads/2008/02/Dossier-Visita-Teatro-Romano-de-Sagunto.pdf#page=6): relación entre las gradas, la explanada y los escalones de la plataforma, antes de la rehabilitación.

El acabado se genera sin copiar fotos. El recorte de altura sigue la huella ya dibujada con un margen para que la malla no vuelva a invadirla; es un ajuste de visualización, no un levantamiento de la rasante anterior a 1990. No añade losas, mobiliario, accesos ni superficies transitables.

## Comprobaciones

Con el muestreador del relieve regional de 2 m y las capas históricas de terreno reales del Atlas y del Simulador, en **420 puntos del suelo** pasamos de 118 intersecciones que lo tapaban a cero en Atlas y de 96 a cero en Simulador. En la escena histórica se conservan las 39 mallas y sus 30.307 posiciones; solo cambia el material de la orchestra y el terreno bajo su huella. Los 706 puntos de control fuera del rectángulo de la intervención conservan la misma altura.

Se verificó el enlace nuevo de la lámina III en el archivo histórico a 390 y 980 px mediante los componentes de cada visor. La lámina compara dos encuadres reproducidos en WebGL con el ensamblaje histórico y el terreno del Simulador, no la aplicación completa. La prueba `node research/validate-theatre-pre-reform-orchestra.mjs` repite las 420 comprobaciones del terreno. El Site no se ha actualizado.
