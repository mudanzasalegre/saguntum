# Sector 21 · Dos fachadas en Alcoi, números 7 y 9

En **D5**, se sustituyen los alzados esquemáticos que dan a Alcoi, no los edificios completos. En el **7**, el portón con reja, la ventana baja, las dos rejas altas y el zócalo de mampostería sustituyen los balcones generados. En el **9**, se distinguen la puerta de madera de dos hojas con dintel, la ventana con reja y los dos huecos altos, más estrechos. La foto del 9 solo deja ver parte del vano derecho: no se reconstruye el paño oculto ni el detalle completo de ese vano.

**Evidencia.** Las fotos catastrales del [n.º 7, 3457103YJ3935E](https://ovc.catastro.meh.es/OVCServWeb/OVCWcfLibres/OVCFotoFachada.svc/RecuperarFotoFachadaGet?ReferenciaCatastral=3457103YJ3935E) y del [n.º 9, 3457102YJ3935E](https://ovc.catastro.meh.es/OVCServWeb/OVCWcfLibres/OVCFotoFachada.svc/RecuperarFotoFachadaGet?ReferenciaCatastral=3457102YJ3935E) llevan fecha EXIF **30/06/2014** y muestran los números sobre sus propios accesos. Los huecos se deben a esas fotos y a las huellas existentes, no a mediciones fotogramétricas. El [callejero ICV](https://datos.gob.es/es/catalogo/a10002983-callejero-digital-normalizado-de-la-comunitat-valenciana) sitúa **700831** y **706337** sobre las respectivas caras oeste. Los portales no se usan como cota de umbral. El contraste visual del tramo de Alcoi en agosto de 2022 distingue el 11 y confirma los huecos principales. También muestra un revoco más claro que en las fotos antiguas: usamos tonos neutros y no certificamos colores o carpintería actuales. No se incorporan imágenes de fachada como textura.

| Frente | Parte catastral | Atlas | Simulador |
| --- | --- | --- | --- |
| Alcoi 7 | `cat-3457103YJ3935E_part3-0` | arista 1, caserío de Calvario, ~7,92 m en UTM | arista 5, ~7,92 m |
| Alcoi 9 | `cat-3457102YJ3935E_part3-0` | arista 1, malla urbana, ~8,52 m en UTM | arista 1, ~8,51 m |

No cambian las huellas, la cubierta, la rasante, el callejón ni la navegación. Los detalles no pasan al contexto de la Judería ni al 11. El portal de l’Escola queda separado; las tomas de l’Escola en 2011, 2017 y 2022 no se usan para prolongar el alzado. La parte estrecha `3457102…part2` sigue sin resolverse: tres retornos altos se agrupan junto a un borde y comparten pulsos con retornos más bajos, mientras que el centro se concentra sobre 78,25 m. No es evidencia de una cubierta homogénea, ni se ha asignado a esa parte la celosía que se ve desde el cruce.

![Los dos frentes actualizados en Atlas y Simulador](sector21-alcoi-7-9-visores.webp)

**Control:** dos cámaras locales por portal y visor en Chromium/WebGL2. Solo cambian las dos caras documentadas de la tesela de **3.319 partes** en el Simulador; los demás cuerpos, las cotas base y la vista general son idénticos en la comprobación de malla. **225 pruebas** de los sectores 20 y 21 aprobadas, incluidas tres nuevas sobre selección, vanos y límites. No se certifican la accesibilidad, WebGPU ni los móviles reales. El sector 21 sigue abierto.
