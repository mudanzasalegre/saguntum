# Espolón · Qué terreno queda bajo el retorno angular

El [ajuste anterior de la ladera del Espolón](visita16-espolon-retorno-talud.md) mejoró el descenso junto al último giro, pero dejó parte del desnivel suavizado. Se revisó el mismo lugar con los retornos originales de 2015, además del MDT. No se extendió hasta aquí el [perfil del escarpe sureste](visita16-dos-mayo-escarpe-pulsos.md): es otro frente de la plaza de Dos de Mayo.

![Planta y proyección transversal del terreno bajo el retorno del Espolón](visita16-espolon-retorno-retornos-2015.webp)

## Una banda baja y un cambio rápido, no un solo talud uniforme

| Franja en el recorte | Retornos clase 2 | Intervalo | Mediana |
| --- | ---: | ---: | ---: |
| Hacia la senda exterior | 12 | 149,69–151,76 m | 150,98 m |
| Banda baja próxima al control C | 9 | 152,04–152,56 m | 152,37 m |
| Borde alto al este de C | 7 | 158,85–162,57 m | 160,71 m |

El control C de la ficha anterior está en **E 732975,35 / N 4395418,25**; su celda nativa del MDT da **152,50 m**. Los nueve puntos de la banda baja confirman que no es el mínimo accidental de una celda. A unos dos metros de C, un pulso en el borde alto separa **160,51 y 159,21 m** con sólo **7,2 cm en planta** entre sus extremos (ambos clase 2). Eso indica que no se debe interpolar ese borde como una rampa uniforme. Tampoco identifica el material o mide una cara vertical: una misma categoría de la nube no separa siempre roca y fábrica.

## Dónde sigue alta la maqueta

En C, el terreno visible queda a **156,85 m en los dos visores**, unos **4,35 m por encima** de la referencia. En los nueve puntos originales de la banda baja, el error cuadrático medio es de **3,89 m en Atlas** y **3,91 m en Simulador**. Más afuera, hacia la senda, baja a 1,81 / 1,91 m; en el borde alto, 1,22 / 1,26 m. Los tres grupos tienen las mismas coordenadas en ambos visores; el de borde alto puede mezclar terreno con el contacto de la fábrica. El patrón indica que conviene recuperar la banda baja **en continuidad con la ladera**, no rebajar todo el muro ni abrir una zanja junto a él. El siguiente ajuste deberá conservar las dos extremidades de cada corte y evitar una inversión de pendiente junto a la senda. No se proponen cotas de los cimientos ocultos.

En Atlas se consultó la malla de terreno. En Simulador se lanzaron rayos sólo sobre la malla local visible: el terreno grueso descartado por el material puede seguir devolviendo un impacto de geometría, pero no se usó como cota dibujada. Se abrió Dos de Mayo en Atlas 375 px emulados, Simulador de escritorio y el plano móvil emulado, sin errores. No se ha modificado la geometría ni el Site público.

## Qué aporta la vista desde abajo

La [foto exterior de ernesto56](https://s2.wklcdn.com/image_23/719504/61482230/40924055.700x525.jpg), publicada con su [ruta de noviembre de 2020](https://es.wikiloc.com/rutas-senderismo/sagunto-alrededores-del-castillo-61482222), es otro encuadre del extremo occidental. Se distinguen el cuerpo redondeado, el quiebro del paño y el terreno escalonado en primer término. La [foto 98 de Ricardo](https://castillosricsol.es/wp-content/uploads/2022/03/sagunto-98.jpg) muestra mejor la unión de las caras y el apoyo claro: no es otra imagen de la misma toma. No consta una fecha individual de captura ni se ha restituido la posición de ninguna cámara. La vista del [lienzo meridional de la misma ruta](https://s1.wklcdn.com/image_23/719504/61482232/40924057.700x525.jpg) muestra una cresta rocosa más al este, bajo el paño claro en dirección a la Ciudadela. No se trasladan sus estratos al pie del Espolón.

No se abre un camino ni se atribuye el contacto con el muro a roca, fábrica o relleno donde la sombra lo oculta. La [tabla de puntos](visita16-espolon-retorno-retornos-2015.csv) conserva las coordenadas y distingue los retornos del control C del MDT. Cotas ortométricas, ETRS89 / UTM 30N. Fuentes: [nube del ICV de 2015, tesela 732-4396](https://descargas.icv.gva.es/dcd/03_mde/01_lidar/2015_PVAL_0005/01_Nube/01_25830_05_CP_03_IRG_13_LAZ/030101_2015PVAL0005_25830_CP_IRG_732-4396.laz), MDT ICV de 1 m hoja 0668 y [ortofoto PNOA 2024](https://www.ign.es/wms/pnoa-historico?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetCapabilities), PNOA / ICV / IGN / SCNE, CC BY 4.0. Recorte y anotación propios; las fotos se enlazan, no se incorporan al modelo.

## Comprobación con otro vuelo: 2009

Se repitió la búsqueda en la [nube original ICV 2009 de la misma tesela](https://descargas.icv.gva.es/dcd/03_mde/01_lidar/2009_CVAL_0005/01_Nube/01_25830_04_RA_00_SAC_13_LAZ/030101_2009CVAL0005_25830_RA_SAC_732-4396.laz). Para cada posición de la tabla de 2015 se buscó el retorno más próximo clasificado como suelo (clase 2), con radio horizontal de 1,50 m, y se contó como compatible si la diferencia de altitud era de hasta 0,75 m. Las tolerancias son de comparación, no de levantamiento. Ambas nubes se leyeron en ETRS89 / UTM 30N y cotas ortométricas.

| Grupo de 2015 | Posiciones con suelo compatible en 2009 | Diferencia mediana 2009 − 2015 entre las compatibles |
| --- | ---: | ---: |
| Ladera exterior | 12 de 12 | −0,14 m |
| Banda baja próxima al control C | 9 de 9 (8 de 9 con radio de 1 m) | −0,22 m |
| Borde alto | 0 de 7 | — |

Las nueve posiciones de la banda baja comparten **cinco retornos más próximos distintos** en 2009: no son nueve mediciones independientes. En C, el vecino de suelo da **152,06 m a 0,73 m** y otro, **152,44 m a 0,84 m**, frente a la celda de **152,50 m** del MDT de 2015. Los dos vuelos respaldan una franja baja localizada, no un hoyo aislado ni una rebaja de toda la ladera. En seis de las siete posiciones altas sí aparecen retornos compatibles en 2009 con etiqueta **6** (edificación en la clasificación LAZ), que no se cuentan como suelo ni demuestran por sí solos si son roca o fábrica. No se asigna esa cota al terreno.

Para un nuevo ensayo conviene mantener fijos el borde alto, el apoyo del muro y la senda, y medir si un recorte continuo mejora la banda baja al activar el relieve patrimonial en ambos visores. El contraste de los vuelos no verifica una modificación del modelo. La geometría, los pasos y el Site siguen como estaban.
