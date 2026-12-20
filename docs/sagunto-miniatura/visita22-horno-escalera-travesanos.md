# Visita 22 · travesaños de la escalera sobre el tubo anular

**Parada 13, «El recorrido de mantenimiento».** Las imágenes distinguen pasamanos y dos líneas intermedias en los tramos inclinados junto al anillo, por encima de la zanca. El modelo anterior sólo dibujaba un pasamanos. La maqueta incorpora dos barras finas a cada lado del tramo digital que sube de y local 5,70 a 10,40. Esto interpreta la sección visible, no la altura de obra, el color exacto, el número real de montantes ni las uniones a la plataforma.

- [Diana Sánchez, visita del 23/10/2012, foto 8](https://patrindustrialquitectonico.blogspot.com/2012/11/visita-al-horno-alto-de-puerto-de.html): recorte [515,535,915,815] del original 1600 × 1065. En la vista desde el pabellón se distinguen los dos travesaños entre pasamanos y zanca, el descanso rectangular y el tubo plateado.
- [María Sanz, vista publicada en 2025](https://media.traveler.es/photos/68da9f0b42fb25723ce26600/master/w_1600,c_limit/IMG_20250725_185933.jpg): recorte [10,1810,535,2650] del original de 1600 × 2844; misma relación tubo, descanso y peldaños abiertos, desde fuera. [19Tarrestnom65, Commons 22, 02/06/2023](https://commons.wikimedia.org/wiki/File:Alto_Horno_n2_Puerto_Sagunto_22.jpg): contrapunto en el recorte EXIF orientado [2770,2330,3456,3150]. Las fotos se enlazan, no se usan como texturas, y no resuelven la unión del piso oculta por la perspectiva.
- [Sección 3.2 de la rehabilitación](https://www.contrastapips.com/IHACM/IBP/Port/HORNO-03-2.pdf): orden de plataforma de colada, tubo anular y primera pasarela. No es un levantamiento del extremo de la escalera ni fija sus cotas físicas.

## Alcance y controles

Se usan sólo los seis paños sostenidos por los montantes existentes a cada lado (índices 0–24 de 27 peldaños digitales); las cuatro barras terminan sobre el último montante, sin inventar el nudo que falta al acercarse al descansillo. Las alturas intermedias +0,35/+0,67 m y el grosor son aproximaciones gráficas junto al pasamanos ya existente. No se toca el tramo superior, piso, rellano, barandilla transversal, acceso, fotos, rutas ni cámara de producción.

- Constructores nativo/worker: 96 triángulos añadidos (432→528 en el lote existente), atributos anteriores exactos, otros 119 lotes intactos. 96 impactos nuevos, 28 contactos volumétricos en montantes, 54 pasamanos intactos, 270 controles de hueco y 12 de extremo sin miembros nuevos. Relleno de la rejilla y distancia al descanso intactos; 231 rayos de control sin la nueva pieza. Plan, puertas, encuadres y 5.628 escalares de barrera local con relieve son idénticos.
- Worker serializado con relieve real de Puerto y datos congelados: 144 objetos, otras 143 geometrías intactas, 21.852 floats de barrera y 709.632 celdas de pavimento exactos. El inventario de máscaras, materiales, relieve y contexto no cambia.
- Comprobación en Atlas progresivo y Simulador, WebKit emulado: los dos encuadres reproducen las barras hasta los montantes existentes, con la misma cámara en cada par. Se comprobó la vuelta desde el puente inferior también en plano. Los ojos de diagnóstico no son paradas ni lugares accesibles. Safari físico y WebGPU no ensayados.

![Antes y después de ambas barandillas en Atlas y Simulador](visita22-horno-escalera-travesanos-visores.webp)

El encuentro piso/descanso queda abierto como problema aparte: la separación digital mínima de planta, 0,135 m del radio nominal, es una lectura de malla, no de obra. No se salva con una losa inventada.
