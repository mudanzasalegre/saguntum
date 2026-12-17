# Dos de Mayo · La plataforma alta y su encuentro con el muro

El [modelo anterior ya separaba la plataforma alta de la plaza baja](visita16-espolon-plataforma.md). En el tramo central, sin embargo, el terreno bajaba antes de llegar al muro: dejaba una bajada en la malla de terreno que no se corresponde con el lado alto de los perfiles. El ajuste recupera el apoyo por detrás del muro, sin mover su cara, modificar el remate o subir la plaza baja. El desnivel exterior se mantiene.

En el [LiDAR ICV 2015, clase terreno](https://dadesobertes.gva.es/es/dataset/lidar-2015-de-05-puntos-por-metro-cuadrado-de-la-provincia-de-valencia), tesela 732-4396, el lado alto de tres bandas de control está en torno a 163,4 m. En dirección a la plaza, los primeros retornos bajos de las tres bandas caen entre 158,1 y 158,6 m. La [ortofoto PNOA de Máxima Actualidad](https://www.ign.es/wms-inspire/pnoa-ma?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetCapabilities) sitúa la línea diagonal de contención en planta, no sus cotas. Centros aproximados (ETRS89 / UTM 30N): E732982,5 / N4395429; E732985 / N4395434; E732987,5 / N4395439. Son retornos distribuidos en bandas de control, no cotas de un levantamiento de la fábrica.

El cambio se desvanece dentro del tramo central. No afecta al recorrido ni a los accesos. No se convierte la concavidad en un depósito ni se añade agua: la [hipótesis de Civera sobre dos concavidades](https://centroarqueologicosaguntino.es/wp-content/uploads/2018/09/339_010_les_cisternes_del_castell.pdf#page=8) no permite asignar ese uso a la franja corregida.

[Perfiles comparados y vistas de contexto en Atlas y Simulador](visita16-espolon-trasdos-plataforma.webp) · [Controles por sección](visita16-espolon-trasdos-plataforma.csv)

## Comprobación en los visores

Con los mismos nueve controles de terreno por detrás del muro, el error cuadrático medio frente a la interpolación de los retornos de suelo baja de **1,99 a 0,64 m en Atlas** y de **2,01 a 0,83 m en Simulador**. Queda diferencia en la primera sección, donde se ha preferido no ampliar el ajuste hacia el extremo. Los controles de plataforma libre y plaza baja mantienen su cota, al igual que el rayo que corta la fábrica. Se mantienen los lotes de arquitectura y los metadatos de accesos y paradas en detalle completo y reducido. Los 1.860 controles del eje de grava y de sus márgenes no cambian en la prueba del ajuste.

Atlas se comprobó en WebKit móvil emulado y Simulador en WebKit de escritorio; el plano alternativo carga. No es una prueba en un teléfono físico ni una actualización del Site. La diferencia se aprecia en el perfil de suelo. En varias vistas, el recubrimiento interpretativo de los almacenes tapa parte del terreno; esa geometría, los cinco huecos y sus dinteles se conservan. Por eso las imágenes de contexto no equivalen a una comparación a cielo abierto de la franja corregida.
