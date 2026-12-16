# Ciudadela–Dos de Mayo · Remate del retorno sur del foso

El paño transversal con dos huecos no es la pieza que gira hacia el bastión. En las ortofotos [PNOA 2015 y 2018](https://www.ign.es/wms/pnoa-historico?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetCapabilities) y [PNOA 2024](https://www.ign.es/wms-inspire/pnoa-ma?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetCapabilities) se distingue el retorno al sur del paso y su extremo. El ajuste se concentra en la parte visible del tramo que va de E733082,96/N4395376,52 a E733091,44/N4395373,96, en ETRS89/UTM 30N. No toca la [pantalla transversal](visita16-foso-pantalla-transversal.md), el paso ni sus huecos.

![Comparación de las alturas del retorno sur](visita16-foso-retorno-sur.svg)

Este frente contiene dos mallas en el modelo. En su mitad oeste, el primer impacto vertical cae sobre la muralla exterior ya alta. Al acercarse al extremo este, pasa a caer sobre el retorno específico del foso, que bajaba demasiado con el terreno aunque el MDS del ICV (2015) mantiene la fábrica en torno a 167 m. En vez de alzar las dos mallas o todo el paño se ajusta **sólo la parte del retorno que queda expuesta**, con transiciones a los encuentros existentes. No se da por resuelta la unión donde se superponen las dos mallas.

## Contraste y comprobación

- 20 estaciones equidistantes sobre el eje del tramo. Referencia: máximo local del MDS en cuatro puntos transversales a ±0,25 y ±0,75 m del eje. Es una lectura de un raster de 1 m, no una cota levantada de la coronación; en el encuentro puede mezclar piedra, suelo y hojas. El [MDS del ICV, hoja 0668](https://descargas.icv.gva.es/dcd/03_mde/04_mds/2015_PVAL_0100/01_Malla/01_25830_01_Hoja_CV50_03_TIF/030401_MDS_2015PVAL0100_25830_01_Hoja_CV50_0668.tif) aporta altura y las ortofotos aportan posición, no medida vertical.
- En las ocho estaciones de transición y exposición (5,13–8,39 m), la desviación RMS respecto a esa referencia pasa de **2,21 a 0,75 m** en el Atlas. En el Simulador, el modelo ajustado da **0,74 m** en las mismas ocho estaciones; no se midió allí el estado anterior en esta ronda. El mayor ajuste de la cara visible en las muestras del Atlas es de aproximadamente 2,4 m. El arranque occidental, dominado por la muralla exterior, no cambia de primer impacto.
- En Atlas, 60 lecturas del suelo coinciden antes y después. Los constructores conservan huella, espesor, bases, número de caras y pertenencia de malla; sólo se desplazan puntos altos de este retorno. No se modifica la navegación, el plano, la separación entre las plazas ni el estado de ningún acceso.
- Verificación de la parada Dos de Mayo en Atlas 3D de escritorio, Simulador 3D en emulación móvil y alternativa en plano. No se probó en teléfono físico.

Queda por afinar, con una vista cercana fiable, la transición entre ambas fábricas y el último extremo. No se modelan fábricas nuevas, arcos ni escalones observados sólo en planos históricos.
