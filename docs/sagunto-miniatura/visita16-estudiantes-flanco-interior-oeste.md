# Estudiantes · El flanco interior al pie de Ciudadela

Al este de la plataforma alta de Ciudadela, en la parte occidental de Estudiantes, se distingue una franja elevada que no estaba dibujada en la maqueta. Las dos ortofotos permiten seguir una traza de unos **15,4 m**. La nueva malla recoge sólo **9,7 m del tramo medio**: los extremos se pierden en el encuentro con el escarpe o en la vegetación. Es una envolvente de la fábrica visible, no la excavación de lo que pueda haber detrás. El pequeño volumen al sur se mantiene separado.

![Registro en planta, perfil y vistas antes y después](visita16-estudiantes-flanco-interior-oeste-visores.webp)

## Qué está comprobado

- Las ortofotos [ICV 2024, 25 cm](https://dadesobertes.gva.es/dataset/ortofoto-de-2024-de-la-comunitat-valenciana-en-rgbi-y-de-25-cm-de-resolucion) y [verdadera 2025, 15 cm](https://datos.gob.es/es/catalogo/a10002983-ortofoto-de-2025-de-la-provincia-de-valencia-en-rgbi-y-de-15-cm-de-resolucion) mantienen la misma alineación aproximada al oeste de Estudiantes. Los cambios de sombra no se usan como cota. El eje recto de cotejo discurre entre **E 733207,10 / N 4395340,15 y E 733221,90 / N 4395335,92**; sólo se modelan las progresivas 4,0–13,7 m. No es el [bancal inferior del frente norte](visita16-estudiantes-bancal-inferior.md).
- Se cotejaron los [retornos 2009](https://descargas.icv.gva.es/dcd/03_mde/01_lidar/2009_CVAL_0005/01_Nube/01_25830_04_RA_00_SAC_13_LAZ/030101_2009CVAL0005_25830_RA_SAC_732-4396.laz) y [2015](https://descargas.icv.gva.es/dcd/03_mde/01_lidar/2015_PVAL_0005/01_Nube/01_25830_05_CP_03_IRG_13_LAZ/030101_2015PVAL0005_25830_CP_IRG_732-4396.laz), hoja 732-4396. En ±0,82 m del eje se obtienen 14 parejas compatibles (11 retornos antiguos distintos), con ≤0,84 m de separación en planta y hasta 0,62 m de diferencia vertical. En 2009 predomina la clase de construcción; en 2015 se mezclan clases de terreno, vegetación y construcción. La coincidencia señala un resalte, no certifica el espesor de la fábrica, la altura precisa de su remate ni el punto exacto en que termina la roca.
- [Ricardo, *Castillo de Sagunto*](https://castillosricsol.es/castillo-de-sagunto/), apartado Estudiantes, describe aterrazamientos de piedra junto al escarpe de Ciudadela. [Barile, Bertasini y Donofrio, Politecnico di Milano, 2019, p. 35 impresa](https://www.politesi.polimi.it/retrieve/a81cb05d-2fb8-616b-e053-1605fe0a889a/2019_04_Barile_Bertasini_Donofrio_Book.pdf#page=36) sitúa restos de muros a seco en el oeste de la plaza. Ninguna referencia publicada identifica sin ambigüedad esta banda concreta: no se le asigna capítulo constructivo, función, cronología ni aparejo arqueológico detallado.

## Comprobaciones de la maqueta

En [diez posiciones centrales](visita16-estudiantes-flanco-interior-oeste-pares.csv), el error cuadrático medio respecto a la menor altura de cada pareja baja de **2,20 a 0,57 m**; se contrasta el eje y la envolvente, no la altura medida de una cara individual. En la progresiva 6,34 m las dos lecturas son 154,75 m y 154,90 m, mientras la sección analítica anterior se quedaba en 151,93 m en el eje. La envolvente propuesta queda en 154,08 m. El máximo añadido en las comprobaciones nativas es de 2,17 m.

Se añaden 188 triángulos. La regresión contra el módulo original conserva exactamente 439 mallas no viarias y las ocho de caminos, con los mismos registros de recorrido y paradas. El punto de malla más próximo a un eje cartográfico queda a 9,64 m. No se toca el terreno, no se abre un paso y no se cambia el Site.

La parada Estudiantes (23 de 25) se comprobó en Atlas progresivo y Simulador con WebKit emulado y WebGL 2, con dos encuadres idénticos por versión y sin errores de aplicación ni peticiones fallidas. La vista baja queda parcialmente tapada por el pequeño edificio existente, que se conserva. No se ha probado Safari físico en este candidato.

Coordenadas ETRS89 / UTM 30N y cotas ortométricas. Ortofotos ICV / Generalitat Valenciana; LiDAR ICV / PNOA / SCNE, CC BY 4.0. Recortes sólo para el plano de evidencia; no se usan fotos como texturas.

Repetición: `node research/validate-estudiantes-west-flank.mjs /ruta/a/la/copia-original`.
