# Caserío de Sagunto

El Atlas combina las plantas de Catastro, alturas de las superficies IGN cuando están disponibles y la ortofoto PNOA con información de época, uso y frentes hacia la calle. El recorrido de referencia enlaza Plaza Mayor, l’Autonomia, el Ayuntamiento y la Glorieta. La misma clasificación se aplica a los edificios identificados del núcleo. [Hilo de referencia](https://chatgpt.com/share/6b10a533-3a80-83eb-9f6e-c42ead72537b)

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
