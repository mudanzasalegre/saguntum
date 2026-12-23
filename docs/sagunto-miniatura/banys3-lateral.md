# Banys 3, esquina con Catorce de Abril — continuidad del revestimiento

Ajuste visual del retorno oeste en sector 21, Sagunto. El frente sur ya tenía ladrillo y zócalo; el lateral que forma la misma esquina conservaba un material genérico en la planta baja.

## Identificación y fuentes

- RC 3460801YJ3936A, parte 2, aristas e9 y e10 (2,433 m y 4,357 m en planta cartográfica). El frente sur e11 está individualizado en `sagunto-sector21-abril14-front.js` y no se modifica. [PEPCHAS tomo I p.143](https://aytosagunto.es/media/y1zhyqmy/04-95pl_tomoi_opt.pdf#page=143) documenta la dirección histórica nº3, no representa el alzado actual; p.144 corresponde al nº1. La identidad geométrica procede del modelo parcelario actual, no de equiparar ambas numeraciones históricas.
- Observación manual [agosto 2018 desde Banys](https://www.google.com/maps?layer=c&cbll=39.6802638,-0.2797396), [agosto 2022 desde Banys](https://www.google.com/maps?layer=c&cbll=39.6802763,-0.2797367) y [agosto 2022 desde Abril](https://www.google.com/maps?layer=c&cbll=39.6801519,-0.2797387): esquina y medianera identificadas; zócalo gris que gira y ladrillo claro en el retorno. No se copiaron imágenes, texturas, tonos exactos ni geometría de Maps. Observación histórica, no comprobación presencial de 2026.
- [Ortofoto ICV 2025 RGBI 15 cm](https://dadesobertes.gva.es/es/dataset/ortofoto-de-2025-de-la-provincia-de-valencia-en-rgbi-y-de-15-cm-de-resolucion), EPSG:25830 bbox 733291,4395789,733317,4395812, confirma la esquina y los dos flancos. No acredita por sí sola el acabado vertical. La foto catastral del frente no cargó.

## Modificación

Se prolonga únicamente el material de ladrillo claro y piedra gris de planta baja sobre e9/e10, con las bandas de .84 y 3.54 m heredadas del encuentro modelado en e11; son cotas interpretativas del modelo, no mediciones del edificio. Se mantienen los huecos actuales: el portón y la reja arqueados históricos requieren anclas exactas de sus jambas antes de recrearlos. No se alteran alturas, planta superior, balcones, cubierta, huella, e11, vecinos, firme ni navegación. No se añade ningún acceso.

## Validación

- Base exacta `5540494c3238980e1c6f0dd522bd149b0145a56c`. Único archivo de lógica modificado `territory-building-worker.js`. CPU rebasada: 672 rayos totales sin desplazamiento, e8/e11 exactos, +12 Near/+8 Street triángulos, Overview exacto y UV máxima deriva 5,3e−7. El Casal Santa Anna y cuatro vecinos conservan todos los buffers/filas en Near, Street y Overview; `territory-facades.js` intacto. Sin modificación de colisión ni Classic.
- Atlas progresivo y Simulador WebKit en nube: ocho capturas listas y sin errores, vistas A y B con mismos parámetros; diferencias >8 RGB de 4.922 y 30.735 píxeles respectivamente en zona evaluada, mismas máscaras por presentación, sin diferencia local entre visores. El ladrillo y la base de piedra se distinguen en ambos ángulos. Quedaron 4–6 tareas de fondo pendientes ajenas al frente. Plano 2D listo e idéntico antes/después en ambos visores; no se certifica Safari físico ni WebGPU.

![Comparativa desde dos ángulos](banys3-lateral-visores.webp)
