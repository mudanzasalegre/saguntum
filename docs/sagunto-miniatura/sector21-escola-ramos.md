# Sector 21 · Dos cuerpos de calle entre l’Escola y Carrer dels Rams (D5)

Atlas omitía el cuerpo de calle de la finca histórica Escola 20 y otro en la esquina con el Carrer dels Rams (Ramos). El Simulador ya los servía. En l’Escola se recuperan unos 8,14 m de frente geométrico; el segundo cuerpo gira de l’Escola a Ramos y no se le asigna número de portal. No se rehacen fachadas, entradas, pavimento ni rasantes.

| Pieza | Huella en Atlas | Altura de entrada en ambos modelos | MDSnE ICV 2015: píxeles íntegros, rango y mediana |
| --- | ---: | ---: | --- |
| `cat-3457308YJ3935G_part2-0` | 66,809 m² | 5,0 m | 40; 5,04–9,20 m; 6,00 m |
| `cat-3458801YJ3935G_part2-0` | 74,387 m² | 6,6 m | 38; 5,21–8,18 m; 6,63 m |

La ortofoto ICV 2025 respalda la cubierta sobre el frente de l’Escola y la continuidad en forma de L de la esquina de Ramos. Se conservan las entradas existentes y las escotaduras. Las muestras históricas no certifican cotas actuales. Se mantienen los cuerpos bajos de Escola 20; en Ramos, `part1-0` sigue representado en Judería y no se recupera `part3-0`: queda retrasado, no tiene píxel íntegro de 1 m en el MDSnE y su altura procede de la estimación por plantas. No se corrige `part4-0` a partir de la sola discrepancia en el relieve histórico.

Los contactos solo pasan si coinciden el identificador de la pieza y los dos anillos de cada [par registrado](sector21-exclusiones-cribado.tsv). Son dos contactos para Escola 20 y tres para la esquina de Ramos. No se amplía de modo general la tolerancia de solapes y se mantienen las fincas vecinas y el Simulador.

## Fuentes

- [Ortofoto ICV 2025, RGB de 15 cm](https://terramapas.icv.gva.es/0202_2025PVAL0015?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&LAYERS=2025PVAL0015_RGB&STYLES=&SRS=EPSG:25830&BBOX=733304,4395534,733357,4395603&WIDTH=1060&HEIGHT=1380&FORMAT=image/jpeg), consulta en EPSG:25830, no se usa como textura.
- [MDSnE ICV 2015, hoja 0668](https://descargas.icv.gva.es/dcd/03_mde/05_mdsn/2015_PVAL_0100/21_MallaEdif/01_25830_01_Hoja_CV50_03_TIF/030521_MDSnE_2015PVAL0100_25830_01_Hoja_CV50_0668.tif), ventana E733300–733361, N4395530–4395607. [Lectura de celdas interiores](../../research/geospatial/audit_roof_heights.py) sobre tesela `6_-2`.
- [PEPCHAS, Tomo IV, PDF p. 24](https://aytosagunto.es/media/vn4fu3et/04-95pl_tomoiv_opt.pdf#page=24): Escola 20, finca 34573-08, foto y planta históricas. [P. 25](https://aytosagunto.es/media/vn4fu3et/04-95pl_tomoiv_opt.pdf#page=25) es Escola 22, ficha independiente. No se trasladan detalles ni se infiere su estado actual.
- [Foto catastral de Escola 20](https://ovc.catastro.meh.es/OVCServWeb/OVCWcfLibres/OVCFotoFachada.svc/RecuperarFotoFachadaGet?ReferenciaCatastral=3457308YJ3935G) y [foto de la finca de la esquina](https://ovc.catastro.meh.es/OVCServWeb/OVCWcfLibres/OVCFotoFachada.svc/RecuperarFotoFachadaGet?ReferenciaCatastral=3458801YJ3935G), ambas con fecha EXIF de 30/06/2014. La primera muestra el número 20, huecos con reja, balcón y zócalo; la segunda un frente con portón, pero no documenta ambos lados de la esquina. No se han incorporado las fotos ni sus carteles al modelo.
- La [red del Simulador](../../dist/assets/network/3_-1.json) etiqueta el cruce como Carrer de l’Escola y Carrer dels Rams (`163560125:1`). Esa alineación no se usa como prueba de acabado de toda l’Escola.

## Comprobación local

[Atlas antes y después desde el aire y a pie](sector21-escola-ramos-comparacion.webp). Las vistas peatonales son cercanas por la estrechez de las calles: verifican el paramento recuperado, no documentan todas sus aberturas. El Simulador se comprobó en los tres encuadres con WebGL2, tesela `6_-2` y red `3_-1`. No hubo errores de página. Pasaron 84 pruebas de regresión de los sectores 20 y 21.

Dieciocho de 64 candidatos del cribado han sido recuperados y comprobados; quedan 46. Es un recuento de casos, no de avance total del sector. Sector 21 abierto; sector 20 en pausa; `main` y el Site intactos.
