# Sector 21 · Tres cuerpos altos en el entorno de General Canino (E2)

Atlas omitía tres cuerpos de la parcela `3560505YJ3936B`; estaban en el inventario y el Simulador ya los representaba. Ocupan 119,586 m² en planta. La revisión se limita a recuperar los volúmenes cartográficos, no a reconstruir la fachada ni a asignar un número de portal. El cuerpo principal llega a unos 5,9 m del borde 21/22; el encuadre incluye el contexto al este, sin modificarlo.

| Pieza | Huella en Atlas | Altura de entrada en ambos modelos | MDSnE ICV 2015: píxeles íntegros, rango y mediana |
| --- | ---: | ---: | --- |
| `part2-0` | 12,318 m² | 19,2 m | 4; 20,02–20,13 m; 20,06 m |
| `part3-0` | 25,989 m² | 20,0 m | 11; 17,80–20,43 m; 20,29 m |
| `part4-0` | 81,279 m² | 18,0 m | 45; 15,14–19,28 m; 17,64 m |

La ortofoto ICV 2025 muestra el tramo de cubierta occidental y el principal, y permite distinguir la pieza 2 de la parte baja contigua. El relieve normalizado histórico respalda el contraste de altura entre ambos, no certifica alturas actuales. Se conservan las entradas existentes y las escotaduras del contorno. El cuerpo bajo `part1-0` queda intacto; no se recupera `part5-0`, que tiene un solo píxel íntegro de 2015, altura del Simulador derivada de una planta y un borde junto a un volumen de 28 m.

Se registran solo los pares de anillos exactos de estas tres piezas, cuatro contactos para part4 y uno para cada una de las otras dos. El [cribado](sector21-exclusiones-cribado.tsv) registra las máscaras. No cambia la tolerancia general, el Simulador, el terreno, las calles ni ningún edificio donde no coincidan exactamente los contornos.

## Fuentes

- [Ortofoto ICV 2025, RGB de 15 cm, recorte E2](https://terramapas.icv.gva.es/0202_2025PVAL0015?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&LAYERS=2025PVAL0015_RGB&STYLES=&SRS=EPSG:25830&BBOX=733461,4395834,733510,4395885&WIDTH=980&HEIGHT=1020&FORMAT=image/jpeg), EPSG:25830. Se usa solo como referencia.
- [MDSnE ICV 2015, hoja 0668](https://descargas.icv.gva.es/dcd/03_mde/05_mdsn/2015_PVAL_0100/21_MallaEdif/01_25830_01_Hoja_CV50_03_TIF/030521_MDSnE_2015PVAL0100_25830_01_Hoja_CV50_0668.tif), ventana E733458–733513, N4395831–4395888. [Método de muestreo](../../research/geospatial/audit_roof_heights.py) sobre tesela `6_-2`.
- El [Ayuntamiento sitúa General Canino en el barrio del Salt](https://aytosagunto.es/es/el-municipio/fiestas/fiestas-de-barrio/); esa referencia no asigna direcciones a las tres piezas.

## Comprobación local

[Atlas antes y después desde dos ángulos](sector21-salt-e2-comparacion.webp), incluyendo vista desde el este. Se contrastó el Simulador WebGL2 sin cambios, con las teselas de edificios de ambos lados `6_-2` y `7_-2` y la red `3_-1`. No hubo errores de página. Pasaron 78 pruebas de regresión de los sectores 20 y 21.

Dieciséis de 64 candidatos del cribado han sido recuperados y comprobados; quedan 48. Es un recuento de casos, no de avance total del sector. Sector 21 abierto; sector 20 en pausa; `main` y el Site intactos.
