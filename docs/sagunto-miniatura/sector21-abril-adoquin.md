# Sector 21 · adoquín en el tramo central de Abril

El Atlas ya usaba su acabado de piedra en esta parte de la calle. El
Simulador caía en su valor por defecto de asfalto, al no tener un material
asignado para ese tramo. Se sustituye únicamente el acabado del Simulador
por el material de adoquín de piedra que ya incluye la aplicación.

![Misma posición, antes y después en el Simulador](sector21-abril-adoquin-comparacion.webp)

## Ámbito y fuentes

- Tramo medio de Abril `163568660:1` de la tesela de red `3_-1`.
  La identificación exige el eje, el tipo, los 4 m de ancho del modelo y
  las tres posiciones ya existentes. No se toca el tramo oriental
  `:0`, la salida hacia Hospital `:2` ni el callejón de la Palmera.
- El [Callejero del ICV](https://terramapas.icv.gva.es/0901_Viarias?SERVICE=WFS&REQUEST=GetCapabilities)
  identifica la continuidad del eje 11813586. Las vistas catastrales
  [junto a Abril 11](https://ovc.catastro.meh.es/OVCServWeb/OVCWcfLibres/OVCFotoFachada.svc/RecuperarFotoFachadaGet?ReferenciaCatastral=3459237YJ3935G)
  y [junto a Abril 14](https://ovc.catastro.meh.es/OVCServWeb/OVCWcfLibres/OVCFotoFachada.svc/RecuperarFotoFachadaGet?ReferenciaCatastral=3460801YJ3936A)
  documentan el encuentro de casas y pavimento de piedra. El recorrido
  visual de contraste del tramo permitió distinguirlo del asfalto genérico.
  No se importan imágenes, teselas, medidas ni trazas desde una panorámica.
- Se trata del acabado de la calzada existente, no del despiece exacto,
  las marcas de aparcamiento ni los bordillos. No se abre ni cierra el
  paso; tampoco se trasladan los anchos, bordes o condiciones de acceso
  del modelo a una afirmación del mundo real.

## Comprobación

Se mantiene byte por byte la geometría del tramo y la de su tesela
(posiciones, coordenadas de textura, normales e índices). Sólo cambian
dos componentes del atributo del material en los vértices que ya
dibujaban ese tramo; no cambia el archivo de red. Comparación en el
Simulador con WebGL2 en la misma cámara y el mismo fotograma, conmutando
sólo ese atributo. El Atlas queda intacto en esta corrección.
