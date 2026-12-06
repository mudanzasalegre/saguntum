# Gilet 81–83: recuperación de una franja de acera

**Sector 20, celda C3.** En el [contraste de fachadas](sector20-gilet-tramo-73-83.md) se veía, antes y después, una franja oscura entre la fachada y la calzada. Se comprobaron cuatro secciones transversales con 36 puntos cada una, a intervalos de 25 cm: Gilet 83, el punto medio con 81, Gilet 81 y el control en Gilet 79.

## Evidencia y diagnóstico

- La [ortofoto ICV 2025, EPSG:25830](https://terramapas.icv.gva.es/0202_2025PVAL0015?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&LAYERS=2025PVAL0015_RGB&STYLES=&SRS=EPSG:25830&BBOX=732685,4395767,732738,4395811&WIDTH=530&HEIGHT=440&FORMAT=image/jpeg) sitúa la franja entre las fachadas y el margen ajardinado. Los detalles finos quedan parcialmente en sombra.
- Las fotos catastrales del [85](https://ovc.catastro.meh.es/OVCServWeb/OVCWcfLibres/OVCFotoFachada.svc/RecuperarFotoFachadaGet?ReferenciaCatastral=2859305YJ3925H) y [87](https://ovc.catastro.meh.es/OVCServWeb/OVCWcfLibres/OVCFotoFachada.svc/RecuperarFotoFachadaGet?ReferenciaCatastral=2859304YJ3925H), con fecha EXIF 30/06/2014, amplían el encuadre del 83 y separan la alineación peatonal de la glorieta y de los setos. No acreditan el color o el bordillo actuales.
- En el Simulador, en los primeros 2,50 m de la sección del 83 y los primeros 2,25 m de la intermedia hay terreno renderizado, pero **ninguna intersección con el pavimento de la red**. En las secciones de control del 81 y del 79 sí intercepta la acera parcelaria en 10 y 9 muestras, respectivamente. El diagnóstico no requiere subir ni bajar el terreno: se interrumpe la malla de acera entre dos bandas.
- Atlas tampoco devuelve pavimento en esos puntos del frente. La corrección es compartida y se limita a este hueco, no dibuja toda la acera de Gilet. El eje OSM 733198268 del entorno ya existe y no se cambia.
- El solar del tramo Gilet 47/51 queda fuera: [el mismo anuncio de promoción](https://www.idealista.com/inmueble/97032541/) aparece con [otra numeración en otro portal](https://www.habitaclia.com/comprar/terreno-y-solar/carrer-gilet-47/sagunto-ciudad/sagunto-sagunt/c5b943a7-98a2-4cad-b286-7723452a8d2c/d). No contradice la [localización del hueco comprobado en el 51](sector20-frentes-manzanas.md).

## Ajuste

Se aporta una pieza de transición de **13,99 m² en planta**, entre los cabos de las bandas al O y al E, sin intersección con las huellas de edificio de los dos visores. El pavimento sigue el relieve con el acabado de acera ya utilizado en el Simulador. No se toca la calzada, el jardín, la navegación ni la colisión, y no se añade un bordillo nuevo.

![El tramo frente a Gilet 81–83, antes y después en Atlas y Simulador](gilet-acera-81-83-comparativa.webp)

En [las 144 lecturas por visor](gilet-acera-secciones.csv) aparecen 17 nuevos contactos con la acera en ambos. En el Simulador son nueve en la sección del 83 y ocho en la intermedia; sin cambios en los controles 81/79, los demás pavimentos de la red ni la malla de terreno. Comprobado en Chromium/WebGL. Las 19 pruebas Node del sector pasan. **Sector 20 abierto**: esta corrección no cierra la acera lateral en Atlas ni resuelve la terraza y el arranque de Pedres Blaves.
