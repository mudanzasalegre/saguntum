# Sector 21 · Acabado del pavimento de la Palmera

El tramo de aproximación al fondo del Atzucac de la Palmera sustituye visualmente las losas beige del Atlas y el asfalto del Simulador por un paño central de adoquín gris con fajas estrechas de ladrillo. Es el acabado de la **parte de la calzada que ya está dibujada**. No prolonga el eje, no crea una rampa ni convierte el callejón en un recorrido habilitado.

![Antes y después a pie, en los dos visores](sector21-palmera-pavimento-comparacion.webp)

## Referencias y límites

- Una [fotografía a pie de Joanbanjo, del 9 de abril de 2018](https://commons.wikimedia.org/wiki/File:Atzucac_de_la_Palmera_de_Sagunt.jpg), CC BY-SA 4.0, permite distinguir el centro de piezas grisáceas y los dos bordes rojizos. Se consultó como referencia. Las texturas de la maqueta se dibujan por procedimiento; no incorporan píxeles de la foto.
- La [fachada catastral de la parcela 3459219YJ3935G](https://ovc.catastro.meh.es/OVCServWeb/OVCWcfLibres/OVCFotoFachada.svc/RecuperarFotoFachadaGet?ReferenciaCatastral=3459219YJ3935G), fechada el 30 de junio de 2014, corrobora el portón y la reja del lateral de la foto. La perspectiva y la reproducción de color no sirven para determinar el ancho de las fajas ni probar su acabado actual. Las imágenes de las parcelas contiguas son contraste de identificación, no nuevos frentes modelados.
- La [ortofoto ICV 2025](https://terramapas.icv.gva.es/0202_2025PVAL0015?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetCapabilities) y [PNOA 2024](https://www.ign.es/wms/pnoa-historico?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetCapabilities) encajan la calle entre las huellas, pero la sombra impide certificar el acabado. El contorno de seguridad, entre N4395747.80 y N4395761.30 (EPSG:25830), ocupa 39,31 m² **antes** de recortarlo contra el pavimento dibujado. No se solapa con las huellas locales comprobadas de los dos visores. La faja de 0,28 m es una aproximación visual, no una medida de obra.

## Qué se comprobó

El acabado se recorta contra las caras del tramo OSM 163609155, limitado a su forma conocida en el Atlas y el mosaico 3_-1 del Simulador. Sigue los mismos planos ya renderizados: únicamente lleva una separación gráfica de 8 mm para separar ambos materiales. No cambia la geometría del pavimento base, el terreno, las colisiones ni el estado de navegación. La zona sin una cara compatible del pavimento, junto al cerramiento, queda sin cubrir; en la captura del Simulador se aprecia el corte antes del portón. No se añadieron tapas, peldaños ni el acabado de toda la calle.

Se capturaron tres pares por visor en WebGL2, alternando solo la capa de acabado. En las dos fajas y el centro a N4395756.80, y en el centro a N4395749.95, el raycast confirma la separación gráfica de 8 mm respecto de la misma cara. A N4395748.30 no se añadió acabado sin base, ni fuera de las huellas delimitadas, ni antes del tramo. La sombra está desactivada en las dos capturas de comprobación del Atlas, no en el producto. Prueba de cuatro casos específicos (incluidos el mismo pavimento base del Simulador con y sin captura de sus caras, la cota, los límites y la identidad de la vía) y 160 pruebas Node de ambos sectores. Esto no es una inspección en un móvil físico, Unreal ni una medición topográfica.
