# Sector 20 · Emili Llopis: separar el cuerpo bajo del volumen de esquina

## Qué cambia

En `3059402YJ3936A`, el modelo daba 7 m a ambos cuerpos próximos a Emili Llopis. Se representa **solo la parte 1** como un cuerpo bajo de **3,9 m**. La parte 2 de la esquina, el nº 5 y las demás parcelas conservan sus volúmenes. El ajuste compartido llega a Atlas y a la geometría cercana, normal y aérea del Simulador; no cambia plantas, trazados ni pasabilidad. La cubierta baja sigue siendo una aproximación simplificada, no un levantamiento de pendientes o materiales.

[Contraste de las cubiertas en 2015, 2021 y 2025](sector20-emili-llopis-ortofotos.jpg)

## Qué respalda el ajuste

| Cuerpo | Altura de entrada | ICV 2015: celdas limpias | Altura relativa ICV: mínimo / mediana / máximo |
| --- | ---: | ---: | ---: |
| `3059402YJ3936A_part1-0`, cuerpo bajo | 7,0 m | 17 | 3,42 / 3,69 / 4,11 m |
| `3059402YJ3936A_part2-0`, esquina | 7,0 m | 30 | 7,11 / 7,58 / 8,00 m |
| `3059401YJ3936A_part1-0`, nº 5 | 5,0 m | 30 | 3,29 / 4,72 / 6,31 m |

Cruce de plantas catastrales servidas con el [MDSnE de edificios de 1 m del ICV, hoja 0668](https://descargas.icv.gva.es/dcd/03_mde/05_mdsn/2015_PVAL_0100/21_MallaEdif/01_25830_01_Hoja_CV50_03_TIF/030521_MDSnE_2015PVAL0100_25830_01_Hoja_CV50_0668.tif), margen interior de 1 m, mediante `research/geospatial/audit_roof_heights.py`. Las medianas de cota absoluta al sumar el MDT ICV pareado son 52,81 y 56,58 m para las partes 1 y 2. El MDS IGN de 5 m produce 52 y 56 m en dos celdas mixtas de la parte 1, con solo 12,9 y 15,9 m² de los 25 m² de cada píxel dentro de la planta. No se toma el píxel de 56 m como la altura del cuerpo bajo. La parte 2 tiene un píxel casi contenido (24,8 m²) a 56 m. No equivale a una medición actual de cumbrera.

En [PNOA histórico](https://www.ign.es/wms/pnoa-historico?SERVICE=WMS&REQUEST=GetCapabilities) de 2015 y 2021 y en la [ortoimagen verdadera ICV 2025](https://terramapas.icv.gva.es/0202_2025PVAL0015?SERVICE=WMS&REQUEST=GetCapabilities) se distingue el límite entre ambos cuerpos. La imagen de 2025 permite conservar la separación, pero no convertir las sombras en patios ni leer alturas. Recorte E732890–733000/N4395800–4395910, EPSG:25830.

## Fachadas: qué no se ha trasladado al modelo

- El [Callejero del ICV](https://terramapas.icv.gva.es/0901_Viarias?SERVICE=WFS&REQUEST=GetCapabilities) sitúa **Emili Llopis 5** en E732970,65/N4395863,43, junto al borde norte de 5,57 m de `3059401YJ3936A_part1-0`. La foto libre de [Emili Llopis, Joanbanjo, abril de 2018](https://commons.wikimedia.org/wiki/File:Casa_al_carrer_de_n%27Emili_Llopis,_Sagunt.jpg) es del **nº 2, sector 21**. No sirve para reconstruir el nº 5.
- El otro archivo de Joanbanjo (2911×4608, SHA-1 `49bcb019885eb28bb42ecd3397343728ba35a427`) es [Casa al carrer de Santa Anna](https://commons.wikimedia.org/wiki/File:Casa_al_carrer_de_santa_Anna,_Sagunt.jpg), CC BY-SA 4.0, del 9 de abril de 2018. El número visible no basta para atribuirlo a Emili Llopis. Se conserva como referencia aparte, pendiente de asignar a un frente.
- No se importaron imágenes de Google ni se modelaron fachadas a partir de Street View. La corrección de altura usa solo Catastro, ICV y PNOA/IGN. Para detallar el nº 5 aún hace falta una toma de calle con derechos de reutilización y localización verificable.

## Repetir el contraste de altura

```sh
gdal_translate -projwin 732890 4395910 733000 4395800 hoja-0668.tif emili-1m.tif
python research/geospatial/audit_roof_heights.py emili-1m.tif dist/assets/territory/b/5_-2.json --margin 1 --prefix cat-305940
node --test research/geospatial/test_sector20_low_roof.mjs
```

## Comprobación en los dos visores

[Antes y después en Atlas y Simulador](sector20-emili-llopis-comparacion.jpg). Dos ángulos por visor (desde Emili Llopis y desde arriba) antes/después, en Chromium local, sin errores de página. El cuerpo bajo vuelve a distinguirse de la esquina; el Simulador muestra una sola copia activa de la pieza en ambos encuadres. El escalado dinámico del Simulador impide comparar esos fotogramas píxel a píxel. Tres pruebas del ajuste y nueve pruebas geoespaciales superadas. No se verificó toda la manzana ni se da por cerrado el sector 20.
