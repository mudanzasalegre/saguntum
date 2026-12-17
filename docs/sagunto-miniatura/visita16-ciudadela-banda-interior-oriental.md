# Ciudadela · terreno interior antes de las dependencias del norte

Al este del [retorno norte del paso alto](visita16-ciudadela-retorno-norte-suelo-continuo.md) hay otro tramo de terreno junto al muro, hasta el tabique oeste de las dependencias. Se trata por separado: cambia el eje del borde y la cota interior es distinta. Se corrige el hundimiento del suelo dibujado entre el camino y el lienzo sin modificar la coronación, el tabique, el exterior ni el recorrido.

La interpolación se acota entre E 733127,6 y E 733137,0 (ETRS89 / UTM 30N). Se atenúa antes del tabique, bajo la proyección del lienzo y al acercarse al firme. No representa un nuevo muro, escalón, plataforma a nivel o acceso.

Se leen por separado las fechas [PNOA 2015, 2021 y 2024](https://www.ign.es/wms/pnoa-historico?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetCapabilities). Las vistas muestran una franja interior entre el paso y un borde recto, sin dar cotas. En la banda norte de prueba, las medianas de suelo del LiDAR ICV 2015 son 164,81, 164,82, 165,28 y 165,46 m en cuatro sectores longitudinales, con 5, 4, 5 y 3 pulsos distintos, respectivamente. Son referencias para la interpolación del terreno, no una toma de altura del muro o una certificación de que la franja sea accesible. El [remate del paño oeste de las dependencias](visita16-ciudadela-dependencias-pano-oeste.md) es fábrica documentada aparte.

## Comprobación

- 16 cortes, 240 controles por visor antes y después; firme y cotas de fábrica sin variaciones detectables en esos controles (tolerancia 6 mm).
- En las muestras interiores sin firme ni fábrica cercanas a retornos de suelo de baja dispersión, el error cuadrático medio baja de **1,07 a 0,80 m en Atlas** y de **0,64 a 0,46 m en el Simulador**. Es una comprobación local; algunos controles comparten una misma lectura LiDAR.
- Atlas en WebKit emulado de 375 píxeles y en plano alternativo; Simulador de escritorio. No se ha actualizado el Site público.

[Antes y después en Atlas y perfiles en ambos visores](visita16-ciudadela-banda-interior-oriental-visores.webp) · [Controles del terreno](visita16-ciudadela-banda-interior-oriental.csv).
