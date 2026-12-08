# Sector 21 · Cubierta junto a n’Amàlia Danés, frente de Major y cubierta interior oriental

Atlas omitía tres cuerpos por contactos pequeños con máscaras vecinas. Se repone una cubierta interior de C4 detrás del frente de n’Amàlia Danés, un cuerpo estrecho del Carrer Major cerca de En Jou y una cubierta de E4. El Simulador ya incorporaba los tres. No se asignan números de portal ni se rehacen fachadas, alturas, calles o pavimentos.

| Pieza | Huella en plano Atlas | Altura de entrada en ambos modelos | MDSnE ICV 2015: celdas íntegras, rango y mediana |
| --- | ---: | ---: | --- |
| `cat-3358415YJ3935G_part2-0`, cubierta interior de C4 | 33,412 m² | 8,0 m | 18; 6,59–8,28 m; 7,44 m |
| `cat-3559806YJ3935H_part1-0`, Carrer Major | 23,577 m² | 8,4 m | 11; 6,23–8,73 m; 8,11 m |
| `cat-3558711YJ3935H_part4-0`, cubierta interior de E4 | 58,342 m² | 7,8 m | 35; 6,74–8,46 m; 7,86 m |

- **C4:** la cubierta de teja coincide con el cuerpo retrasado, no con otro alzado público. Contacto de 0,000022 % con `3358416YJ3935G_part1-0`. La pieza de calle de la misma finca y el espacio verde junto a la cubierta no se modifican.
- **Major:** el vuelo ICV 2025 tiene sombra. La cubierta se distingue en PNOA 2021 y 2024; la fotografía catastral de 2014 muestra una finca estrecha entre las dos casas vecinas. La única excepción es el contacto de 0,239723 % con `3559805YJ3935H_part3-0` del contexto Plaça Major. Se mantienen los cuerpos contiguos y la recuperación anterior de En Jou.
- **E4:** el paño norte de la cubierta se distingue de los patios y las piezas más bajas. se conservan las escotaduras del contorno y no se interpreta la retícula visible de la ortofoto como paneles o lucernario. El 0,192527 % de contacto total corresponde a cuatro máscaras exactas, una de la propia finca y tres de dos fincas vecinas.

**Separado en Camí Reial.** PNOA 2021 y 2024 corroboran la cubierta de `cat-3659202YJ3935H_part2-0`, que estaba en sombra en 2025. En cartografía, la huella del elemento OSM `845070321` cubre aproximadamente el 99,5 % de ese cuerpo, pero el cuerpo catastral ocupa solo el 42,9 % de la huella OSM. No son dos edificios necesariamente distintos ni dos anillos intercambiables. No se incorpora otro volumen ni se elimina el OSM sin comprobar cuál de los dos se representa dentro de cada visor. La altura de entrada tampoco es igual (12 m Atlas; 13 m Simulador). Ambos registros quedan sin cambios; la captura local de Camí Reial es idéntica antes y después.

## Fuentes

- ICV 2025 verdadero RGB de 15 cm, no usado como textura: [C4](https://terramapas.icv.gva.es/0202_2025PVAL0015?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&LAYERS=2025PVAL0015_RGB&STYLES=&SRS=EPSG:25830&BBOX=733218,4395625,733268,4395668&WIDTH=750&HEIGHT=645&FORMAT=image/jpeg), [E3](https://terramapas.icv.gva.es/0202_2025PVAL0015?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&LAYERS=2025PVAL0015_RGB&STYLES=&SRS=EPSG:25830&BBOX=733403,4395713,733473,4395796&WIDTH=700&HEIGHT=830&FORMAT=image/jpeg), [E4](https://terramapas.icv.gva.es/0202_2025PVAL0015?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&LAYERS=2025PVAL0015_RGB&STYLES=&SRS=EPSG:25830&BBOX=733435,4395587,733487,4395634&WIDTH=780&HEIGHT=705&FORMAT=image/jpeg).
- Contraste de sombra IGN/PNOA: [2021](https://www.ign.es/wms/pnoa-historico?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&STYLES=default&SRS=EPSG:25830&LAYERS=PNOA2021&BBOX=733403,4395713,733473,4395796&WIDTH=700&HEIGHT=830&FORMAT=image/png) y [2024](https://www.ign.es/wms/pnoa-historico?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&STYLES=default&SRS=EPSG:25830&LAYERS=PNOA2024&BBOX=733403,4395713,733473,4395796&WIDTH=700&HEIGHT=830&FORMAT=image/png). Referencia visual, no límite topográfico.
- [Relieve normalizado ICV 2015, hoja 0668](https://descargas.icv.gva.es/dcd/03_mde/05_mdsn/2015_PVAL_0100/21_MallaEdif/01_25830_01_Hoja_CV50_03_TIF/030521_MDSnE_2015PVAL0100_25830_01_Hoja_CV50_0668.tif), muestreado en celdas íntegras sobre la tesela `6_-2`. No certifica altura actual de cornisa.
- Catastro, fotos de [Major](https://ovc.catastro.meh.es/OVCServWeb/OVCWcfLibres/OVCFotoFachada.svc/RecuperarFotoFachadaGet?ReferenciaCatastral=3559806YJ3935H) y [la finca de E4](https://ovc.catastro.meh.es/OVCServWeb/OVCWcfLibres/OVCFotoFachada.svc/RecuperarFotoFachadaGet?ReferenciaCatastral=3558711YJ3935H), EXIF 30/06/2014. La foto de E4 no ve el paño interior. No se incorporan fotos ni se extrapolan acabados actuales.

## Comprobación local

[Atlas antes y después](sector21-amalia-major-cubierta-comparacion.webp): dos cubiertas desde el aire y el frente de Major desde la calle. Cada recuperación aparece una sola vez en la malla urbana base; no se reincorporan las seis máscaras vecinas, ni se cambian otros cuerpos. Se comprobó el Simulador en WebGL2 (`6_-2` y red `3_-1`) sin editar sus archivos. Pasaron 105 pruebas de regresión de los sectores 20 y 21, además de las comprobaciones en ambos visores sin errores de página. Los acabados mostrados por el visor siguen siendo interpretativos.

28 de 64 candidatos del cribado han sido recuperados. Quedan 36 por revisar. Es un recuento de casos, no de cierre del sector. Sector 21 abierto; sector 20 en pausa; `main` y el Site intactos.
