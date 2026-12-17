# Visita 16 · Tres Castellets: terreno del lienzo bajo

![Comparación y control de terreno en Atlas y Simulador](visita16-tres-castellets-lienzo-bajo-mdt-visores.webp)

Se ajusta el apoyo del lienzo bajo, al norte del hueco B, sin trasladar la muralla. Los perfiles de la [comprobación anterior](visita16-tres-castellets-ejes-control.md) mostraban que en la estación 24–36 m el terreno del modelo quedaba unos nueve metros por debajo de los retornos de suelo. El hueco B sigue siendo una interrupción cartográfica: no se le ha añadido arco ni se ha abierto el paso.

La corrección se limita a un recorte del **modelo de terreno** del ICV, hoja 0668, LiDAR PNOA 2015, resolución original de 1 m. Usa una transición de 12 m hacia las laderas vecinas, no un desplazamiento uniforme aplicado al muro. En el Atlas sólo se subdividen las caras que tocan el recorte sobre la malla ya dibujada; en el Simulador se utiliza una malla local separada del resto del Castillo. Se conserva la planta, y el apoyo y la coronación del lienzo se reajustan a la nueva rasante. No se recompone piedra histórica no documentada ni se crean peldaños, superficies transitables o caminos.

## Control de la corrección

- En la banda de 24–36 m, el error cuadrático medio (RMS) bajó de 9,60 a 0,82 m en Atlas y de 9,62 a 0,79 m en Simulador, en los mismos 47 retornos de suelo. Son comparaciones frente a los retornos nativos observados, no un levantamiento independiente ni la precisión de todo Tres Castellets.
- Los controles de las cotas A y B y dos referencias del oeste permanecen sin cambios; el umbral no alcanza las casas. Se conservan las 1.704 muestras de las trazas del Castillo en la prueba aislada, tanto con malla completa como de contexto. El Simulador mantiene las tres teselas anteriores del relieve y el contacto de los ocho puntos de sendero comprobados en la repisa central.
- Antes y después desde la misma cámara en Atlas y Simulador, con WebKit emulado; alternativa en plano a 375 px. No son pruebas en un teléfono físico ni una confirmación de accesibilidad.

Fuente: [ICV, LiDAR PNOA 2015 de la provincia de Valencia](https://dadesobertes.gva.es/es/dataset/lidar-2015-de-05-puntos-por-metro-cuadrado-de-la-provincia-de-valencia), MDT de 1 m, hoja 0668, © SCNE / Institut Cartogràfic Valencià, CC BY 4.0. Recorte y adaptación propios.
