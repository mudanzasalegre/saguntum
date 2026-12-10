# Sector 21 · Arcediano Andreu 10

Estado: frente este **modelado y comprobado** en los dos visores. El
tramo de calle, sus retornos y la parcela cultural contigua no están cerrados.

## Evidencia y atribución

- Catastro: [foto de la parcela 3459228YJ3935G](https://ovc.catastro.meh.es/OVCServWeb/OVCWcfLibres/OVCFotoFachada.svc/RecuperarFotoFachadaGet?ReferenciaCatastral=3459228YJ3935G),
  EXIF 30-06-2014. La placa 10 coincide con la
  [ficha municipal, tomo I, p. 113](https://aytosagunto.es/media/y1zhyqmy/04-95pl_tomoi_opt.pdf#page=113),
  manzana 34592, parcela 28. La foto municipal, anterior, muestra el
  mismo frente: la reja en el extremo sur, el portón, el acceso central
  y la persiana del lado norte, bajo una faja de pequeñas curvas.
- La cara continua del cuerpo de calle, no la del patio, es la n.º 5 del
  Atlas y la n.º 6 del Simulador (índices desde cero) para
  `cat-3459228YJ3935G_part1-0`. Mide 11,21 m en EPSG:25830 desde
  E733338,57/N4395738,53 a E733336,57/N4395727,50; en el Simulador mide
  11,18 m por redondeo del teselado. El portal ICV 705136 queda a unos
  5,4 m del plano: identifica el número, no posiciona el umbral.
- Revisión visual en Street View en el cruce (junio de 2008) mirando al
  eje, las dos esquinas y los aleros: el salto no cambió de panorámica
  ni alcanzó el n.º 10. No se usó para derivar geometría o acabados.

## Cambio y alcance

Sobre el muro original: zócalo, portón de tablas con montante enrejado,
ventana baja con reja, acceso central con umbral levantado y cancel,
persiana del extremo norte, cornisa corrida con piezas curvas y dos
filas de cuatro vanos superiores. Las juntas de la cornisa no siguen el
desnivel de la calle. Proporciones y tonos aproximados a la evidencia
histórica, sin copiar imágenes o rótulos ni afirmar su estado actual.
El recuadro pequeño junto al acceso no reproduce una iconografía. La
cubierta, cotas, huellas, navegación, colisiones y retornos se conservan.

El [Centro Arqueológico](https://centroarqueologicosaguntino.es/coleccion-museografica/)
identifica la entrada de la colección por Arcediano Andreu 8. La
[portalada fotografiada en 2018 por Joanbanjo](https://commons.wikimedia.org/wiki/File:Portalada_de_la_casa_del_Capell%C3%A0_Pallar%C3%A9s,_Sagunt.jpg)
(CC BY-SA 4.0, solo referencia) lleva la placa **12** y pertenece al
frente de Cavallers. No debe trasladarse al n.º 8 ni al fondo de la
Palmera. En el n.º 8 quedan por distinguir la puerta pública y otros
huecos fotografiados en la parcela; no se asigna un acceso por inferencia.

## Verificación

- 202 pruebas Node. En el Simulador cambia una de 3319 partes de la
  tesela cercana, en una sola cara; 105 → 3561 índices. Vértices e
  índices de la vista general idénticos.
- [Cuatro encuadres de los visores](sector21-andreu10-visores.webp) en
  WebGL2; misma cara en los dos, con el edificio vecino sin alterar.
