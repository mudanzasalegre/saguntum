# Sector 21 · Cronista Bru i Vidal, Teruel y continuidad 21/22

Atlas omitía dos cuerpos por contactos mínimos con las exclusiones vecinas. Se recuperan unos 8,14 m de frente geométrico en Cronista Bru i Vidal y 7,71 m en Teruel. No se asignan números de portal ni se rehacen acabados, alturas, calles o pavimentos. El Simulador ya incorporaba los dos cuerpos.

| Pieza | Huella en plano Atlas | Altura de entrada en ambos modelos | MDSnE ICV 2015: celdas íntegras, rango y mediana |
| --- | ---: | ---: | --- |
| `cat-3661313YJ3936B_part3-0`, Cronista Bru i Vidal | 78,170 m² | 11,0 m | 42; 9,81–11,24 m; 10,65 m |
| `cat-3460807YJ3936A_part3-0`, Teruel | 68,205 m² | 9,4 m | 47; 9,09–11,33 m; 9,80 m |

- **Cronista Bru i Vidal:** la huella medida en EPSG:25830 abarca E733487,54–733502,92. Unos 5,99 m² quedan al este de E733500. El Simulador ya entrega el anillo completo en `6_-2`, sin duplicarlo en `7_-2`. Se recupera en Atlas el mismo cuerpo como una pieza, sin cortarlo, estirarlo ni trasladarlo por tesela. Su contacto es solo de 0,003404 % con `cat-3661312YJ3936B_part8-0`. La nave contigua es otra finca (`3661314YJ3936B`); no se le toma prestada la cubierta ni el alzado. La parte 4 de la propia finca, situada al este, conserva su diferencia Atlas/Simulador y se revisará por separado.
- **Teruel:** el cuerpo documentado es el de calle, no la parte 2 retranqueada. Los tres contactos registrados suman 0,415220 % y pertenecen a la finca vecina `3460808YJ3936A`. Permanecen sus tres exclusiones. La ortofoto muestra continuidad de la cubierta sobre el frente; parte queda en sombra. El relieve normalizado es histórico y no certifica cotas actuales.

Cada excepción exige el identificador de la pieza y los dos anillos de cada [contacto registrado](sector21-exclusiones-cribado.tsv). No se relajan otros solapes ni se mezclan las parcelas.

## Fuentes

- Ortofoto verdadera ICV 2025, RGB de 15 cm, no usada como textura: [Cronista Bru i Vidal y límite de sector](https://terramapas.icv.gva.es/0202_2025PVAL0015?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&LAYERS=2025PVAL0015_RGB&STYLES=&SRS=EPSG:25830&BBOX=733468,4395940,733526,4395998&WIDTH=580&HEIGHT=580&FORMAT=image/jpeg), [Teruel](https://terramapas.icv.gva.es/0202_2025PVAL0015?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&LAYERS=2025PVAL0015_RGB&STYLES=&SRS=EPSG:25830&BBOX=733320,4395792,733362,4395834&WIDTH=420&HEIGHT=420&FORMAT=image/jpeg).
- [MDSnE ICV 2015, hoja 0668](https://descargas.icv.gva.es/dcd/03_mde/05_mdsn/2015_PVAL_0100/21_MallaEdif/01_25830_01_Hoja_CV50_03_TIF/030521_MDSnE_2015PVAL0100_25830_01_Hoja_CV50_0668.tif), ventana del sector. [Lectura de celdas interiores](../../research/geospatial/audit_roof_heights.py) sobre tesela `6_-2`.
- [Foto histórica de Cronista Bru i Vidal](https://ovc.catastro.meh.es/OVCServWeb/OVCWcfLibres/OVCFotoFachada.svc/RecuperarFotoFachadaGet?ReferenciaCatastral=3661313YJ3936B) y [de Teruel](https://ovc.catastro.meh.es/OVCServWeb/OVCWcfLibres/OVCFotoFachada.svc/RecuperarFotoFachadaGet?ReferenciaCatastral=3460807YJ3936A), Catastro, EXIF 30/06/2014. La primera separa el edificio de ladrillo con dos alturas sobre el comercio de la nave contigua; la segunda permite distinguir dos balcones centrales sobre planta baja. No se han reproducido carteles ni usado las fotos como texturas. Los huecos en pantalla siguen siendo interpretativos, no el estado actual contrastado.

## Comprobación local

[Atlas antes y después](sector21-bru-vidal-teruel-comparacion.webp): dos vistas peatonales y dos aéreas, una a cada lado de E733500. Cada nuevo volumen aparece una vez en la malla urbana base y no se reincorporan en ella las cuatro piezas excluidas. Se comprobó el Simulador en WebGL2 (`6_-2`, `7_-2`, red `3_-1`) a ambos lados del corte; Teruel se comprobó a pie. No se cambiaron sus datos. Pasaron 98 pruebas de regresión de los sectores 20 y 21, además de las comprobaciones en ambos visores sin errores de página.

Con esta tanda, 25 de 64 candidatos del cribado han sido recuperados. Quedan 39 por revisar. Es un recuento de casos, no de cierre del sector. Sector 21 abierto; sector 20 en pausa; `main` y el Site intactos.
