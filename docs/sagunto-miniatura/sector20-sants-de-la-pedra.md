# Sector 20 · Glorieta de Sants de la Pedra y Sant Cristòfol

## Qué estaba mal

En el borde norte del sector 20, el Atlas representaba la calzada de la glorieta como trozos de adoquín genérico. Entre las piezas se colaba el terreno, sobre todo al oeste, y el dibujo no concordaba con el asfalto que ya mostraba el Simulador. La glorieta cruza N4396000; se comprueba la geometría entera, sin recortarla por el límite artificial del sector.

No faltaba necesariamente un ramal de 10 m. El [Callejero del ICV](https://terramapas.icv.gva.es/0901_Viarias?SERVICE=WFS&REQUEST=GetCapabilities) traza el arco sur como línea 12066004, **10,34 m**. La auditoría encontró **4,26 m** de ese eje a ≤4 m de otro eje. La ortofoto muestra ambos trazados dentro de la misma calzada. El dato de cobertura de ejes no prueba que falte un carril ni autoriza a duplicarlo.

## Corrección y fuentes

- Se sustituye **solo el firme visual** de siete tramos del anillo en Atlas por una banda continua adaptada al terreno. El acabado liso continúa en los accesos cartografiados. El centro queda sin pavimentar; no se añade tráfico, ruta, señalización, vegetación ni bordillo tridimensional. Puente, caminos, anchos de los accesos y red de navegación conservan su geometría de origen.
- La [ortoimagen verdadera ICV 2025, RGB de 15 cm](https://datos.gob.es/es/catalogo/a10002983-ortofoto-de-2025-de-la-provincia-de-valencia-en-rgbi-y-de-15-cm-de-resolucion) muestra la isleta y el anillo alrededor de E732863,7/N4395999,6. Recorte E732810–732930/N4395940–4396060, EPSG:25830. Se ajustan dos elipses: semiejes interiores 8,5 y 7,9 m; exteriores 14,5 y 13,9 m. Son una aproximación visual del firme, no límites legales, medidas de bordillo o secciones de obra.
- [Ortofoto con las dos trazas y la costura](sector20-sants-de-la-pedra-orto.jpg). El arco magenta es el eje ICV, las líneas cian delimitan la malla y la línea blanca marca el borde de la cuadrícula.
- OSM conserva sus arcos 1291000557, 1291000558, 22922664 y 1167134221/2/5/6 para las consultas de red. El documento municipal [pleno del 28/09/2006, p. 35](https://aytosagunto.es/media/jarelwef/pv060928.pdf#page=35) documenta la relación de la rotonda con el acceso al puente. Se usa como contexto histórico, no como levantamiento actual.

## Comprobación local

[Comparación en Atlas y Simulador](sector20-sants-de-la-pedra-comparacion.jpg). El anillo ya era continuo en el Simulador y se conserva sin una malla duplicada. El Atlas alinea el encuentro sudoeste con un empalme visual de 3,3 m en total, 5,8 m de ancho, solapado con el extremo original y el anillo. No se altera el puente ni se extrapola el firme a las aceras.

[Malla de 238 sondeos](sector20-sants-de-la-pedra-muestras.tsv) sobre la geometría renderizada del Atlas: en el interior conservador del anillo sube de **36 a 76 de 76** puntos con pavimento por encima del terreno; ninguno de los 47 puntos interiores de la isleta recibe la nueva malla. El relieve muestreado es idéntico antes y después. Se excluyen del recuento interior las bandas de incertidumbre en los dos perímetros. Tres pruebas del módulo superadas. Esto no certifica alturas reales, accesibilidad ni el resto del sector.
