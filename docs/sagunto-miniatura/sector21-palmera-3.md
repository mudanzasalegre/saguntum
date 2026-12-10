# Sector 21 · entrada de la Palmera, número 3

Ahora se reconoce el número 3 al entrar en el atzucac: portón de madera de dos
hojas, placa, balcón estrecho de hierro y persiana sobre revoco claro. Se
reconstruyeron con geometría y colores propios. La foto histórica no se usa como
textura y no se cambia el acceso, la colisión, la altura ni la cubierta.

![El portal del número 3 en el Atlas y el Simulador](sector21-palmera-3-comparacion.webp)

## Fuente y ajuste

- [Fotografía de Catastro 3459221YJ3935G](https://ovc.catastro.meh.es/OVCServWeb/OVCWcfLibres/OVCFotoFachada.svc/RecuperarFotoFachadaGet?ReferenciaCatastral=3459221YJ3935G),
  EXIF 30/06/2014. Se distinguen el número, el portón, el balcón y la persiana.
  Es una referencia de proporciones y materiales, no una medición de altura ni
  prueba del color exacto o del estado a día de hoy.
- El portal 1017007 del [Callejero del Institut Cartogràfic Valencià](https://terramapas.icv.gva.es/0901_Viarias?SERVICE=WFS&REQUEST=GetCapabilities)
  sitúa el número 3 junto a E733329.060/N4395763.110 (EPSG:25830).
  La traza y la medianera se comprueban con las huellas catastrales.
- En el Atlas, el borde 2 de `cat-3459221YJ3935G_part1-0` mide 4,265 m.
  Sólo quedan expuestos los 2,544 m del extremo oeste: el vecino 3459222
  comparte los otros 1,721 m. El Simulador ya separa esa medianera en un
  borde propio y presenta los 2,550 m de frente como borde 9. El detalle
  no se replica en el borde 8, en la vuelta lateral ni en el garaje vecino.
- Se contrastó el tramo en el navegador; ninguna imagen, textura, traza ni
  medida de Google entra en este modelo. La geometría usa las huellas ya
  incorporadas y la fachada se documenta con Catastro.

## Verificación y límites

166 pruebas sin fallos, incluidas las de elección del borde, recorte, contención del balcón, rechazo de
orientaciones y cotas erróneas. El worker de detalle conserva 3.318 de 3.319
partes sin cambios y la vista lejana es idéntica (vértices e índices); el
frente 9 es la única sustitución visible en la fila de prueba (195 → 777
índices). Se comprueba a pie con WebGL2 en los dos visores. El giro hacia el
fondo, el pavimento junto a la pared terminal y los vecinos quedan abiertos.
No se publica el Site; el sector 21 aún no está cerrado.
