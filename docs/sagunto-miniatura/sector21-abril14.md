# Sector 21 · fachada de ladrillo de Abril 14

La acera norte de Abril recupera un frente característico del estrechamiento
de la calle. El modelo representa el zócalo gris, el ladrillo claro, la
entrada con montante acristalado en abanico, la ventana alta con reja y el
portón bajo el arco más ancho. La composición se limita al paño de la
calle y no inventa la vuelta ni los huecos que la foto no permite distinguir.

![Abril 14 a pie en ambos visores](sector21-abril14-visores.webp)

## Fuentes y anclaje

- [Fotografía catastral de 3460801YJ3936A](https://ovc.catastro.meh.es/OVCServWeb/OVCWcfLibres/OVCFotoFachada.svc/RecuperarFotoFachadaGet?ReferenciaCatastral=3460801YJ3936A),
  fecha EXIF 30/06/2014. Se distinguen los tres huecos principales, el
  zócalo y el resalte horizontal. La dominante cálida de la foto no se
  reproduce como color real. No se incorpora la imagen como textura.
- El portal 635713 del [Callejero del ICV](https://terramapas.icv.gva.es/0901_Viarias?SERVICE=WFS&REQUEST=GetCapabilities)
  identifica la finca. Queda a unos 32 cm de la cara en planta, lo que
  no acredita su posición exacta dentro del frente.
- Se trata sólo de `cat-3460801YJ3936A_part2-0`, borde 0 del Atlas
  (15,772 m) y 11 del Simulador (15,750 m), de E733314.639/N4395793.838
  a E733299.199/N4395797.058. El frente de la finca contigua del número 12
  se segmenta de otro modo; no se le aplica este diseño.

La geometría de acabado se dibuja sobre el modelo existente. No altera la
altura, la huella, la cubierta, la rasante ni la colisión, ni abre pasos
practicables. Las dimensiones de huecos son aproximaciones visuales, no
cotas de un levantamiento. El último contraste visual de calle de esta
tanda se utilizó para orientar el trabajo, sin extraer de él medidas o
imágenes para el modelo.

## Verificación

175 pruebas de los sectores 20 y 21, sin fallos. El worker genera
3.319 partes de edificio en la tesela de control: sólo cambia el
frente 11 de esta finca, de 183 a 5.904 índices de detalle. Los atributos
de las otras 3.318 partes y la malla general se conservan. Se comprueba a
pie en Atlas y Simulador con WebGL2; no es una validación de móvil físico
ni de Unreal. No se publica el Site ni se da por cerrado el sector 21.
