# Santa María · faja bajo el primer ventanal de Sagrari

**Visita 01, parada 15.** La [foto de Joanbanjo de 2011](https://commons.wikimedia.org/wiki/File:Absis_de_l%27esgl%C3%A9sia_de_santa_Maria_(Sagunt).JPG) permite distinguir el primer ventanal completo a la derecha del cuerpo bajo. La [de Reidrac de 2008](https://commons.wikimedia.org/wiki/File:Iglesia_arciprestal_de_Santa_Mar%C3%ADa_(Sagunto)_-_fachada.jpg), desde abajo, permite diferenciar la faja de la junta de piedra inferior. Ambas están ya atribuidas en la galería. No se incorporan texturas o fotos nuevas.

Se añade el resalto en una sola cara, bajo el alféizar. Sus extremos se pierden junto a los apoyos; no se añade moldura a los contrafuertes ni se extiende a otros vanos. El perfil y el vuelo son interpretativos, no una cota levantada. No se cambia el vidrio, el muro, la rasante ni el recorrido.

[Comparativa Atlas y Simulador](./visita01-santa-maria-faja-sagrari-visores.webp) con dos cámaras repetidas. Seis sesiones WebKit, cuatro WebGL2 y dos en plano (Sagrari → Berenguer). CPU confirma 16 triángulos añadidos, 532 mallas previas intactas y las mismas barreras con y sin corte. No se ha certificado Safari físico ni se infiere acceso.

Reproducir CPU con `node research/mobile-atlas/verify-santa-apse-weather-course.mjs dist integrated`; en el corte anterior, con `baseline`. [Resultado](../../research/mobile-atlas/santa-faja-cpu.json).
