# Carrer de Na Marcena, 3 — cierre del Casal Santa Anna

Corrección localizada en el sector 21 de Sagunto. El hueco principal era una puerta genérica acristalada; la observación histórica muestra un cierre alto de reja y el balcón inmediatamente superior de color azul.

## Identificación y fuentes

- [FJFS, AC Falla Santa Anna](https://fjfs.es/arxiu/ac-falla-santa-anna/) y [registro municipal de asociaciones festivas](https://aytosagunto.es/media/hwygnmzn/r-asociaciones-municipal-festives.pdf#page=1): confirman la dirección nº 3, no las medidas del alzado.
- [Catastro, RC 3359403YJ3935G](https://ovc.catastro.meh.es/OVCServWeb/OVCWcfLibres/OVCFotoFachada.svc/RecuperarFotoFachadaGet?ReferenciaCatastral=3359403YJ3935G), EXIF 30/06/2014; confirma relación del hueco cerrado y balcón. [Observación de calle de agosto de 2018](https://www.google.com/maps?layer=c&cbll=39.6798641,-0.2809213) y [agosto de 2022](https://www.google.com/maps?layer=c&cbll=39.6798584,-0.2809275), rumbo sur: nº 3, reja y balcón azul. No implica estado actual confirmado; no se copiaron imágenes, texturas, tonos exactos ni geometría de Maps.
- [CartoCiudad/DGC, portal nº 3](https://api-features.idee.es/collections/address/items/AD_ADDRESS_PPK_10.46.G46_462200139604), E733196.110/N4395756.362 (EPSG:25830; registro vigente 28/10/2026, no fecha de fotografía); proyección sobre e4 t=.440505 a .296 m, en la bahía central t=.4–.6. Identificador `cat-3359403YJ3935G_part1-0`, e4 [3198.8,-761.3]→[3193.3,-749.8]. El portal de dirección no mide umbral ni vano.

## Modificación

Cierre opaco con siete barras verticales y travesaño simplificados, usando proporciones visuales interpretativas dentro del frente stock; no se presenta como levantamiento medido. El balcón existente conserva su matriz y geometría; se modifica sólo el color del canto/elemento de losa, como aproximación al azul observado. No se añade ni se transcribe placa, rótulo, acceso transitable, decoración ni otro volumen. Se conserva el resto del frente, la cubierta, huella, calle y navegación. La placa y las cotas reales quedan pendientes de evidencia específica.

## Validación

- Base exacta de rama `51e630ca12250de35461514ba52070fed2bd52f3`, dos archivos de dibujo: `territory-building-worker.js` y `territory-facades.js`. CPU: +60/+68 triángulos Near/Street; 179/33 triángulos no objetivo idénticos, cuatro vecinos y Overview exactos, 69+69 rayos negativos, siete barras por modo y fondo cerrado. Se eliminan cuatro piezas del antiguo marco; sólo la losa del balcón existente cambia de color. No cambia la colisión, la altura, la cubierta ni los datos de acceso; Classic no se modificó ni se certificó.
- Dos cámaras fijas, FOV 78°, en Atlas progresivo y Simulador WebKit en nube: ocho capturas listas, sin errores de página. Entre antes y después, 55.080 píxeles cambiados (diferencia RGB >8) en A y 47.485 en B en la zona visual evaluada; máscaras exactas por presentación y candidatos iguales localmente entre ambos visores. El cambio está concentrado en el vano y balcón, sin alterar los vecinos. Las tareas de carga de fondo no terminaron (5–6 pendientes); la fachada sí se ve estable en ambos modos.
- Plano alternativo 2D listo y píxeles idénticos antes/después en Atlas y Simulador. La prueba en nube no certifica Safari físico, WebGPU ni la publicación pública.

![Comparativa desde dos ángulos, Atlas y Simulador](na-marcena3-casal-visores.webp)
