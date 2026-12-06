# Pedres Blaves: de la subida de Gilet al encuentro con Crist Rei

**Sector 20, celda C3.** El paso ya tenía el [arranque con peldaños](sector20-pedres-blaves.md) y una [banda que seguía el relieve hasta Crist Rei](sector20-crist-rei-enlaces.md). El tramo superior no es una rampa lisa.

## Qué aparece en las fotos

- La [foto de Catastro, parcela 2859501YJ3925H (Crist Rei 5)](https://ovc.catastro.meh.es/OVCServWeb/OVCWcfLibres/OVCFotoFachada.svc/RecuperarFotoFachadaGet?ReferenciaCatastral=2859501YJ3925H) encuadra el desembarco mirando hacia Gilet: desciende entre los dos frentes que marca la cartografía, a un lado de la calzada adoquinada de Crist Rei. Se ven un remate de baranda y varios peldaños, pero no todas las huellas. El volumen blanco de esquina, la luminaria y el vial lateral permiten distinguirlo del acceso inferior.
- La [foto de la parcela 2859310YJ3925H (Crist Rei 4)](https://ovc.catastro.meh.es/OVCServWeb/OVCWcfLibres/OVCFotoFachada.svc/RecuperarFotoFachadaGet?ReferenciaCatastral=2859310YJ3925H) aporta un ángulo complementario con escalones laterales y baranda en X. La [imagen del 25](https://ovc.catastro.meh.es/OVCServWeb/OVCWcfLibres/OVCFotoFachada.svc/RecuperarFotoFachadaGet?ReferenciaCatastral=2859914YJ3925H) muestra esa solución frente a la fila opuesta y no justifica una baranda atravesando la salida. Se distinguen el tramo longitudinal hacia Gilet y los desniveles laterales de Crist Rei; no se encadenan como si fueran un único tramo recto.
- Los números 27 y 29 muestran fachadas opuestas, no una sección medida del paso. Las dos consultas por el número 3 devolvieron el mismo JPEG, no dos observaciones independientes. Los demás JPEG llevan fecha EXIF de 30/06/2014; el del 3 es de 08/11/2011. Las fotos contrastan con las [vistas de la SEMCV de 2023](sector20-gilet-pedres-fotos.md), que muestran la continuidad de los peldaños en la subida. Las imágenes se usan como referencia, no se redistribuyen ni sirven de textura.

El eje **12040724** de [ICV](https://datos.gob.es/es/catalogo/a10002983-callejero-digital-normalizado-de-la-comunitat-valenciana) y la [ortofoto ICV 2025](https://datos.gob.es/es/catalogo/a10002983-ortofoto-de-2025-de-la-provincia-de-valencia-en-rgbi-y-de-15-cm-de-resolucion) fijan emplazamiento y sentido. El tramo entre el arranque 3D y Crist Rei mide 34,14 m sobre el eje, con el extremo alto en E732724,00/N4395738,02, EPSG:25830.

## Modelo compartido

Se dibujan peldaños en 31,66 m de la parte central del paso sobre la banda ya contrastada, con altura muestreada en el relieve de cada visor. La solución es interpretativa: no fija el número, la cota ni la anchura real de cada peldaño. Conserva el comienzo, los últimos 2,03 m del encuentro final, las dos calles laterales, las huellas, la colisión y la navegación. No se prolongan la baranda ni los muros por defecto: falta verificar su geometría, los últimos metros de conexión y los acabados actuales.

## Comprobación local

![El mismo encuadre desde Crist Rei, antes y después en Atlas y Simulador](sector20-pedres-blaves-tramo-alto.webp)

Chromium/WebGL, dos vistas por visor (desde Gilet y desde Crist Rei), sin errores de página. Ambos visores muestran peldaños donde antes había una banda lisa; el segmento de referencia conserva su planta, sin cruces con las huellas ya contrastadas. Las 15 pruebas Node del sector pasan, incluidas las dos nuevas de límites y tratamiento de relieve adverso. No se verifica navegación a pie ni se toca el Site. El sector 20 sigue abierto.
