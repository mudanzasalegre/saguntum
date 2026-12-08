# Sector 21 · Dos cuerpos de la manzana de Isabel Cuello (E5)

Se recuperan dos cuerpos omitidos en Atlas junto a Carrer Isabel Cuello, entre Castell y Leonardo Argensola. El Simulador ya los servía. No se asignan números de portal ni se trasladan acabados entre fincas. La ortofoto actual muestra cubierta en cada huella, con cambios de tono que no se convierten en medidas de altura ni en texturas nuevas.

| Pieza | Huella Atlas | Contacto con máscaras, % de huella | MDSnE ICV 2015: píxeles íntegros, rango y mediana |
| --- | ---: | ---: | --- |
| `cat-3557605YJ3935H_part1-0` | 54,396 m² | 0,042232 % | 27; 5,14–9,00 m; 6,22 m |
| `cat-3557607YJ3935F_part1-0` | 71,283 m² | 0,050801 % | 40; 4,67–8,01 m; 5,94 m |

Se registran únicamente los pares exactos del [cribado](sector21-exclusiones-cribado.tsv): cinco contactos de la primera pieza y uno de la segunda. Cada anillo sigue sujeto al cotejo de todos sus vértices. No se amplía de forma general la tolerancia de solapes y se mantienen los cuerpos vecinos y los cuerpos de Judería de las dos parcelas. Se conservan las entradas de altura (dos plantas en Atlas, 6,1 m en Simulador): el MDSnE histórico ayuda a confirmar relieve, no certifica cornisa actual. No cambian calles, terreno, fachadas de referencia ni colisiones del Simulador.

## Contraste en la manzana de Castell–En Jou (E4)

Se mantienen pendientes `cat-3559813YJ3935H_part3-0` y las partes 1, 4 y 6 de `3559812YJ3935H`. En la parcela 35598-13, part3 rodea a un cuerpo bajo ya dibujado en Judería. Los tres píxeles completos del relieve de 2015 (5,59–5,85 m) no permiten distinguir hoy el borde sombreado frente al volumen ya representado. El recorte 2025 no justifica dar a toda la huella el mismo tipo de cubierta. En la parcela 35598-12, las tres piezas quedan bajo sombra cerca de En Jou: part1 tiene rango 2,76–9,95 m en cinco píxeles, part4 mediana 9,04 m en cinco píxeles frente a entradas de 9,0/6,6 m, y part6 no admite ningún píxel íntegro. No se modifica esa manzana ni se rellena el espacio entre las piezas por aproximación.

## Fuentes

- [Ortofoto ICV 2025, recorte E5](https://terramapas.icv.gva.es/0202_2025PVAL0015?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&LAYERS=2025PVAL0015_RGB&STYLES=&SRS=EPSG:25830&BBOX=733461,4395508,733506,4395564&WIDTH=900&HEIGHT=1120&FORMAT=image/jpeg) y [recorte E4](https://terramapas.icv.gva.es/0202_2025PVAL0015?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&LAYERS=2025PVAL0015_RGB&STYLES=&SRS=EPSG:25830&BBOX=733426,4395632,733471,4395671&WIDTH=900&HEIGHT=780&FORMAT=image/jpeg), RGB de 15 cm, EPSG:25830.
- [MDSnE ICV 2015, hoja 0668](https://descargas.icv.gva.es/dcd/03_mde/05_mdsn/2015_PVAL_0100/21_MallaEdif/01_25830_01_Hoja_CV50_03_TIF/030521_MDSnE_2015PVAL0100_25830_01_Hoja_CV50_0668.tif), ventana E733421–733510, N4395504–4395677. [Lectura de píxeles interiores](../../research/geospatial/audit_roof_heights.py) sobre tesela `6_-2`.
- El eje de Isabel Cuello se contrastó en la [red del Simulador](../../dist/assets/network/3_-1.json), registro `163560111:0`. La cercanía al eje localiza la manzana, no sustituye al callejero de portales.

## Comprobación local

[Atlas antes y después en dos vistas aéreas](sector21-isabel-cuello-comparacion.webp). Los cuerpos aparecen desde ambas vistas. El Simulador se comprobó en WebGL2 sin cambios, con la tesela `6_-2` y la red `3_-1`. No hubo errores de página. Pasaron 71 pruebas de regresión de los sectores 20 y 21.

Trece de los 64 candidatos del cribado han sido recuperados y comprobados; quedan 51. Es un recuento de casos, no de avance total del sector. Sector 21 abierto; sector 20 en pausa; `main` y el Site intactos.
