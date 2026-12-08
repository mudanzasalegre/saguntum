# Sector 21 · Camí Reial junto a la Glorieta y cubierta de Travessa de Sant Ramon

Se recuperan dos cuerpos omitidos en el Atlas, ya presentes en el Simulador: una parte de calle junto a la Glorieta y una cubierta baja retranqueada en la manzana de Sant Ramon. Se conservan las alturas, los contornos con sus entrantes, los vecinos, las calles y los pavimentos. No se asignan números de portal ni se rehacen acabados.

| Pieza | Huella en plano Atlas | Altura de entrada en ambos | Relieve normalizado ICV 2015: celdas íntegras, rango y mediana |
| --- | ---: | ---: | --- |
| `cat-3560723YJ3936B_part3-0`, Camí Reial | 114,313 m² | 19,0 m | 76; 12,20–20,63 m; 18,49 m |
| `cat-3258720YJ3935G_part2-0`, Travessa de Sant Ramon | 43,055 m² | 3,0 m | 24; 0,00–4,79 m; 2,99 m |

- **Camí Reial:** se recuperan unos 7,1 m de frente geométrico. La cubierta de 2025 y la de 2024 conservan la forma quebrada; las pequeñas piezas laterales no se rellenan. Se exceptúan solo cuatro contactos de borde ya registrados, 0,317730 % en conjunto, con `1069373969`, `3560703YJ3936B_part1-0` y los dos cuerpos catastrales de `3560724YJ3936S`. La pieza es distinta de esos vecinos.
- **Travessa:** la ortofoto ICV 2025 deja el paño en sombra; PNOA 2021/2024 deja distinguir el borde de la cubierta baja y su entrante. No se genera un nuevo frente alto junto al paso. El contacto único con `3258723YJ3935G_part2-0` representa 0,120270 % de la huella. Dos píxeles históricos tienen valor 0: no se deduce forma interior ni acabado de esa muestra.

Se mantienen las demás [exclusiones y casos pendientes](sector21-exclusiones-cribado.tsv). Las excepciones necesitan el ID exacto y los dos anillos de cada contacto.

## Diagnóstico separado: dos superficies de cubierta de Glorieta

Dos sondas verticales en el interior de la finca contigua confirman que el grupo especial de Glorieta dibuja los dos IDs catastrales y un registro OSM sobre ellos. No son las cubiertas del cuerpo recuperado.

| Punto WGS84 (lat, lon) | Superficies en la vista local, cotas internas del modelo |
| --- | --- |
| 39.680146, −0.277888 | `cat-3560724YJ3936S_part1-0` a 68,000 m, `1069373969` a 67,950 m |
| 39.680074, −0.277914 | `1069373969` a 67,950 m, `cat-3560724YJ3936S_part2-0` a 67,180 m |

La intersección de las dos partes catastrales juntas abarca aproximadamente el 99,5 % de la huella OSM. El dato de rayos demuestra dos superficies, no un defecto visible en todos los encuadres; las cotas no son de topografía. Se conserva el grupo de Glorieta: antes de quitar o sustituir un registro es necesario identificar a quién corresponden los frentes y qué cubre el resto de la huella. En el cuerpo recuperado, punto 39.680054, −0.277864, ninguna cubierta del grupo especial cruzaba la sonda. No confundir este caso con [otro solape de Camí Reial](sector21-amalia-major-cubierta.md) entre `3659202YJ3935H_part2-0` y `845070321`.

## Fuentes

- Ortofoto verdadera ICV 2025, RGB de 15 cm: [Camí Reial](https://terramapas.icv.gva.es/0202_2025PVAL0015?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&LAYERS=2025PVAL0015_RGB&STYLES=&SRS=EPSG:25830&BBOX=733434,4395767,733477,4395822&WIDTH=645&HEIGHT=825&FORMAT=image/jpeg) y [Travessa de Sant Ramon](https://terramapas.icv.gva.es/0202_2025PVAL0015?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&LAYERS=2025PVAL0015_RGB&STYLES=&SRS=EPSG:25830&BBOX=733165,4395596,733217,4395650&WIDTH=520&HEIGHT=540&FORMAT=image/jpeg). No se añaden como texturas.
- IGN [PNOA 2021](https://www.ign.es/wms/pnoa-historico?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&STYLES=default&SRS=EPSG:25830&LAYERS=PNOA2021&BBOX=733165,4395596,733217,4395650&WIDTH=520&HEIGHT=540&FORMAT=image/png) y [PNOA 2024](https://www.ign.es/wms/pnoa-historico?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&STYLES=default&SRS=EPSG:25830&LAYERS=PNOA2024&BBOX=733165,4395596,733217,4395650&WIDTH=520&HEIGHT=540&FORMAT=image/png), contraste de sombras y borde en Travessa, no altura actual.
- [Relieve normalizado ICV 2015, hoja 0668](https://descargas.icv.gva.es/dcd/03_mde/05_mdsn/2015_PVAL_0100/21_MallaEdif/01_25830_01_Hoja_CV50_03_TIF/030521_MDSnE_2015PVAL0100_25830_01_Hoja_CV50_0668.tif), celdas íntegras de la tesela `6_-2`.
- Fotos catastrales [Camí Reial](https://ovc.catastro.meh.es/OVCServWeb/OVCWcfLibres/OVCFotoFachada.svc/RecuperarFotoFachadaGet?ReferenciaCatastral=3560723YJ3936B) y [finca de Sant Ramon](https://ovc.catastro.meh.es/OVCServWeb/OVCWcfLibres/OVCFotoFachada.svc/RecuperarFotoFachadaGet?ReferenciaCatastral=3258720YJ3935G), EXIF 30/06/2014. La primera separa paños y balcones de los vecinos; la segunda no ve la cubierta posterior. No se reproducen rótulos ni acabados de estas fotos.

## Comprobación local

[Atlas antes y después](sector21-cami-glorieta-travessa-comparacion.webp), una vista de calle y dos aéreas. Las dos piezas aparecen una vez en la malla urbana de Atlas. En el punto interior de Camí Reial la sonda pasó de ningún impacto de cubierta a un impacto a 67,980 m; en Travessa, a 70,371 m. Son cotas internas del modelo. Las sondas de los dos vecinos de Glorieta tienen las mismas superficies antes y después. Se comprobó el Simulador en WebGL2 (`6_-2` y red `3_-1`) sin editarlo. Pasaron 111 pruebas de regresión de los sectores 20 y 21 y las comparativas locales sin errores de página. Los materiales de fachada en pantalla siguen siendo interpretativos.

30 de 64 candidatos del cribado han sido recuperados. Quedan 34 por revisar; no es una métrica de cierre del sector. Sector 21 abierto; sector 20 en pausa; `main` y Site intactos.
