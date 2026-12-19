# Marjal dels Moros · cubierta de l’Era sin duplicado

Al cargar el refugio de madera, el visor territorial dibujaba también una caja derivada del techo OSM 1134646161. Aparecía sobre la cubierta y daba la impresión de que había dos construcciones. La [foto de agosto de 2025](https://s1.wklcdn.com/image_47/1435658/229074834/137253301.700x525.jpg) muestra una sola caseta abierta junto a la explanada. Sólo se enlaza la foto.

Ahora el techo de madera tiene un nombre estable que el worker conserva. La caja se oculta **sólo en el dibujo** mientras se muestra esa cubierta. Si el modelo no está montado o se desactiva la capa Patrimonio, vuelve la caja de reserva. No cambian la huella de colisión, el paso, el relieve, el material, las ocho paradas ni la cámara. Se separó un lote de 12 triángulos sin añadir triángulos. El Atlas clásico no aplica esta ocultación y no se da por corregido.

[Antes, después y capa desactivada, en ambos visores](paisajes-marjal-era-cubierta-visores.webp). Seis pruebas WebKit: Atlas progresivo y Simulador con el modelo anterior, con apagado y remontaje de la capa, y en plano. En las escenas del candidato, los índices efectivos de la caja fueron 0→78→0 al apagar y volver a activar la capa. No se realizó prueba en un iPhone físico. En CPU permanecieron iguales los 128 controles de paso y los tres registros vecinos.

## Atlas clásico

El Atlas clásico también convertía esa huella en un volumen genérico, aquí de unos 7,18 m en la maqueta. Su dibujo se separó en un lote de reserva de 18 triángulos con los mismos materiales y atributos: no se añade a la escena visible cuando está la cubierta documentada. Si se apagan los monumentos, la reserva vuelve únicamente con la capa de ciudad activa. No cambia ninguna huella física ni el paso.

[Antes, después y reserva en el Atlas clásico](paisajes-marjal-era-cubierta-clasico.webp). WebKit comprobó las capas por separado, ambas apagadas, volver a activarlas, salir hacia las dunas y volver a l’Era. También pasó la entrada plana y una comprobación 3D del Simulador sin cambios. En CPU se conservaron los 123 controles del Atlas clásico. La cámara no cambia.
