# Sector 20 · Cinco frentes de Crist Rei según fotos de 2014

Los cinco JPEG se recuperaron del servicio de fachadas de la Dirección General del Catastro. Cada foto lleva la referencia catastral sobreimpresa y las tomas se solapan: se reconocen la junta 39/41, el 41 amarillo junto al 43 de piedra y la transición hacia 45/47. Los cinco archivos traen la misma fecha EXIF (30/06/2014, hora 00:00); no se interpreta como hora real de toma ni como prueba de estado actual. La [documentación INSPIRE, pp. 21 y 23](https://www.catastro.hacienda.gob.es/webinspire/documentos/Conjuntos%20de%20datos.pdf#page=21) advierte que estas imágenes se catalogan como `NotOfficial`. Atribución: Dirección General del Catastro. Se enlazan las originales como referencia, sin copiar sus píxeles en el repositorio ni en el visor.

| Nº | Referencia fotográfica | Qué se reconstruye en la cara norte |
|---|---|---|
| 39 | [2859907YJ3925H](https://ovc.catastro.meh.es/OVCServWeb/OVCWcfLibres/OVCFotoFachada.svc/RecuperarFotoFachadaGet?ReferenciaCatastral=2859907YJ3925H) | Revoco rojizo, dos huecos con rejas, puerta central y línea horizontal de remate. |
| 41 | [2859906YJ3925H](https://ovc.catastro.meh.es/OVCServWeb/OVCWcfLibres/OVCFotoFachada.svc/RecuperarFotoFachadaGet?ReferenciaCatastral=2859906YJ3925H) | Revoco ocre, zócalo de piedra, dos arcos con balaustrada y hueco de acceso separado. |
| 43 | [2859905YJ3925H](https://ovc.catastro.meh.es/OVCServWeb/OVCWcfLibres/OVCFotoFachada.svc/RecuperarFotoFachadaGet?ReferenciaCatastral=2859905YJ3925H) | Frente de mampostería, puerta clara bajo una retícula translúcida, hueco lateral oscuro y abertura inferior. |
| 45 | [2859904YJ3925H](https://ovc.catastro.meh.es/OVCServWeb/OVCWcfLibres/OVCFotoFachada.svc/RecuperarFotoFachadaGet?ReferenciaCatastral=2859904YJ3925H) | Paño claro, ventana con reja y banda de ladrillo en el tramo visible; sin inventar el acceso oculto. |
| 47 | [2859903YJ3925H](https://ovc.catastro.meh.es/OVCServWeb/OVCWcfLibres/OVCFotoFachada.svc/RecuperarFotoFachadaGet?ReferenciaCatastral=2859903YJ3925H) | Revoco rosado y dos huecos bajos confirmados; no dibujar la vegetación como parte de la fachada. |

Los acabados y proporciones son interpretativos. La foto catastral del 43 sustituye como referencia a la vista sin identificar del anuncio; no mide los cuerpos de cubierta. Los datos de Catastro, ICV y cotas de 2015 se conservan en [el cotejo anterior](sector20-crist-rei-tramo-39-47.md). Los vuelos de 2021/2025 ayudan a localizar la manzana, pero no actualizan lo visible desde calle.

## Integración y límites

`sagunto-crist-rei-fronts.js` comparte las formas entre Atlas y Simulador. Solo usa los bordes de calle identificados, con subdivisiones propias de cada tesela. Sustituye el detalle genérico en esos bordes, conserva los muros base y permite que las caras contiguas sigan su geometría original. No cambia huellas, ejes, colisiones, perfiles de cubierta ni tejados altos. En las fotos de 39/45/47 hay desniveles, peldaños, muros y barandillas; su rasante y medidas aún no están verificadas y no se modifica la circulación en esta tanda. Queda pendiente el contraste con fotos recientes. El sector 20 sigue abierto.

![Dos vistas de los frentes reinterpretados en Atlas y Simulador](sector20-crist-rei-frentes-catastro-visores.webp)

Validación local en Chromium: calle y vista oblicua en ambos visores; el Simulador carga la tesela de detalle y conserva los dos cuerpos de atrás del 43, sin duplicar la cara delantera con la malla aérea. Siete pruebas automáticas de orientación, selección de bordes y regresión de cubiertas vecinas y Doctor Palos.
