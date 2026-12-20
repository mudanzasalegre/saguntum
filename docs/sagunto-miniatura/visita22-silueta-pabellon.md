# Alto Horno 2 · silueta del pabellón audiovisual desde lejos

La representación lejana mostraba un bloque residencial genérico donde está el pabellón. Ahora la silueta conserva la cubierta inclinada, el voladizo y el hueco bajo la parte norte, con cuatro apoyos. La planta y el perfil simplificados proceden del modelo detallado que ya usaba la visita. Las referencias fotográficas y sus puntos de contraste están en la [ficha de cubierta del pabellón](visita22-alto-horno-cubierta-pabellon.md). No son cotas de obra ejecutada.

Se sustituye sólo el dibujo del cuerpo principal (`cat-8532501YJ3983S_part3-0`), no el corredor ni los edificios próximos. El relieve, las colisiones y los accesos quedan como estaban. La reserva se retira al entrar el detalle, sin duplicar la forma. El cambio añade 60 triángulos y 718 bytes gzip al módulo de siluetas; no se ha medido una mejora de velocidad.

La [comparativa](visita22-silueta-pabellon-visores.webp) muestra dos encuadres lejanos y la llegada al conjunto en Atlas y Simulador. Los cuadros proceden del búfer visible de WebKit, con prueba de cámara y 169 muestras de píxel por captura. En el plano ambos candidatos hicieron las mismas 159 peticiones JavaScript. Al acercarse se comprobó el relevo de modelos y que las consultas de paso permanecen iguales. No se comprobó Safari físico.

La [prueba conjunta](visita22-silueta-pabellon-prueba.json) conserva el registro del tiempo de espera al abrir primero Santa María en el Simulador. La ruta que inicia en San Fernando y abre Santa María después se ensayó aparte; no demuestra que esa entrada en frío esté resuelta.
