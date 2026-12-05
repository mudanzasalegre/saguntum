# Sector 20 · Encuentro de Gilet con José Lerma y Plaça del Pi

Esta comprobación distingue dos defectos que se parecían en pantalla. El centro de Gilet ya estaba a cota de render; algunos paños de la embocadura de José Lerma y Plaça del Pi se hundían en el terreno. Más al oeste, la abertura hacia la terraza baja es una cuestión de planta, no de altura.

![Ortofoto ICV 2025 y puntos de comprobación](sector20-gilet-encuentro-icv.jpg)

- **Nodo común:** E 733007,185 / N 4395731,339. Gilet `22922669`, José Lerma `162957593` y la salida de Plaça del Pi `163061732` ya coinciden en planta. El punto central estaba dibujado 7 cm por encima del terreno del Atlas, gracias a la corrección anterior.
- **Paños contiguos:** los rayos verticales sobre la malla de calles detectaron puntos entre 1,9 y 7,4 cm *por debajo* del relieve todavía en la boca del cruce. Se ajustan solo los triángulos existentes de José Lerma y la salida de la plaza en los primeros 8 m desde el nodo, con 3 m de transición. Se eleva únicamente lo que quedaba por debajo de la cota visual de contacto; no se bajan los paños altos y no se cambia planta, color, anchura, relieve ni navegación.
- **Banda lateral:** en E 732990,185 / N 4395733,639 el rayo no encuentra ningún triángulo de calzada. La [ortofoto verdadera ICV 2025](https://datos.gob.es/es/catalogo/a10002983-ortofoto-de-2025-de-la-provincia-de-valencia-en-rgbi-y-de-15-cm-de-resolucion) muestra dos bordes largos en la terraza, no un pavimento continuo a cotas iguales. El perímetro `733182269` se cartografía como área peatonal a nivel inferior; no se tiende una banda sobre el desnivel ni se alteran la escalera y la calle. Falta un alzado registrado del borde para detallar el encuentro.
- **Simulador:** la vista de control [en la comparación de sectores](sector20-costura-21.md) ya presentaba calzada continua en el eje. Esta corrección no cambia el Simulador ni confirma los acabados exteriores.

Cuadrícula local de rayos en EPSG:25830. Se compara la primera intersección vertical con las mallas de calles a la cota del terreno visible en cada punto, no con una nivelación de obra. Ortofoto: Generalitat Valenciana / ICV, 2025, RGB de 15 cm, CC BY. [Fotos municipales posteriores a las obras](https://aytosagunto.es/es/actualidad/2025-11-26-finalizan-las-obras-en-las-calles-caballeros-jose-lerma-y-gilet/) como referencia de materiales, no como medición de ese borde.

![Antes y después con la misma cámara en el Atlas](sector20-gilet-encuentro-atlas.jpg)

**Verificación:** 140 rayos antes/después, mismo relieve y misma cobertura en planta en todos; ningún rayo empezó o dejó de dar sobre una malla. Los cuatro puntos enterrados de la boca del cruce pasaron a +7 cm; el punto lateral sigue sin pavimento dibujado. [Tabla de rayos](sector20-gilet-encuentro-rayos.tsv). Dos capturas locales con WebGL en la misma cámara, sin errores de página. Pasaron 12 pruebas Node del cambio y de las funciones cercanas de contacto.
