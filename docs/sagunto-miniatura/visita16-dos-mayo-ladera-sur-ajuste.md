# Dos de Mayo · La roca bajo la muralla sur

![Dos perfiles de terreno antes y después, en Atlas y Simulador](visita16-dos-mayo-ladera-sur-ajuste.webp)

En la [revisión anterior](visita16-dos-mayo-ladera-diagnostico.md) se encontraron dos diferencias de signo opuesto bajo el lienzo meridional. Se retoma sólo el tramo occidental donde faltaba apoyo rocoso: el ajuste anterior, más amplio, se descartó por dejar un borde visible en el Atlas.

El [MDT ICV de 2015, malla de 1 m, hoja 0668](https://descargas.icv.gva.es/dcd/03_mde/02_mdt/2015_PVAL_0100/01_Malla/01_25830_01_Hoja_CV50_03_TIF/030201_MDT_2015PVAL0100_25830_01_Hoja_CV50_0668.tif) da **156,32 m** interpolados en E 733049,56 / N 4395382,59. La revisión de [CNIG 2023, MDT de 0,5 m](https://centrodedescargas.cnig.es/CentroDescargas/detalleArchivo?sec=13151986) daba **156,94 m** en ese punto, frente a una maqueta anterior alrededor de 155,3 m. Los vuelos no coinciden al centímetro, pero ambos apoyan recuperar parte de esa cota. Se contrastó también con el [MDS ICV del mismo vuelo](https://descargas.icv.gva.es/dcd/03_mde/04_mds/2015_PVAL_0100/01_Malla/01_25830_01_Hoja_CV50_03_TIF/030401_MDS_2015PVAL0100_25830_01_Hoja_CV50_0668.tif) para reducir el efecto de vegetación y elementos elevados, y con la [ortofoto PNOA de 2024](https://www.ign.es/wms/pnoa-historico?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetCapabilities) para acotar la ladera abierta. No se repone un corte del terreno basándose en una sola celda.

La transición sube gradualmente en la franja abierta y se desvanece antes de llegar al pie de la muralla. Más al este (E 733069,08 / N 4395376,87) los dos MDT discrepan sobre un cambio de pendiente muy abrupto, por lo que se deja la malla como estaba. Se conservan muros, rasantes del itinerario, accesos, escaleras y pavimento. El ajuste es terreno visible, no un levantamiento del contacto oculto con los muros.

### Comprobación en las dos mallas visibles

| Visor | Muestras que cambian más de 2,8 cm | Mayor subida de esas muestras | RMS frente al MDT de 2015 en esas muestras |
| --- | ---: | ---: | ---: |
| Atlas | 26 | 0,87 m | 1,74 → 1,45 m |
| Sim | 21 | 0,74 m | 2,39 → 2,17 m |

Se compararon 2.304 muestras de la malla del Atlas y 1856 rayos sobre la malla local del Simulador. Se mantienen 2018 controles exteriores en Atlas y 1648 en Simulador dentro de la tolerancia de 1 cm. No se detectaron nuevos solapes en los rayos del Simulador; una comprobación separada en una malla de prueba del Atlas verificó que el empalme conserva el área en planta. También se abrió el plano alternativo en WebKit emulado; no se hizo una prueba en un teléfono físico ni se actualizó el Site público.

Fuentes cartográficas: ICV / PNOA / IGN / CNIG / [SCNE](https://www.scne.es/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.es). Las cotas son ortométricas; coordenadas ETRS89 / UTM 30N.
