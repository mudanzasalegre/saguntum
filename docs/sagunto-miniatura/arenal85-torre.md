# Puerto B · Arenal 85, torre estrecha

Corrección parcial de los tres balcones procedurales sobre la cara P3 e0 de RC8440207YJ3984A (1,9723 m modelados). La torre de escalera tiene tres ventanas verticales estrechas contenidas en fábrica, no plataformas con barandilla. Se retiran únicamente los voladizos y accesorios near de esa cara; no se modifican volumen, cubierta, huecos, materiales, portones, balcón central de la casa, vecinos, ruta ni colisión.

## Fuentes
- [Catastro de la referencia exacta](https://ovc.catastro.meh.es/OVCServWeb/OVCWcfLibres/OVCFotoFachada.svc/RecuperarFotoFachadaGet?ReferenciaCatastral=8440207YJ3984A), imagen exterior de 122668 bytes.
- [Vista oblicua agosto 2022 desde nº81](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=39.6612608%2C-0.2219102&heading=254&pitch=27&fov=100), junto a vista mayo 2017, confirma torre y tres vanos sin balcones. ICV 2025 confirma orientación/planta, no altura de antepechos. No se reutiliza ninguna foto como textura.
- No se dispone de vista de fachada posterior a 2022 ni medidas reales de carpinterías. Los tres huecos altos conservan su ancho y altura procedural (1,048 × 2,025 m modelados), no dimensiones verificadas. Su alféizar se distingue en la pose B; la altura real, color y espesor del antepecho y estrechez de los huecos quedan pendientes. No equivalen a puertas ni se han abierto pasos.

## Validación
Solamente `dist/js/territory-facades.js`, guarda exacta RC/parte/arista, coordenadas, esquema y nivel de detalle. CPU: 24 condiciones de presupuesto/pose y guardas negativas, incluidas variante Classic y desviación de 1 mm del guard; se mantienen registros de las demás aristas/partes y el worker. Desaparecen tres losas y 33 accesorios de remate/reja (38→2 piezas target); se preservan las dos piezas de borde no objetivo. v91 presenta también las losas espurias en CPU; no se modifica esa versión.

QA WebKit nube WebGL2 progresivo, cámaras fijas, base 2bd7d203340262304757673042616dcd64f0155d (mismo wrapper Berenguer en ambos brazos) y única diferencia near: los ocho casos A/B Atlas/Sim listos con pendientes=0, fabric settled, errores=0. Máscaras de cambio exactas en ambos visores A46559 y B26177 píxeles. Control de plano 2D idéntico en Atlas y Sim. La escena no equivale a validación física Safari/WebGPU ni de todo el sector.

[Comparativa renderizada en ambos visores](arenal85-torre-visores.webp).
