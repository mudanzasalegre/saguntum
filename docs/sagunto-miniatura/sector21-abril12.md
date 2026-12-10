# Saguntum · Abril 12, sector 21
Se representa el frente sur documentado: dos portones de cuarterones con
montante alto, reja intermedia, zócalo de piezas y tres balcones legibles
con ventanas pequeñas por encima. Se mantiene sin inventar el hueco
recortado del extremo de la foto. Las dimensiones de detalle son modeladas,
no levantadas; el acceso, la cubierta y el volumen retranqueado no cambian.

## Evidencia
- [Foto histórica de Catastro, 3460818YJ3936A](https://ovc.catastro.meh.es/OVCServWeb/OVCWcfLibres/OVCFotoFachada.svc/RecuperarFotoFachadaGet?ReferenciaCatastral=3460818YJ3936A),
  fecha EXIF 30-06-2014. Al oeste, la foto del n.º 14 permite reconocer el
  encuentro por el ladrillo y la banda horizontal. El material se recrea
  sin imágenes de fachada como textura.
- [Callejero ICV](https://datos.gob.es/es/catalogo/a10002983-callejero-digital-normalizado-de-la-comunitat-valenciana),
  portal 982305: a 9 cm del frente de Atlas y a 2 cm de la cara próxima en
  el Simulador. Es una referencia de dirección, no el centro medido de una
  hoja. El paseo público se utilizó sólo como contraste.
- Sólo cat-3460818YJ3936A_part4-0: arista Atlas 0, 18,73 m; Simulador
  aristas 1, 0, 8 y 7 (este a oeste), con hasta 13 cm de separación
  transversal respecto a la línea del Atlas. Los detalles se recortan
  por arista; ni se fuerza un plano ni se duplican en la parte 2.

## Verificación
[Dos ángulos peatonales en cada visor](sector21-abril12-visores.webp),
WebGL2, sin errores de ejecución. La prueba de tesela cambia una de 3.319
partes (135 → 1.989 índices), conservando el contorno, las otras fachadas
y los vértices e índices de la vista general. Sin cambios en la red vial.
