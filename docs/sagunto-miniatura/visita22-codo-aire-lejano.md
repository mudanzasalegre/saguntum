# Alto Horno 2 · El codo de aire en la vista lejana

A 317 m, el tubo anular ya aparecía bajo las pasarelas. Faltaba el codo que sale por la izquierda **desde este encuadre**. La [ficha del Alto Horno 2](https://www.fundacioportdesagunt.com/horno-alto-2/) describe el conducto del aire; el [estudio del anillo](visita22-silueta-tubo-anular.md) reúne las referencias visuales. Se simplifica un codo ya modelado en la visita cercana, sin atribuirle cotas de obra ni un recorrido transitable.

| Antes | Después |
| --- | --- |
| ![Anillo sin el codo de entrada](visita22-codo-317m-antes.png) | ![Anillo con el codo a la izquierda](visita22-codo-317m-despues.png) |

Recortes a escala original de los fotogramas de prueba. En cada visor cambiaron 28 de los 29 píxeles de la máscara del codo, con los 293 testigos del anillo sin cambio por encima del umbral de 12 niveles RGB. Los recortes son iguales entre Atlas y Simulador. En la parada «El aire se repartía alrededor del horno», la reserva no se dibuja y el modelo cercano coincide antes y después; la coraza oculta la boca desde el encuadre normal. El tubo simplificado se deja abierto en la malla, no se afirma que la boca se vea desde esa parada.

El ajuste añade 48 triángulos al lote existente del anillo, sin sumar mallas ni cambiar el recorrido, el suelo o la colisión. La vuelta al encuadre lejano recupera la misma forma. En plano se conservó la secuencia Anillo → Conjunto → Anillo sin cargar el modelo 3D. Las pruebas se hicieron con WebKit emulado; quedan fuera Safari en dispositivo físico y WebGPU.

En ese mismo corte con el ajuste aplicado también pasaron las 34 comprobaciones conjuntas de navegación, incluido el arranque 3D del Simulador y la vuelta a la vista actual del Teatro. No se modificó el sitio publicado.
