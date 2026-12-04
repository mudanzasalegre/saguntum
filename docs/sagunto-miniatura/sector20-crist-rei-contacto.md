# Crist Rei y Mestre: corregir el encuentro entre pavimento y talud (sector 20)

Continuación del [contraste de cotas, cartografía y ortofoto](sector20-crist-rei.md). Solo ajuste gráfico en el Atlas, no un levantamiento de la rasante ni una validación de accesibilidad.

![Dos encuadres locales del Atlas en sus estados anterior y candidato](sector20-crist-rei-contacto.jpg)

**Cambios:** se ajusta el pavimento de Mestre (`163061717`) y del ramal occidental de Crist Rei (`163061726`) a la malla visible en tres ventanas de 19, 29 y 20 m de radio, con 6 m de transición. Se conserva el trazado en planta, la anchura, el material base, la cartografía y las reglas de circulación. El pavimento en el centro de las ventanas queda 7 cm sobre la malla del Atlas para separar ambas superficies visualmente; no es una altura medida. Se conservan los faldones fuera de las zonas de transición. No se toca el ramal peatonal `163061728`, las sendas de ladera, ni la malla de terreno.

**Atlas local:** cuatro cámaras WebGL, dos a 1,70 m ya fijadas en el [control inicial](sector20-crist-rei.md#comprobación-en-atlas-antes-de-corregir), otra hacia el oeste y una aérea. En los dos encuadres comparados, la cinta de pavimento se ajusta a la ladera sin la gran cara oscura del modelo anterior. Todavía quedan bordes visibles y un pequeño encuentro irregular en la curva; ni el adoquín genérico ni las fachadas cercanas se dan por verificados.

**Simulador local:** tres cámaras WebGL2 sin errores de página, con las teselas de edificios de los sectores 20 y 21 visibles. En los encuadres equivalentes el pavimento de Mestre se ve continuo; hay otra banda en la ladera y la foto aérea introduce sombras y contraste que hay que separar de la geometría. No se trasladó la corrección del Atlas a otra malla ni se modificó la navegación en el Simulador. La prueba fue visual con cámaras fijas, sin certificar un paseo, compatibilidad móvil ni funcionamiento en Unreal.

Pruebas: `node --test research/check-{crist-rei,gilet}-street-contact.mjs`, cuatro casos de aislamiento y conservación en planta. Las imágenes son renders de la candidata, no fotos de calle. Falta completar fachadas, cubiertas, patios y calles de la cuadrícula: **sector 20 abierto**.
