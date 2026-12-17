# Ciudadela–Dos de Mayo · El canto de la ladera exterior

Bajo el flanco sur, al este de los [pulsos de la repisa ya revisados](visita16-dos-mayo-escarpe-pulsos.md), el terreno tiene dos cotas muy próximas en planta. No es el foso ni un salto en el firme de la visita. En tres parejas de retornos de terreno del mismo pulso, el vuelo ICV de 2015 separa **5,39 m en 46 cm**, **5,16 m en 44 cm** y **4,45 m en 38 cm**. El resultado depende de cómo se lean el alto y el bajo, no de promediar el ráster ni de interpretar ese desnivel como un muro.

La [ortofoto verdadera del ICV de 2025](https://terramapas.icv.gva.es/0202_2025PVAL0015?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetCapabilities) y el [vuelo PNOA de 2024](https://www.ign.es/wms/pnoa-historico?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetCapabilities) ayudan a situar la traza sobre la ladera. No confirman por sí solos el material, la arista centimétrica ni la forma de una cara oculta. Las posiciones son ETRS89 / UTM 30N y las alturas son ortométricas. Los retornos no se confunden con otros que la clase «suelo» coloca encima de la plataforma alta del baluarte, ya representada como fábrica.

El cambio recupera **parte** de la diferencia entre ambos lados en un tramo corto de la ladera. Descarga el pie y recupera una parte del hombro sin imponer una repisa plana ni dibujar una pared vertical. No se toca la fábrica, la plataforma, el firme, las escaleras ni el itinerario. El Site público no cambia.

Datos: [ICV, nube PNOA‑LiDAR 2015, tesela 732‑4396](https://dadesobertes.gva.es/es/dataset/lidar-2015-de-05-puntos-por-metro-cuadrado-de-la-provincia-de-valencia). Ortofotos ICV e IGN/PNOA/SCNE, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/); recortes y perfiles propios. No se incorporan fotos externas.

## Comparación

Los pares comparan el desnivel entre los dos extremos del mismo pulso. No son alturas de muro.

| Par | LiDAR | Atlas antes → después | Simulador antes → después |
| --- | ---: | ---: | ---: |
| 1 | 5,39 m | 0,64 m → 2,12 m | 0,60 m → 2,07 m |
| 2 | 5,16 m | 0,61 m → 1,90 m | 0,31 m → 1,43 m |
| 3 | 4,45 m | 0,52 m → 1,64 m | 0,51 m → 1,45 m |
| 4 | 3,97 m | 0,29 m → 0,59 m | 0,34 m → 0,63 m |
| 5 | 3,90 m | 0,29 m → 0,35 m | 0,21 m → 0,27 m |

[Comparación con el mismo encuadre y los perfiles](visita16-ciudadela-canto-exterior.webp) · [tabla de controles](visita16-ciudadela-canto-exterior.csv).

En Atlas el error cuadrático medio en los seis extremos de los tres pares principales pasa de 2,32 m a 1,67 m. En Simulador el error cuadrático medio en los seis extremos de los tres pares principales pasa de 2,44 m a 1,87 m. Se contrastaron 298 posiciones por visor, incluidos siete cortes longitudinales de control, los dos extremos de cada pulso y puntos exteriores cotejados con el estado anterior. Se revisó el Atlas en WebKit emulado de 375 px, el Simulador en vista de escritorio y el plano alternativo. No es una prueba en iPhone físico.

En un corte lateral del Simulador se registra una oscilación de 5,4 cm entre dos muestras separadas 25 cm; no se interpreta como una depresión del terreno real. La geometría sigue siendo una aproximación y no reproduce por completo la diferencia LiDAR.
