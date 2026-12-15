# Castillo · relieve del paso occidental de la Ciudadela

![Planta y cuatro secciones comparadas del oeste del Castillo](visita16-oeste-relieve-perfiles.webp)

El Atlas suavizaba un cambio de nivel en el oeste de la Ciudadela. El paso cae justo donde la malla pasa a celdas de hasta 14 m al oeste del centro histórico. Las cotas del relieve detallado ya estaban en el modelo, pero las caras grandes las interpolaban como una loma. El Simulador se acercaba más al perfil del terreno. Esta intervención no reconstruye muros ni cambia la traza de los pasos.

| Perfil | Puntos | Atlas anterior: diferencia RMS con ICV | Atlas refinado | Simulador: relieve de visita |
|---|---:|---:|---:|---:|
| Paso oeste de Ciudadela (18,7 m) | 17 | 1,66 m | 0,34 m | 0,43 m |
| Corte transversal de Ciudadela (68 m) | 47 | 1,75 m | 0,58 m | 0,67 m |
| Rampa desde el sureste | 173 | 0,16 m | Sin cambio | 0,17 m |

En el paso, la diferencia máxima respecto al MDT baja de 2,65 a 0,88 m. Son diferencias entre superficies muestreadas, no un certificado topográfico: el relieve fino incorporado con anterioridad ya usa datos del mismo vuelo suavizados para el render. El corte transversal y el perfil longitudinal son líneas de diagnóstico, no propuestas de recorrido. Los perfiles no miden cotas de coronación.

## Qué cambia en el Atlas

Se subdividen las celdas gruesas en una zona corta junto al paso. En las aristas exteriores el detalle nuevo conserva la pendiente de la malla que lo rodea. La cámara y el modelo usan la consulta de altura de las mismas caras que se dibujan. No se toca el dato de origen, el centro histórico, la rampa, la geometría del Simulador ni el Site. Las piezas que toman cota del suelo en este parche se ajustan a la superficie, sin añadir ni prolongar lienzos.

Se compararon las mallas de prueba con 182 rayos verticales en cada configuración, con coincidencia entre altura dibujada y consultada dentro de 0,02 mm. La configuración de escritorio añadió 630 triángulos; la configuración móvil de la visita, 756. Fuera de las celdas refinadas se conservó el muestreo anterior. La visita de Ciudadela se abrió también en Atlas y Simulador con WebKit emulando iPhone 13 mini y se comprobó la alternativa en plano. No es una prueba en el teléfono físico.

## Lo que queda por separar

En el Espolón, las dos mallas se sitúan hasta unos 9 m por debajo de algunos píxeles de la rejilla ICV junto a la línea del muro. Antes de trasladar esas cotas hay que comprobar por separado el suelo del recinto, el pie de la muralla, la roca y la coronación. Una diferencia de altura en ese borde no dice si hay que subir el suelo, el muro o ninguno de los dos. Por eso se conserva sin cambios.

- [MDT ICV de 2015, hoja 0668, rejilla nativa de 1 m](https://descargas.icv.gva.es/dcd/03_mde/02_mdt/2015_PVAL_0100/01_Malla/01_25830_01_Hoja_CV50_03_TIF/030201_MDT_2015PVAL0100_25830_01_Hoja_CV50_0668.tif). Institut Cartogràfic Valencià, vuelo 2015, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). ETRS89 / UTM 30N. Recorte E732900–733435 / N4395180–4395620; celdas centradas en semímetros y lectura bilineal. La lámina es un derivado de ese relieve con anotaciones propias.
- [Plan Director municipal del Castillo, planta general de la hoja 30/63](https://www.sagunto.es/media/b1qd4rn2/plan-director-del-castillo_-web.pdf#page=184), para el trazado general. [Estudio arqueológico de Perales, ARSE 54, p. 32 del PDF](https://centroarqueologicosaguntino.es/wp-content/uploads/2021/03/6.-art.perales.pdf#page=32), para la denominación Dos de Mayo o Espolón.
