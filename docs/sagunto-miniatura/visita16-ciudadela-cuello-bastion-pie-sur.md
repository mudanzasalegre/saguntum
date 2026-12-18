# Ciudadela–Dos de Mayo · El pie del bastión junto al lado sur del paso

Este corte es **distinto del firme alto y de la ladera norte** ya medidos. Cruza el pie del bastión desde el rellano de llegada, en **E733118, N4395395–4395389**, ETRS89 / UTM 30N. La [foto municipal de marzo de 2017 hacia poniente](https://aytosagunto.es/media/521lla3r/46_e.jpg) y la [opuesta de enero de 2018](https://s0.wklcdn.com/image_1/43512/21984222/13874196.jpg) distinguen el paso y su apoyo lateral. La [vista de Mike1979 desde Dos de Mayo de 2014](https://commons.wikimedia.org/wiki/File:Castell_de_Sagunt_Placa_del_dos_de_maig_01.jpg) separa también la fábrica del bastión y el relieve irregular, pero no se puede registrar un sillar de esas fotos en este metro de sección. No se reparten las cotas del rellano a toda la ladera.

![Ortofotos de 2024 y 2025 y sección topográfica con las cotas de los dos visores](visita16-ciudadela-cuello-bastion-pie-sur-corte.webp)

## Qué soportan los ecos

Se recortaron los LAZ de [ICV 2009](https://descargas.icv.gva.es/dcd/03_mde/01_lidar/2009_CVAL_0005/01_Nube/01_25830_04_RA_00_SAC_13_LAZ/030101_2009CVAL0005_25830_RA_SAC_732-4396.laz) e [ICV/PNOA/SCNE 2015](https://descargas.icv.gva.es/dcd/03_mde/01_lidar/2015_PVAL_0005/01_Nube/01_25830_05_CP_03_IRG_13_LAZ/030101_2015PVAL0005_25830_CP_IRG_732-4396.laz), E733117–733119 / N4395388–4395395. Para no contar varias veces el mismo retorno, se tomaron parejas de pulsos distintos, a ≤0,64 m en planta y ≤0,22 m en altura. Se ofrecen también los **26 ecos originales del recorte**, con clases y pulso, para que se pueda revisar ese filtro. Las celdas no son estratos.

| Lectura | 2009 | 2015 | Control emparejado |
| --- | --- | --- | --- |
| Rellano, N ≥4395391,80 | Clase suelo: 164,69–164,79 m (4 ecos) | Clase suelo: 164,70–165,00 m (6 ecos) | Dos pares a 0,46 y 0,55 m, diferencias 0,01 y 0,00 m. |
| Encuentro, N4395390,25–4395391,80 | 167,18–169,95 m (2 ecos, clases 4/6) | 164,94–171,32 m (6 ecos, 3 pulsos) | Una pareja aproximada 169,95/169,88 m, 0,31 m entre plantas, clases 6/2. No es una cota certificada de la cara. |
| Superficie alta, N ≤4395390,25 | 171,35–172,00 m (5 ecos, clases 5/6) | 171,37–171,65 m (3, clase suelo) | Un par 171,41/171,37 m, 0,33 m entre plantas, clases 6/2. No identifica roca o fábrica. |

## Qué hace la representación ahora

- En tres puntos de suelo próximos al pie (E733117,35–733118,66, N4395391,87–4395392,25), el relieve visible da **0,82–1,32 m más en Atlas** y **1,44–1,70 m más en Simulador**. No hay un impacto vertical en fábrica en esos tres puntos. Más al norte, en dos controles de rellano emparejados, la diferencia media del relieve sólo ronda **0,09 y 0,20 m** respecto a los retornos.
- Para la pareja de la banda alta, el primer impacto vertical en la fábrica está **0,24 m por encima en Atlas y 0,34 m en Simulador**. En la pareja intermedia el primer impacto desde arriba toca ya la corona, no el paramento inclinado; no debe interpretarse la diferencia ahí como un error de coronación.
- La [sección de malla](visita16-ciudadela-cuello-bastion-pie-sur-seccion.csv) se extrajo en CPU, en los constructores nativos de relieve y fábrica de los dos visores. El rayo horizontal a E733118 contra el frente existente no alcanza fábrica a 165,5 m y sí a 166,0 m, en N≈4395391,86. Es una propiedad del modelo, no una cota del monumento. Bajar la ladera hasta 164,8 m al pie sin identificar la fábrica inferior podría descubrir una unión artificial. La sombra cambia de lado entre la [ortofoto ICV 2024](https://terramapas.icv.gva.es/0202_2024CVAL0025?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetCapabilities) y la [verdadera 2025](https://terramapas.icv.gva.es/0202_2025PVAL0015?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetCapabilities) y oculta justamente esa unión; ambas usan el recorte E733073–733161 / N4395366–4395432.

**Decisión: no cambiar la maqueta.** El desnivel de aproximación es comprobable y el pie merece revisión, pero falta una toma baja registrada que reúna la cara del bastión, la roca y ese borde de firme. No se modifica la cota del paso, el recorrido, la fábrica, el acceso sur cubierto ni el Site. [Ecos del corte](visita16-ciudadela-cuello-bastion-pie-sur-ecos.csv) · [Cuello y ladera exterior medidos por separado](visita16-ciudadela-cuello-2009-2015.md). Fotos sólo por enlace. Ortofotos/nubes ICV y PNOA/SCNE, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/); no se incluyen como texturas.
