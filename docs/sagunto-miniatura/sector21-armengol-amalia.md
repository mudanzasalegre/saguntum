# Sector 21 · Frente de n’Armengol y esquina de n’Amàlia Danés con Penya Esvaradora (C4)

Atlas omitía dos cuerpos existentes por contactos mínimos con las exclusiones patrimoniales. Se recupera un frente de unos 7,72 m en n’Armengol y el giro de la otra finca entre n’Amàlia Danés y Penya Esvaradora, con lados aproximados de 10,17 m y 8,60 m. El Simulador ya incorporaba ambos cuerpos. No se asigna número de portal ni se modifican alturas, acabados, pavimentos o caminos.

| Pieza | Superficie en Atlas | Altura de entrada en ambos modelos | MDSnE ICV 2015: celdas íntegras, rango y mediana |
| --- | ---: | ---: | --- |
| `cat-3358401YJ3935G_part2-0` | 46,826 m² | 6,20 m | 28; 5,79–6,96 m; 6,20 m |
| `cat-3458301YJ3935G_part1-0` | 69,617 m² | 8,00 m | 44; 6,90–7,94 m; 7,21 m |

La ortofoto ICV 2025 muestra cubierta continua sobre las dos piezas. Cada excepción comprueba identificador y anillos exactos de un [contacto registrado](sector21-exclusiones-cribado.tsv): 0,032859 % en n’Armengol, con el contexto del Calvari, y 0,116576 % en la esquina, con una pieza del contexto protegido de Santa Maria. No se elimina ninguna máscara ni se cambia el modelo patrimonial. Los cuerpos interiores de las fincas de la esquina se dejan para lectura separada; no se extiende la excepción al patio ni a las medianeras contiguas. Las cotas del MDSnE son históricas, no una medición actual de cornisa.

## Fuentes y límites

- [Ortofoto ICV 2025, RGB de 15 cm](https://terramapas.icv.gva.es/0202_2025PVAL0015?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&LAYERS=2025PVAL0015_RGB&STYLES=&SRS=EPSG:25830&BBOX=733204,4395634,733296,4395692&WIDTH=920&HEIGHT=580&FORMAT=image/jpeg), consulta EPSG:25830, solo para contraste.
- [MDSnE ICV 2015, hoja 0668](https://descargas.icv.gva.es/dcd/03_mde/05_mdsn/2015_PVAL_0100/21_MallaEdif/01_25830_01_Hoja_CV50_03_TIF/030521_MDSnE_2015PVAL0100_25830_01_Hoja_CV50_0668.tif), ventana E733202–733298, N4395632–4395694. [Lectura de celdas interiores](../../research/geospatial/audit_roof_heights.py) sobre tesela `6_-2`.
- [Foto catastral de la primera finca](https://ovc.catastro.meh.es/OVCServWeb/OVCWcfLibres/OVCFotoFachada.svc/RecuperarFotoFachadaGet?ReferenciaCatastral=3358401YJ3935G), EXIF 08/11/2011: dos huecos superiores, paños claros y zócalo gris. [Foto de la esquina](https://ovc.catastro.meh.es/OVCServWeb/OVCWcfLibres/OVCFotoFachada.svc/RecuperarFotoFachadaGet?ReferenciaCatastral=3458301YJ3935G), EXIF 30/06/2014: portón de madera y huecos superiores. Es una sola vista histórica por finca; ninguna prueba el estado de todos los alzados hoy. No se incorporan como texturas ni se reproducen sus detalles.
- La [red en la tesela `3_-1`](../../dist/assets/network/3_-1.json) identifica n’Armengol (`163560124`), n’Amàlia Danés (`87552084`) y Penya Esvaradora (`87552085`). El [BOP 2023/16433, anexo p. 3](https://aytosagunto.es/media/wndkfoai/bop21dic-2023_16433_-es.pdf#page=3) confirma que el Ayuntamiento suprimió el vial rodado previsto por el interior de la manzana entre Sant Ramon, Amàlia Danés, Cavallers y Armengol. No se ha dibujado ese atajo de planeamiento como calle existente.

## Comprobación local

[Atlas antes y después a pie y desde el aire](sector21-armengol-amalia-comparacion.webp). Las vistas muestran la continuidad de los volúmenes, no una reproducción fotográfica de las fachadas. Las piezas recuperadas aparecen una sola vez en la malla urbana base y las dos piezas protegidas no se duplican en esa malla. Se contrastó el Simulador ya existente en WebGL2 (`6_-2` y red `3_-1`) sin editar sus archivos. Pasaron 87 pruebas de regresión de los sectores 20 y 21, además de las comprobaciones en ambos visores sin errores de página.

Con esta tanda, 20 de 64 candidatos del cribado han sido recuperados; quedan 44 por revisar. Es un recuento de casos, no de cierre del sector. Sector 21 abierto; sector 20 en pausa; `main` y el Site intactos.
