# Sector 21 · Cubierta interior junto a Abylix (E4)

En la parcela `3558517YJ3935H`, la ortofoto de 2025 y el relieve histórico respaldan recuperar **solo** el cuerpo interior `part3-0` en Atlas. No se asigna a un portal ni se añade ninguna fachada. El Simulador ya representa el cuerpo.

| Pieza | Huella Atlas | Contraste | Decisión |
| --- | ---: | --- | --- |
| `part3-0` | 15,524 m² | La huella cae sobre una superficie cubierta visible. MDSnE 2015: 4 píxeles íntegros, 0,88–7,91 m, mediana 7,59 m. Una muestra baja: no es una altura homogénea ni una medición actual. | Recuperar solo el anillo con su cartografía existente. |
| `part1-0` | 7,556 m² | Franja parcialmente en sombra al oeste de la anterior, sin píxel de 1 m íntegro. Los 3 m del Simulador proceden del número de plantas. | No recuperar con esta evidencia; confirmar borde y cota. |
| `part2-0` | Cuerpo hacia la calle | Ya visible; 52 píxeles íntegros del MDSnE, mediana 7,28 m. | No modificar. |

`part3-0` toca la máscara vecina `cat-3558516YJ3935H_part3-0` en ~0,0045 m² (0,028693 % de su huella). La excepción exige el identificador y los dos anillos registrados; no relaja el umbral general. No se cambia ninguna cota: Atlas usa su estimación existente por plantas y el Simulador conserva su entrada de 7 m. No se trasladan el número, el acceso ni la cubierta de la finca contigua: la ficha municipal 35585-16 es para En Jou 11, no para 35585-17.

## Referencias

- [Ortofoto ICV 2025 RGB, 15 cm](https://terramapas.icv.gva.es/0202_2025PVAL0015?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&LAYERS=2025PVAL0015_RGB&STYLES=&SRS=EPSG:25830&BBOX=733450,4395660,733477,4395690&WIDTH=540&HEIGHT=600&FORMAT=image/jpeg), recorte en EPSG:25830. La imagen se usó como referencia, no como textura.
- [MDSnE ICV 2015, hoja 0668](https://descargas.icv.gva.es/dcd/03_mde/05_mdsn/2015_PVAL_0100/21_MallaEdif/01_25830_01_Hoja_CV50_03_TIF/030521_MDSnE_2015PVAL0100_25830_01_Hoja_CV50_0668.tif), altura normalizada sobre terreno, resolución 1 m. [Método de muestreo](../../research/geospatial/audit_roof_heights.py) con ventana E733449–733478, N4395659–4395691 y anillos de la tesela `6_-2`.
- [PEPCHAS Tomo I, PDF p. 177](https://aytosagunto.es/media/y1zhyqmy/04-95pl_tomoi_opt.pdf#page=177), finca vecina con entrada a Abilix sin número en la ficha histórica.

Sector 21 en curso; sector 20 en pausa. Sin cambios en `main`, el Site ni el Simulador.

## Comprobación local

[Atlas antes y después y referencia en el Simulador](sector21-abylix-comparacion.webp). Se compararon dos encuadres aéreos fijos en Atlas, con el cambio limitado a la cubierta y su pared. En el Simulador WebGL2 se verificaron la tesela de edificios `6_-2` y la red `3_-1`. No hubo errores de página. Pasaron 62 pruebas de regresión de los sectores 20 y 21.

Diez de los 64 candidatos del cribado han sido recuperados y comprobados; quedan 54. El cribado no mide el porcentaje completado del sector.
