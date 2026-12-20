# Visita 31 · Lecho de grava de la tolva conservada

En las fotos municipales de apertura del 19.07.2024, [IMG 4478, al pie del bastidor](https://aytosagunto.es/media/te1bkezc/img_4478-c.jpg), se ve una capa granular de piedras angulosas claras, con tonos crema y rosados, bajo las ruedas. La [IMG 4474](https://aytosagunto.es/media/dzub0bxf/img_4474-c.jpg) permite distinguirla de las baldosas contiguas; la [vista del proveedor de la obra publicada por FHECOR](https://www.fhecor.com/multimedia/proyectos/images/000000011000/VALENCIA_Puerto-de-Sagunto_Paseo-maritimo-21-scaled%20copia_11309.jpg) muestra el contexto, no fija el borde posterior. No hay un plano de replanteo de ese lecho ni muestra cromática calibrada.

El modelo empleaba en ese único lecho el mismo jaspeado que para la escollera. El modelo conserva exactamente su volumen digital anterior de 8 × 6,1 m, con su cota y los apoyos de la tolva, y diferencia sólo el material con un patrón granular procedural. No copia fotografía ni asigna un tamaño levantado a las piedras. No se toca la escollera, la tolva, el pavimento público, la red de circulación, la fase industrial ni el tramo marítimo.

Se añade una textura local de 128 × 128 RGBA, generada en memoria, sin petición de red. La comprobación CPU del worker y el módulo nativo conserva los atributos y los 12 triángulos del lecho; compara además las otras mallas y materiales, las barreras, la planta y la rasante byte a byte.

![Antes y después, desde la rasante y desde arriba](visita31-tolva-grava-visores.webp)

En Atlas progresivo y Simulador se compararon dos encuadres con la misma luz y cámara: el árido claro queda separado de la baldosa contigua y de la escollera, sin cambiar el contorno. Pasó también el salto de Tolva a Mirador y regreso en 3D y en plano. El paquete exacto repitió otras ocho paradas de extremo a extremo en cada visor y en plano. [Pruebas](visita31-tolva-grava-prueba.json). Son comprobaciones en WebKit emulado; no se afirma mejora de velocidad ni resultado en Safari físico.
