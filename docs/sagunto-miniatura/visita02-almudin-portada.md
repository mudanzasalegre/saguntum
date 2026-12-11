# Plaça Major · piedra y arco de la puerta del Almudín
**Visita 02/37 · número 17 · Atlas y Simulador.**

## Qué cambia
- El arco deja de leerse como once piezas iguales dibujadas encima de la pared. Tiene una clave ancha bajo el escudo, dovelas de tamaños distintos, juntas y cantos con espesor.
- La piedra continúa por dentro del hueco hasta la madera. Se alinea el hueco del muro interior con el arco de piedra para que el muro pintado no invada la parte alta. Se conserva la pátina fotografiada de las hojas y del escudo en el Atlas, la versión tridimensional de respaldo del Simulador y la placa del número 17.
- Se mantienen la posición, el ancho de 2,12 m y la altura de 2,76 m de la puerta en el modelo, así como el umbral, los pasos cubiertos, el mobiliario y las 16 paradas. No se ha reconstruido el almacén interior.

## Fuentes
- El [catálogo municipal de protección, p. 133](https://aytosagunto.es/media/y1zhyqmy/04-95pl_tomoi_opt.pdf#page=133) identifica Plaça Major 17 y describe el arco carpanel de piedra con el escudo en la clave.
- Joanbanjo: [enero de 2011](https://commons.wikimedia.org/wiki/File:Porta_de_l%27Almod%C3%AD_medieval_de_Sagunt.JPG) y [9 de abril de 2018](https://commons.wikimedia.org/wiki/File:Portalada_de_l%27Almodi_de_Sagunt%2C_pla%C3%A7a_Major.jpg), dos encuadres de la piedra y la madera. La forma y el mortero se modelan por aproximación: no son un recuento certificado de piezas ni un levantamiento de su perfil.
- El pórtico se contrastó también con una vista de calle de agosto de 2022 desde la embocadura de Autonomia. No se incorporan imágenes ni datos de Street View.

## Pruebas
- [Antes/después](visita02-almudin-portada-visores.webp) con posiciones iguales por visor WebGL2; la banda de piedra pasa de 142 a 442 triángulos, sin ampliar su caja al suelo ni invadir las vigas. El worker emplea la misma piedra, placa y posición y conserva su representación propia sin fotografías.
- [Prueba por rayos](../../research/validation-plaza-sur/validate-almudin-stone.mjs): se detecta piedra en las dos jambas, se conserva la apertura superior, y la viga mantiene más de 9 cm sobre el nuevo contorno en el modelo. Pasan las 34 comprobaciones de soportales y las 32 del conjunto compartido con Santa María.
- Se regeneró la maqueta ligera de Plaça Major: 823 triángulos y radio de 53 m, sin cambiar el catálogo. Se probó el paso Almudín → Escudo y el cambio entre modelo y plano en Chromium táctil emulado, no en un teléfono físico.
- La visita sigue en revisión. No se modifica el Site publicado.
