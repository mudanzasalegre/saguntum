# Torre de la Moneda: sillares del basamento

En las [primeras dos fotografías de Murbiter](https://castillodesagunto.blogspot.com/2015/02/una-torre-islamica-construida-con.html), publicadas en febrero de 2015, el pie cuadrado se distingue del cuerpo curvo por piezas más grandes, con juntas de lecho visibles y anchuras que varían dentro de una misma hilada. El [encuadre de noviembre de 2025](https://s2.wklcdn.com/image_331/9933817/238883432/142115906.400x300.jpg) confirma la diferencia a distancia. El [Plan Director, hoja 98](https://aytosagunto.es/media/b1qd4rn2/plan-director-del-castillo_-web.pdf#page=98) distingue el aparejo de la base del cuerpo superior. Las fotos no miden cada pieza, no identifican una cantera y no muestran toda la cimentación.

El basamento ya modelado tenía el patrón de mampostería menuda de las puertas. Ahora lleva una textura propia de sillares grandes y juntas horizontales, con relieve suave. Es un material procedural, no una copia de las fotos ni un inventario de los bloques. No se toca la huella, la sección, el cuerpo de la torre, el paño vecino ni el terreno.

![Basamento aislado antes y después: mampostería menuda y sillares rectangulares](visita16-torre-moneda-basamento-visores.webp)

Izquierda, acabado anterior; derecha, modo materiales con el basamento diferenciado. Capturas diagnósticas con la misma luz y terreno sintético; no son fotos del monumento. El encuentro del núcleo curvo y el basamento permanece como estaba.

## Comprobaciones

Probados los constructores reales de Atlas y Simulador en WebKit sobre terreno de prueba. Se conservan posiciones, normales y color de vértice de los 12 triángulos del basamento, más los 312 lotes restantes y 25 paradas. Atlas y Simulador usan los mismos datos de textura 512 × 256, con un único mapa para color y relieve en el trabajador. El constructor retira ambos mapas en la lectura por épocas y los repone al volver a materiales. Sin cambios en el Site público.
