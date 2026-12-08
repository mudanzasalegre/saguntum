# Sector 21 · Esquina sur de l’Escola con dels Rams, cubierta vecina y frente de En Jou

Atlas omitía tres cuerpos por contactos mínimos con las exclusiones patrimoniales. La esquina de **l’Escola con dels Rams** recupera su lado sur, distinto del cuerpo de 74,387 m² ya restaurado enfrente. Tiene unos 4,10 m hacia l’Escola y 6,77 m hacia dels Rams. Se repone también la cubierta norte de otra finca de la misma manzana, sin cerrar su patio, y un tramo de En Jou de unos 5,80 m. El Simulador ya incorporaba los tres cuerpos. No se asigna número de portal ni se modifican alturas, fachadas documentadas o pavimentos.

| Pieza | Huella en Atlas | Altura de entrada Atlas / Simulador | MDSnE ICV 2015: celdas íntegras, rango y mediana |
| --- | ---: | ---: | --- |
| `cat-3457905YJ3935G_part1-0`, esquina sur | 24,537 m² | 6,0 / 6,0 m | 10; 5,71–6,09 m; 5,93 m |
| `cat-3457302YJ3935N_part3-0`, cubierta norte | 68,510 m² | 7,0 / 7,0 m | 43; 4,41–9,27 m; 6,55 m |
| `cat-3559808YJ3935H_part1-0`, En Jou | 37,719 m² | 8,4 / 8,0 m | 22; 8,14–9,13 m; 8,27 m |

- **Esquina sur:** el contacto de 0,392743 % es solo con la pieza baja de la propia finca (`part2-0`) del contexto Judería. Se conserva baja y separada: Atlas 3,4 m de entrada, Simulador 4,8 m, mediana histórica 4,78 m en ocho celdas. La discrepancia no se resuelve aquí.
- **Cubierta norte:** contacto de 0,089864 % con una pieza existente del entorno Berenguer. La ortofoto distingue la cubierta clara norte y el vacío central adyacente. No se modifica la escotadura ni se aplica al resto de la finca una altura común.
- **En Jou:** contacto conjunto de 0,254339 % con dos piezas del contexto protegido de Plaça Major. El borde y la cubierta contrastan con ambas piezas vecinas; no se alteran sus máscaras. Parte de la cubierta está en sombra en la ortofoto. Se respeta la diferencia entre las dos alturas originales: el relieve histórico no fija la cota actual de la cornisa.

Cada excepción exige el identificador de la pieza y los dos anillos de cada [contacto registrado](sector21-exclusiones-cribado.tsv). No se relajan otros solapes ni se recupera aquí la pieza interior de En Jou `cat-3559813YJ3935H_part3-0`.

## Fuentes

- Ortofoto verdadera ICV 2025, RGB de 15 cm, no usada como textura: [l’Escola y dels Rams](https://terramapas.icv.gva.es/0202_2025PVAL0015?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&LAYERS=2025PVAL0015_RGB&STYLES=&SRS=EPSG:25830&BBOX=733313,4395548,733367,4395595&WIDTH=540&HEIGHT=470&FORMAT=image/jpeg), [cubierta norte y manzana](https://terramapas.icv.gva.es/0202_2025PVAL0015?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&LAYERS=2025PVAL0015_RGB&STYLES=&SRS=EPSG:25830&BBOX=733296,4395497,733344,4395607&WIDTH=480&HEIGHT=1100&FORMAT=image/jpeg) y [En Jou](https://terramapas.icv.gva.es/0202_2025PVAL0015?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&LAYERS=2025PVAL0015_RGB&STYLES=&SRS=EPSG:25830&BBOX=733423,4395698,733472,4395749&WIDTH=490&HEIGHT=510&FORMAT=image/jpeg).
- [MDSnE ICV 2015, hoja 0668](https://descargas.icv.gva.es/dcd/03_mde/05_mdsn/2015_PVAL_0100/21_MallaEdif/01_25830_01_Hoja_CV50_03_TIF/030521_MDSnE_2015PVAL0100_25830_01_Hoja_CV50_0668.tif), ventana de sector E733000–733500, N4395500–4396000. [Lectura de celdas interiores](../../research/geospatial/audit_roof_heights.py) sobre tesela `6_-2`.
- Fotos catastrales históricas de [esquina sur](https://ovc.catastro.meh.es/OVCServWeb/OVCWcfLibres/OVCFotoFachada.svc/RecuperarFotoFachadaGet?ReferenciaCatastral=3457905YJ3935G), [finca de la cubierta norte](https://ovc.catastro.meh.es/OVCServWeb/OVCWcfLibres/OVCFotoFachada.svc/RecuperarFotoFachadaGet?ReferenciaCatastral=3457302YJ3935N) y [En Jou](https://ovc.catastro.meh.es/OVCServWeb/OVCWcfLibres/OVCFotoFachada.svc/RecuperarFotoFachadaGet?ReferenciaCatastral=3559808YJ3935H). La primera muestra rejas y un hueco alto; la de En Jou, fábrica vista y un vano estrecho. La foto de la finca de la cubierta norte es de calle y no acredita su volumen trasero. No se incorporan las fotografías ni se afirman acabados actuales a partir de ellas.
- [Red de calles del Simulador, `3_-1`](../../dist/assets/network/3_-1.json); no se varía el eje de ninguna calle.

## Comprobación local

[Atlas antes y después a pie y desde el aire](sector21-rams-sur-enjou-comparacion.webp). Las fachadas de las capturas llevan los materiales interpretativos del visor. La persiana dibujada por el material genérico en En Jou no acredita un garaje; la foto histórica muestra un vano estrecho. Las tres piezas recuperadas aparecen una sola vez en la malla urbana base y las cuatro piezas vecinas protegidas no se duplican en esa malla. Se comprobó el Simulador en WebGL2 (`6_-2` y red `3_-1`) sin editar sus archivos. Pasaron 92 pruebas de regresión de los sectores 20 y 21 y la comprobación de ambos visores sin errores de página.

Con esta tanda, 23 de 64 candidatos del cribado han sido recuperados. Quedan 41 por revisar. Es un recuento de casos, no de cierre del sector. Sector 21 abierto; sector 20 en pausa; `main` y el Site intactos.
