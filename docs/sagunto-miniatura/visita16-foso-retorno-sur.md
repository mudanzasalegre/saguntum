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

## Dónde separar el encuentro del último giro

![Ortofotos comparables con los dos ejes de la maqueta](./visita16-foso-retorno-sur-encuentro.webp)

El tramo A–B del retorno mide **8,86 m en planta**. El eje interior y el de la muralla exterior **se cruzan unos 3,22 m antes de A**, cerca de E733079,80 / N4395377,14. Ya dentro de A–B, la separación perpendicular entre ejes crece de **0,77 m a 2,03 m**. En la estación de 5,13 m es de unos **1,50 m**. Son distancias entre las líneas fuente de la maqueta, no anchuras de fábrica. Tampoco describen el cruce de sus superficies 3D.

Con el mismo recorte de [PNOA 2015 y 2024](https://www.ign.es/wms/pnoa-historico?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetCapabilities) se distingue mejor el brazo corto en B que el arranque en el cruce: en 2024 la sombra recorre el paño interior por el sur y se ensancha en el extremo. No se debe tomar ese borde oscuro como pie del muro exterior. Esta separación explica por qué las muestras altas de la muralla exterior y las del [último remate interior](visita16-foso-remate-pulsos.md) no se pueden unir en un único perfil de coronación.

La primera comprobación aislada de las mallas se recoge abajo. Falta aún el contraste desde el firme renderizado de cada visor. La planta no justifica rellenar el encuentro, alzar el exterior ni prolongar el extremo alto por el brazo corto. No se cambia malla, acceso ni recorrido. Ventana E733072–733099 / N4395363–4395392, EPSG:25830. Recortes IGN / PNOA / SCNE, CC BY 4.0, anotación propia.

## Qué tapa la muralla en la malla aislada

Se ejecutó el constructor compartido del Castillo con el terreno oeste del repositorio, en detalle completo y reducido. Se probaron **371 rayos verticales** por nivel de detalle: 53 estaciones cada 25 cm y siete desplazamientos laterales entre −1,5 y +1,5 m. Sólo participan los lotes de la muralla exterior y del foso; no es una prueba de navegación ni un render de Atlas o Simulador.

| Lectura | Detalle completo | Detalle reducido |
| --- | ---: | ---: |
| Rayos verticales con registro de ambas fábricas | 68 | 68 |
| Primer impacto en la muralla exterior, sobre el eje del retorno y antes de A | 16 de 16 | 16 de 16 |
| Rayos laterales hacia el retorno antes de A que encuentran primero la muralla exterior | 163 de 192 | 163 de 192 |
| Rayos laterales hacia el mismo tramo que encuentran primero el retorno | 0 de 192 | 0 de 192 |

Los rayos laterales parten de alturas de ojo de 1,55 m sobre el terreno de prueba, a 2,4, 3,8 o 5,4 m del eje, y apuntan a cuatro alturas de la fábrica. En esa ventana, el retorno queda oculto por el exterior o fuera del impacto, no aparece como un escalón aislado que haya que tapar. No se modifica la malla. Si se revisa el remate visible más adelante, el contraste debe concentrarse a partir del punto en que los dos paños ya se separan, no rellenar el cruce previo a A.
