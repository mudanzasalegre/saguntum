# Visita 16 · Rebaje exterior bajo el lado sur de Dos de Mayo

La ortofoto del Simulador dibuja una franja estrecha y oscura en la ladera, pero el relieve apenas desciende bajo ella. Se comprobó si es sólo una sombra o si hay una diferencia de cota. El centro de contraste está cerca de **E 733038,7 / N 4395351,4** (ETRS89 / UTM 30N), al sur del lienzo de Dos de Mayo, fuera del recinto. No es el fondo del foso del paso alto de la Ciudadela ni el [retorno angular del Espolón](visita16-espolon-banda-baja-ajuste.md).

![Tres ortofotos y perfiles comparables de la ladera bajo Dos de Mayo](visita16-dos-mayo-ladera-rebaje-exterior.webp)

## Qué sabemos

- La misma franja se distingue en ortofotos PNOA de **2015, 2018 y 2024**, con un eje visible de unos **5,8 m**. En 2010 el encuadre es compatible, pero la vegetación y el contraste no permiten delimitarla con la misma confianza. La longitud describe la traza visible, no el perímetro de una construcción.
- De los retornos de suelo del ICV de 2015, **diez** caen en la franja central y **diecinueve** en los dos flancos. El centro da **133,93–137,50 m**. En cada retorno central, la diferencia respecto al plano de los flancos ajustado a ambos lados es de **1,09–2,56 m**, con mediana **1,96 m**. La cota aumenta hacia el norte. Es una depresión medida respecto a la ladera, no una caja horizontal ni una medición de pared a pared. Se excluyeron los retornos de vegetación, aunque coincidan en planta.
- En los diez puntos centrales, la malla visible queda por encima del LiDAR una mediana de **1,72 m en Atlas** y **1,60 m en Simulador**. Las secciones también muestran que el terreno suaviza el cambio de los flancos. En el Simulador la zona cae sobre la malla territorial dibujada, fuera de las teselas locales del recinto: ningún rayo de control tocó estas últimas. La [tabla de 129 controles](visita16-dos-mayo-ladera-rebaje-exterior.csv) separa los retornos medidos de los cuatro cortes interpolados en el modelo; los puntos próximos al corte de la figura no se presentan como exactamente coplanares.

## Qué no sabemos

La [foto F-13 del Plan Director](https://www.sagunto.es/media/b1qd4rn2/plan-director-del-castillo_-web.pdf#page=199) ilustra restos de alineaciones en la ladera sudoeste. No se ha comprobado que la fábrica señalada corresponda a este rebaje. El [inventario de Manuel Civera](https://www.centroarqueologicosaguntino.es/uploads/descargas/339_010_les_cisternes_del_castell.pdf) diferencia la cisterna n.º 25 dentro de la plaza de Dos de Mayo y una depresión al oeste a escala de ladera, de tamaño muy superior. Ninguna de esas referencias identifica por sí sola el corte. Las [fotos a pie reunidas como «Cisternas del Tossal del Castell»](https://es.wikiloc.com/rutas-senderismo/sagunto-sendero-iberico-o-sl-cv-42-castillo-y-ruta-monumental-35624770) dan contexto y enseñan varios huecos distintos, pero no se verificó un encaje de cámara con este punto.

Antes de reproducir el corte conviene contrastar la sección con el MDT de 0,5 m de otro vuelo o con una vista cercana que enlace ambos labios con el sendero. No se han añadido una cisterna, una zanja transitable, una fecha ni piezas de muro. Tampoco se modifica la geometría ni el Site. Comprobados el visor 3D del Atlas, el Simulador y el plano móvil, en WebKit emulado; no se probó en teléfono físico.

Fuentes de la lámina: [ortofotos históricas PNOA, IGN/SCNE](https://www.ign.es/wms/pnoa-historico?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetCapabilities) y [nube original ICV 2015, tesela 732-4396](https://dadesobertes.gva.es/es/dataset/lidar-2015-de-05-puntos-por-metro-cuadrado-de-la-provincia-de-valencia), CC BY 4.0. Recorte, ajuste de flancos y gráficos propios. La foto del Plan Director y las fotos de campo se enlazan, no se incorporan.

## Comprobación adicional: lo que cambia en las fotos no es una nueva sección

![Tres vuelos RGB y un panel infrarrojo con los retornos de suelo de 2015](visita16-dos-mayo-ladera-rebaje-segundo-contraste.webp)

En los recortes de **ICV 2023, 2024 y 2025** de igual encuadre, la tira oscura está bien delimitada en el vuelo de 2024. En 2023 y 2025 la continuidad del color oscuro disminuye. El infrarrojo de 2025 distingue vegetación junto al rebaje y también una mancha oscura en el extremo sur. El perímetro visible en uno de los años no se toma como el contorno físico del fondo, ni el cambio de color como prueba de relleno.

Los diez retornos centrales de 2015 se localizaron de nuevo en el LAZ sin interpolar. **Seis son pulsos de retorno único y cuatro son el último retorno de pulsos con dos o tres ecos**; todos están clasificados como terreno y tienen el mismo identificador de fuente (204). En el recorte de 64 × 64 m tampoco aparece un identificador de fuente diferente. Esto confirma las muestras ya documentadas, no aporta un segundo vuelo ni demuestra que el rebaje siga teniendo exactamente la misma sección.

Se consultó también el servicio de elevaciones del IGN: su malla WCS más fina publicada para UTM 30 es de 5 m y no puede resolver el fondo de esta franja. No se pudo recuperar el MDT de 0,50 m del CNIG en esta comprobación. Se mantiene la maqueta y queda pendiente contrastar el perfil con esa hoja o con una vista cercana que enlace los dos bordes.

Cartografía de los paneles: [ICV 2023](https://terramapas.icv.gva.es/0202_2023CVAL0025?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetCapabilities), [ICV 2024](https://terramapas.icv.gva.es/0202_2024CVAL0025?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetCapabilities) e [ICV 2025](https://datos.gob.es/es/catalogo/a10002983-ortofoto-de-2025-de-la-provincia-de-valencia-en-rgbi-y-de-15-cm-de-resolucion), CC BY 4.0. Recorte E733025–733055/N4395340–4395363, EPSG:25830. La ampliación del recorte no añade resolución. Véanse también la [hoja MDT50cm del CNIG](https://centrodedescargas.cnig.es/CentroDescargas/detalleArchivo?sec=13151986) y las [capacidades del WCS del IGN](https://servicios.idee.es/wcs-inspire/mdt?SERVICE=WCS&VERSION=2.0.1&REQUEST=GetCapabilities).
