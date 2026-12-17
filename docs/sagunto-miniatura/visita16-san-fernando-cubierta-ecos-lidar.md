# San Fernando · Qué se puede leer por debajo de la cubierta sur

**La cubierta y sus cuatro paños están identificados en el exterior. La nube aérea no basta para reconstruir una escalera ni el muro que pudiera haber debajo.** Se mantiene el exterior cerrado y no se modifica el acceso.

![Planta y sección de seis pulsos, con el primer y el segundo retorno enlazados](visita16-san-fernando-cubierta-ecos-lidar.webp)

La huella exterior del modelo actual mide **8,24–8,35 × 3,11–3,30 m**, según los cuatro lados de sus esquinas georreferenciadas. La longitud aproximada de 10,7 m que consta en la primera ficha corresponde a la huella anterior, más grande; no es una segunda medida del marco visible.

## La diferencia entre un retorno y una superficie medida

En el rectángulo interior de la cubierta (8–95 % longitudinal, 13–84 % transversal sobre la planta del modelo) hay 20 retornos del vuelo de 2015: 7 clasificados como vegetación baja (3), 7 como vegetación media (4) y 6 como punto bajo/ruido (7); ninguno está clasificado como suelo (2) o edificio (6). Todos en ese recorte pertenecen a la misma pasada, identificador 204, con ángulo registrado −7°. La etiqueta de vegetación de los primeros no demuestra que haya plantas encima de los paños.

Los seis puntos bajos, entre **133,36 y 136,61 m**, presentan un perfil ascendente. Los seis son el **segundo eco de su propio pulso**, coincidente en tiempo GPS, origen y ángulo con un primero entre **139,67 y 139,75 m**; no son seis medidas independientes hechas desde distintos ángulos. La [clasificación ASPRS](https://www.asprs.org/wp-content/uploads/2021/04/LAS_latest.pdf#page=33) asigna el código 7 a puntos bajos identificados como ruido. La geometría no permite distinguir retornos de un elemento inferior de ecos espurios. Aun si alguno correspondiera a un obstáculo real, estas medidas no identifican un rellano ni el número o la altura de peldaños. La figura no dibuja un piso.

En la franja exterior contigua, siete puntos sí están clasificados como suelo: **137,94–138,19 m**. La cota de cubierta y este borde no equivalen a medir un interior. La [ficha de cubierta existente](visita16-san-fernando-cubierta-sur.md) compara los modelos de terreno y de superficie del mismo vuelo ICV. La nube y esos dos rásteres no son tres levantamientos independientes.

## Cronología y obras que no conviene mezclar

Al encuadrar la huella entre E733160–733232 y N4395265–4395335 (ETRS89 / UTM 30), el [WMS histórico PNOA](https://www.ign.es/wms/pnoa-historico?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetCapabilities) presenta una marca sin marco reconocible en SIGPAC y un marco ya reconocible en 2006. También se localiza en 2008, 2010, 2015, 2018 y 2024. Las capas 2004–05 no aportan imagen en esta ventana; no demuestran ausencia en esos años. El nombre de la capa no es la fecha exacta de captura de cada fotograma. Fuente: IGN / PNOA / SCNE, CC BY 4.0.

![Vuelos de 2000, 2004 y 2006, recortes en la misma ventana con ampliación de la huella](visita16-san-fernando-cubierta-2000-2004-2006.webp)

El [vuelo provincial del ICV de 2004](https://dadesobertes.gva.es/dataset/ortofoto-de-2004-de-la-provincia-de-valencia-en-rgb-y-de-50-cm-de-resolucion), a 0,50 m/píxel, **sí cubre el punto que queda en blanco en PNOA2004**. Muestra dos trazas estrechas en el mismo emplazamiento, ya con el entorno inmediato alterado, pero no el marco claro y continuo que se reconoce en PNOA 2006. Así se acota la lectura del marco, no la fecha de construcción: las sombras y la resolución no permiten excluir piezas de una cubierta en 2004 ni afirmar que las trazas sean peldaños. La ficha del mosaico da como rango de vuelo entre el 17 de mayo y el 28 de julio de 2004, no la fecha exacta de este recorte. Imagen central: Generalitat Valenciana / Institut Cartogràfic Valencià, licencia Creative Commons Attribution. Imágenes laterales: IGN / PNOA / SCNE, CC BY 4.0. Modificaciones: recorte, contorno sobreimpreso y ampliación; no son texturas del 3D.

La primera presencia identificable precede a la obra **J150032** ([formalización en el BOE](https://www.boe.es/diario_boe/txt.php?id=BOE-B-2015-37416)). La [nota del Ministerio de febrero de 2016](https://www.cultura.gob.es/actualidad/2016/02/20160224-sagunto.html) sitúa esa obra en un paño junto al acceso de visitantes por Armas y en el oeste de San Fernando cerca de una rampa de Ciudadela. No vincula la cubierta o un interior con ese contrato. El [expediente de emergencia de 2017](https://www.cultura.gob.es/en/actualidad/2017/06/20170609-sagunto.html) se refiere a varios sectores y es otra actuación; tampoco suministra una planta de la cubierta. La propia vista de conjunto que ilustra la nota de 2016 no resuelve el interior.

**Qué faltaría para dibujarlo:** una sección de obra ejecutada referida al mismo rectángulo, o dos vistas coincidentes de lo que hay debajo que permitan situarlo respecto del marco, la reja y la escalera exterior. No usar una rampa dibujada en un proyecto de acceso por Estudiantes, ni los ecos aéreos bajos, como sustituto.

## Verificación del exterior en la rama

Sobre `395dc3666d0925ca2cbe4d15fb293c7b9c3c0c36`, las dos escenas 3D de escritorio devolvieron la cubierta en las mismas 36 de 77 sondas verticales en torno al rectángulo. Se reconocieron las cuatro posiciones interiores de paño y las tres divisiones: en Atlas los paños están a 139,597 m y las divisiones a 139,551; en Simulador, a 139,620 y 139,574 m respectivamente. Son alturas del modelo, no una nivelación independiente. No se han alterado malla, puertas, rutas ni web pública. Esta comprobación no es una prueba en iPhone físico.
