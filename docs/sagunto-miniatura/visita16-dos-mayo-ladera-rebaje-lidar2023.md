# Dos de Mayo · La franja baja en los retornos terrestres de 2023

La [comprobación anterior](visita16-dos-mayo-ladera-rebaje-exterior.md) distinguió una franja baja en 2009 y 2015. La nube clasificada del CNIG confirma que la depresión sigue presente en el **vuelo de 2023**. Esto respalda ajustar el relieve visible de la maqueta, no identificar el lugar como cisterna ni extender el trazado bajo la vegetación.

Se descargó [PNOA-2023-VAL-733-4396-H30-NPC02.laz](https://centrodedescargas.cnig.es/CentroDescargas/detalleArchivo?sec=12598736) desde el mapa del CNIG. El nombre lleva el **límite norte** de la hoja: su cobertura verificada es E733000–734000 / N4395000–4396000. La vecina 733-4395 termina antes de la ladera y no se usa. La nube leída tiene 5.224.035 puntos, proyección EPSG:25830, SHA-256 `a2f6da231061c87cf75d72733bc09d25af17e660873ccdc05ad794a8e480e1cc`.

Se seleccionaron retornos **clase 2** de terreno, con el eje de 2015 y los mismos tres grupos: fondo (±0,75 m del eje), oeste y este (entre 1 y 3,2 m respecto al eje). Se conservan las coordenadas y las diferencias respecto al **plano de los flancos ajustado a 2015** en la [tabla de 57 puntos](visita16-dos-mayo-ladera-rebaje-lidar2023.csv). La diferencia es vertical respecto a ese plano, no una cota certificada del borde actual.

| Tramo en el eje | Fondo: mediana / puntos | Flanco oeste: mediana / puntos | Flanco este: mediana / puntos |
| --- | ---: | ---: | ---: |
| 0–2 m | −2,23 m / 12 | −1,76 m / 7 | +0,81 m / 2 |
| 2–4 m | −1,91 m / 7 | +0,18 m / 9 | +0,14 m / 4 |
| 4–5,8 m | −0,96 m / 5 | −0,66 m / 4 | −0,39 m / 7 |

El fondo tiene **24 retornos** entre **133,87 y 137,82 m**, con mediana de **2,10 m por debajo del plano de referencia**. El contraste con ambos flancos es más claro en el tramo intermedio. En los extremos la nube no sostiene un corte uniforme: el flanco oeste comparte parte de la depresión y el desnivel aparente disminuye hacia arriba. Hay además ecos de vegetación justo encima del fondo. Para el modelo conviene probar una corrección local y gradual, sin zanja de paredes verticales ni cambios en la senda. El MDS o el MDT de este mismo vuelo no serían otro vuelo independiente.

Este documento no cambia geometría, accesos, controles ni Site. Queda por probar la corrección en las dos mallas visibles y comprobar el encuentro con el terreno circundante. Fuente: [PNOA-LiDAR de tercera cobertura, IGN/CNIG/SCNE](https://pnoa.ign.es/web/portal/pnoa-lidar/tercera-cobertura), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.es). Sólo se incluye un extracto tabular de los puntos utilizados, no el LAZ completo.
