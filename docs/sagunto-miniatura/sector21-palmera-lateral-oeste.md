# Sector 21 · fachada oeste de la Palmera

La fachada del tramo final que queda a la derecha al mirar al fondo del atzucac
ya no usa escaparates ni persianas genéricos. Se representa el portón gris de
dos hojas, la ventana con reja, el revoco desgastado, dos huecos altos legibles
y el cableado pegado a la pared. Son piezas dibujadas a partir de las fotos,
no imágenes pegadas al edificio ni una reconstrucción de su interior.

![Antes y después a pie, en el Atlas y el Simulador](sector21-palmera-lateral-oeste-comparacion.webp)

## Identificación y fuentes

- [Fotografía de Catastro, parcela 3459219YJ3935G](https://ovc.catastro.meh.es/OVCServWeb/OVCWcfLibres/OVCFotoFachada.svc/RecuperarFotoFachadaGet?ReferenciaCatastral=3459219YJ3935G):
  fecha EXIF 30/06/2014; la vista relativamente lateral confirma el portón
  de lamas verticales, la reja situada al norte y el revoco irregular.
  La foto tiene dominante cálida y no se usa como referencia exacta de color.
- [Vista desde la calle, Joanbanjo, 09/04/2018, CC BY-SA 4.0](https://commons.wikimedia.org/wiki/File:Atzucac_de_la_Palmera_de_Sagunt.jpg):
  confirma la misma secuencia en la pared derecha mirando al sur-suroeste
  y la continuidad con el suelo antes del cierre del atzucac. No se
  incorporaron los píxeles de ninguna de las dos fotos.
- La traza del frente del Atlas va desde E733322.522/N4395754.466 hasta
  E733323.577/N4395761.565 (EPSG:25830, 7.177 m en planta). Corresponde
  al borde exterior 3 de `cat-3459219YJ3935G_part2-0` en ambos visores
  (7.185 m con las coordenadas del Simulador). Se cotejó con la ortofoto
  y con la fachada contigua de la parcela 3459220, que es independiente.
- Las proporciones verticales, las pátinas y la ubicación fina del
  cableado son aproximaciones visuales, no mediciones de campo ni
  prueba del estado actual. No se completó el hueco que queda cortado
  en la foto alta. Los dinteles y portones son sólo representación:
  sin aperturas practicables ni cambios de acceso.

## Alcance

Se conserva la huella, la cubierta, el terreno y la colisión del edificio.
El parche afecta sólo a este frente en la vista urbana y la vista de cerca
del Simulador. No se toca el modelo lejano, la pared de fondo ni la fachada
de enfrente. La banda de pavimento existente se mantiene sin prolongarla al
portón. Permanecen abiertos el remate de suelo, los frentes vecinos y la
revisión del resto del sector 21.

## Verificación

Dentro de cada pareja se compara la misma posición de cámara antes y
después, con WebGL2 en los dos visores. Tres rayos horizontales a través
del frente encuentran primero el portón, la reja y el revoco, respectivamente,
por delante del muro original (que permanece en su sitio). Se ejecutaron
las 163 pruebas de regresión de los sectores 20 y 21, sin fallos. El worker genera 3.319 partes de edificio para la tesela
`6_-2` con el terreno de control: sólo cambia la malla de detalle del
frente 3 indicado arriba, de 78 a 1.032 índices en esa fila. El resto de
las 3.318 partes conserva coordenadas y atributos; la malla general
conserva sus vértices e índices. Las pruebas incluyen rechazo de un
cambio de orientación, una arista fuera de rango o una altura inválida.
No es una validación de móvil físico ni del proyecto Unreal.
