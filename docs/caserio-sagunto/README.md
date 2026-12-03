# Caserío de Sagunto

El Atlas combina las plantas de Catastro, alturas de las superficies IGN cuando están disponibles y la ortofoto PNOA con información de época, uso y frentes hacia la calle. El recorrido de referencia enlaza Plaza Mayor, l’Autonomia, el Ayuntamiento y la Glorieta. La misma clasificación se aplica a los edificios identificados del núcleo. [Hilo de referencia](https://chatgpt.com/share/6b10a533-3a80-83eb-9f6e-c42ead72537b)

## Fachadas al alejar la cámara · versión 70

En la vista de Santa María, los cristales y persianas ocupaban casi todo un vano cuando se reducía a uno o dos píxeles. La carpintería ahora se ajusta al hueco y su cobertura disminuye con la distancia. Las caras de los muros se orientan hacia la calle y las de los patios hacia su espacio abierto, de modo que el desplazamiento del cálculo de sombras sigue la superficie correcta. Los recortes arqueológicos conservan las coordenadas compactas de las texturas.

![Caserío de Sagunto desde el aire en las versiones 69 y 70](v70-aerea.webp)

![Entorno urbano de Santa María con la misma luz de atardecer](v70-santa-maria.webp)

La prueba aisló 5.687 partes del caserío con la misma cámara, ortofoto, iluminación y mapas de sombras. Se usaron los materiales de Three.js del Atlas y render por software Mesa, excluyendo monumentos y vegetación. La tabla indica la proporción de píxeles de fachada y carpintería cuya luminancia en la imagen terminó por debajo de 40 sobre 255.

| Encuadre al atardecer | Versión 69 | Versión 70 |
| --- | ---: | ---: |
| Vista aérea | 4,09 % | 0,11 % |
| Santa María | 4,27 % | 1,15 % |
| Glorieta | 3,65 % | 2,34 % |

## El tramo del carrer Major

La parada 15 de Plaça Major reúne cuatro casas de la acera norte. El 45 conserva un solo eje de puerta, balcón y respiradero. El 47 alterna balcones salientes laterales y ventanas centrales. El 51 presenta un cuerpo volado de ventanas agrupadas y el 53 mantiene la reja del bajo junto al portal. Las aristas catastrales registran cada frente en las dos escenas. Las fichas históricas en blanco y negro documentan la composición. El color y la profundidad de puertas, balcones y cornisas son aproximaciones. En el 45, cinco muestras de superficie limitan la precisión de la altura de cubierta. [Fichas municipales, páginas 186–189 del tomo II](https://aytosagunto.es/media/aqbhvvfn/04-95pl_tomoii_opt.pdf#page=186) · [Visitar el tramo en el Atlas](https://saguntum-atlas-3d.monmode.chatgpt.site/#plaza-mayor/plaza-carrer-major)

![Los cuatro alzados interpretados del carrer Major](../../dist/assets/carrer-major/cuatro-fachadas.webp)

## Cubiertas y volúmenes del Simulador

El paquete aéreo de Sagunto pasa de 5.830 a 6.301 partes. Incorpora cuerpos estrechos con altura LiDAR y enlaza el acabado lejano con el uso y la época de la misma parcela. Entre la silueta general y el paquete local, 51 cubiertas tienen dos faldones y 16 tienen uno, ajustados a los perfiles disponibles. Los polígonos conservan los patios y las medianeras. En la prueba de cámara, el caserío permaneció visible a 400, 2.300 y 4.200 m de altura.

![Antes y después de la cubierta del cuerpo catastral 3560722YJ3935H](v70-cubierta-lidar.webp)

## Las cubiertas desde el aire

Los tejados y azoteas del caserío comparten con el suelo la ortofoto georreferenciada del IGN. La fotografía aporta variaciones dentro de cada parcela. Se atenúa en sombras intensas y vegetación. De cerca siguen presentes las texturas de teja y los acabados de las terrazas. Las huellas mantienen sus patios. La orientación de la cumbrera procede de los ajustes LiDAR donde existen. En un subconjunto de cubiertas antiguas de teja se interpreta a partir de la forma y anchura de la planta.

![El mismo sector de la ciudad y encuadre antes y después](cubiertas.webp)

Comparación técnica del caserío, sin las capas monumentales, con 1.035 partes de edificios en el recorte. Se dibujaron las mallas y texturas de cada revisión con una misma cámara, ortofoto, iluminación de prueba y tamaño de imagen. El render de comprobación usa Mesa y un cálculo simplificado de iluminación. La ortofoto procede del Plan Nacional de Ortofotografía Aérea, © IGN/CNIG. El raster del Atlas tiene un paso de aplicación de aproximadamente 0,50 m/píxel. [Metadatos y servicio de origen](../../dist/assets/data/orthophoto.json)

## Fachadas a pie de calle

El índice cruza 10.104 partes del inventario con los datos arquitectónicos del Simulador. Identifica las aristas que dan a calle, las medianeras y los lados de patio. Los años catastrales y el uso orientan el acabado y el ritmo de huecos. La posición individual de un portal, una ventana o un balcón es interpretativa salvo indicación expresa. Los perfiles de detalle reducen la geometría con la distancia.

![Comparación frontal del borde oeste de la Glorieta](glorieta.webp)

La segunda comparación aísla cinco frentes del lado occidental de la plaza. Muestra los cuerpos volados, la galería de la biblioteca y los cambios de huecos entre edificios. La revisión de la Glorieta incluye además el Auditorio y el Mercado. [Fotografías, parcelas y criterios por fachada](../GLORIETA.md)

## Navegación y nitidez

En el Atlas, el arrastre izquierdo o con un dedo orbita alrededor del lugar. El botón derecho desplaza el encuadre y la rueda o el pellizco ajustan la distancia. El selector «Mirar» mantiene disponible la mirada desde un punto fijo y se respeta la elección guardada.

En Capas, «Resolución 3D» ofrece Automática, Alta y Ahorro. Automática adapta la resolución en movimiento y vuelve a dibujar con más detalle al detener la cámara. Alta usa el techo de píxeles de ese dispositivo. Ahorro limita el coste del dibujo. El diagnóstico muestra el tamaño efectivo del búfer de imagen.
