# Sector 21 · Abril 15 y 19, camino del Hospital

Dos fachadas de la acera sur ya tienen un aspecto distinto al pasar a pie:

- **15:** puerta de madera separada del portón ancho, su montante oscuro,
  rejilla estrecha, zócalo de piedra y balcón corrido del primer piso.
- **19, Forn dels Banys:** dos balcones de hierro y dos ventanas enrejadas.
  El cierre de hierro es rectangular: queda bajo un arco de piedra anterior,
  coronado por un pequeño relieve. No se repite el arco con portón de madera
  del número 11.

![Abril 15 y 19 en el Atlas y el Simulador](sector21-abril-15-19-visores.webp)

## Fuentes y anclaje

Las fotos directas [3459215YJ3935G](https://ovc.catastro.meh.es/OVCServWeb/OVCWcfLibres/OVCFotoFachada.svc/RecuperarFotoFachadaGet?ReferenciaCatastral=3459215YJ3935G)
y [3459213YJ3935G](https://ovc.catastro.meh.es/OVCServWeb/OVCWcfLibres/OVCFotoFachada.svc/RecuperarFotoFachadaGet?ReferenciaCatastral=3459213YJ3935G)
son de Catastro, fecha EXIF 30/06/2014. Se distinguen huecos y materiales de
ambos frentes; las proporciones, textura de las superficies y color son
interpretaciones, no medidas físicas ni certificación de la situación actual.
No se añaden fotos al modelo ni se extraen datos de Google. El contraste desde
la calle se hizo a ambos lados sobre el tramo ya existente.

La [galería de Rutas Jaume I](https://www.rutasjaumei.com/en/que-ver-en-sagunto/848/sagunto-horno-de-los-banos-arabes.php)
muestra el número 19, el hueco rectangular dentro del arco y el escudo; coinciden
con Catastro y con la explicación de [Manuel Civera en ARSE, pág. 208](https://centroarqueologicosaguntino.es/wp-content/uploads/2018/09/592_193_BANYS.pdf#page=16).
El relieve del modelo es esquemático, sin inventar detalle heráldico. Sólo
se trabaja el exterior del Forn; no se recrean los baños ni se atribuye
acceso al interior.

| Portal | Parte catastral | Borde Atlas / Simulador | Longitud Atlas / Simulador |
| --- | --- | --- | --- |
| 15, ICV 635714 | `cat-3459215YJ3935G_part3-0` | 3 / 4 | 6,022 / 6,042 m |
| 19, ICV 635711 | `cat-3459213YJ3935G_part2-0` | 2 / 3 | 11,075 / 11,063 m |

Los puntos del [Callejero ICV](https://terramapas.icv.gva.es/0901_Viarias?SERVICE=WFS&REQUEST=GetCapabilities)
confirman el tramo y la finca, no la posición del umbral dentro del frente.
La foto del 15 muestra un cierre verde en el entrante separado hacia el
oeste. No se duplica como tercera puerta, no se tapa el entrante y no se
presupone un paso público. No se alteran huellas, azoteas, calzada, colisión
ni accesos reales.

## Prueba

Frentes verificados a pie con WebGL2 en los dos visores. El worker de detalle
conserva 3.317 de 3.319 partes, y la vista lejana conserva sus vértices e
índices. La fila del 15 pasa de 129 a 681 índices y la del 19 de 138 a 1.182,
sin mover sus volúmenes. Hay 172 pruebas de los sectores 20 y 21 en verde. Sin publicar
el Site ni dar por cerrado el sector 21.
