# Sincronización de Sites a GitHub

## Archivos locales y detalle de proximidad · 21 de diciembre de 2026

La versión 86 integra la rama de recopilación hasta `32d8f8cd`. Conserva la portada y los enlaces del [Atlas](https://saguntum-atlas-3d.monmode.chatgpt.site/#atlas). El navegador guarda los archivos públicos que utiliza. En **Capas → Guardar en este dispositivo** se puede completar la descarga, pausarla, continuarla o liberar espacio. Se recomienda wifi para la descarga completa de unos 265 MB. Las fuentes y enlaces externos siguen necesitando conexión.

La recarga sin conexión admite también los enlaces directos sin parámetros, por ejemplo [la segunda parada de Santa María](https://saguntum-atlas-3d.monmode.chatgpt.site/#santa-maria/santa-maria-plaza-mayor).

La [guía de caché, detalle y comprobaciones](atlas-cache.md) explica qué se conserva, cómo se actualiza y qué sigue dependiendo de la memoria gráfica del dispositivo.

## Visitas 3D en iPhone y iPad · 20 de diciembre de 2026

[Abrir el Atlas](https://saguntum-atlas-3d.monmode.chatgpt.site/#atlas) · [Santa María](https://saguntum-atlas-3d.monmode.chatgpt.site/#santa-maria) · [Teatro Romano](https://saguntum-atlas-3d.monmode.chatgpt.site/#theatre) · [Capturas y pruebas](edificios/arranque.md#capturas-del-atlas-publicado)

La versión 84 ajusta el detalle a la memoria disponible y permite recuperar en 3D una visita interrumpida. El Castillo se identifica por el punto cartográfico del conjunto a la altura de la colina. Las visitas al Teatro y Santa María aprovechan mejor el espacio entre las herramientas y la guía.

Pasaron las [pruebas de GitHub Actions](https://github.com/mudanzasalegre/saguntum/actions/runs/50684858912) para el árbol de aplicación de esta publicación. Se cotejaron 216 archivos en producción, incluidos los doce modificados. Los bytes de 215 coincidieron directamente y el HTML coincidió al retirar el script añadido por el alojamiento.

En la dirección pública, Chromium dibujó los seis ámbitos y abrió las 37 visitas con sus modelos completos en el perfil móvil. En escritorio se comprobaron nueve vistas en Sagunto, Puerto y Costa.

La primera apertura pública tras el despliegue aún devolvió el límite anterior de 1,45 en una pantalla de densidad 3. Al repetir la prueba sobre la misma dirección, la portada, el Teatro y Santa María alcanzaron los 1125 × 1992 píxeles. En el perfil de 375 × 629 se comprobó también la vista anterior a la reforma del Teatro, el regreso a la parada de origen, el Castillo y el viaje de ida y vuelta al Simulador. En tableta, el giro mantuvo la visita y la escena. La simulación de arranque interrumpido mantuvo Santa María en 3D con el perfil seguro.

| Registro | Valor |
| --- | --- |
| Versión de Sites | 84 · `appgprj_6afeb5aaef8c8191b0062318fb3a24f1~appgver_13599ed34cbc819183d0798ff1ed9a5d` |
| Despliegue | `appgdep_6b284ee5e3348191a8543af1a639b9e0` · `succeeded` |
| Fuente de Sites | `987df1900bc5c2d2c3c9157b84328ec077e5438a` |
| Aplicación probada | [3696c9c](https://github.com/mudanzasalegre/saguntum/commit/3696c9c2bfbeeecc893312a6161710130eef0e01) |
| Árbol de `dist/` | `738f0e9d75587a029bfde6da7c21b052e1c6f0bc` |
| Inventario de la aplicación | 3.031 archivos · 264.794.683 bytes · SHA-256 `ba289b45703f8831fc8dba8a43e08b5670c2041bcfa61e756e385c5f87b60598` |
| TAR con la configuración de Sites | 3.032 archivos · 221.507.905 bytes comprimidos · SHA-256 `2a4ab405579cbbe6ac80d2807ccab376bc6f72549796d84212244e65622aa5de` |

## Giro de pantalla y arranque del Atlas · 20 de diciembre de 2026

[Abrir el Atlas](https://saguntum-atlas-3d.monmode.chatgpt.site/#atlas) · [Teatro de noche](https://saguntum-atlas-3d.monmode.chatgpt.site/?luz=noche#theatre) · [Horno en el Simulador](https://saguntum-atlas-3d.monmode.chatgpt.site/?luz=noche#simulador/horno) · [Guía de la iluminación](edificios/noche/README.md) · [Pruebas de rendimiento](edificios/arranque.md)

Al volver de horizontal a vertical, el lienzo 3D del Atlas y del Simulador recupera el tamaño de la pantalla. Los controles del mapa conservan su espacio en móviles pequeños. Se mantienen los entornos y la iluminación de la versión 82.

En la comparación de Sagunto, Puerto y Costa en tres tamaños de pantalla coincidieron las mallas, las matrices de posición y los atributos e índices. Se repitieron 335 comprobaciones locales en Chromium, incluidas las 37 visitas en cada visor y los acercamientos libres de ordenador y móvil. La batería de pruebas de [GitHub Actions](https://github.com/mudanzasalegre/saguntum/actions/runs/50615398623) pasó con el árbol de aplicación indicado abajo.

Se verificaron los 3.030 archivos de la aplicación en el paquete. El único adicional corresponde a la configuración del alojamiento. En producción se comprobaron 211 archivos, incluidos los 17 nuevos o modificados. Los bytes de 210 coincidieron exactamente. El HTML de entrada también coincidió al retirar el script inyectado por Sites.

En la URL pública pasaron las 43 vistas del Atlas en escritorio, la primera parada de las 37 visitas del Simulador en el perfil móvil y 13 comprobaciones de WebKit en tableta. Al girar de 820 × 1180 a 1180 × 820 y volver se conservaron la ruta, la iluminación nocturna y los botones de los dos visores. El cambio de noche a día se midió sobre el dibujo de la ciudad.

| Registro | Valor |
| --- | --- |
| Versión de Sites | 83 · `appgprj_6afeb5aaef8c8191b0062318fb3a24f1~appgver_a7bea1593e008191816d68121c3a66e6` |
| Despliegue | `appgdep_6b27b2ef8570819181ab22100237ce1a` · `succeeded` |
| Fuente de Sites | `2a3a7ce307d290b62f7146eab608c89551330d4b` |
| Aplicación probada | [bfee4b9](https://github.com/mudanzasalegre/saguntum/commit/bfee4b950f1114d032f69d13f00f1e72bb2d26c5) |
| Árbol de `dist/` | `725ca92cd7f5053a0be318ecdbf543a6e702c311` |
| Inventario de la aplicación | 3.030 archivos · 264.783.348 bytes · SHA-256 `bed153e0623403233ee5e11bf973ad057b4c1ecfda2ddb43432c59d956a7a788` |
| Paquete de Sites, incluida la configuración | 3.031 archivos · 267.120.640 bytes · `sha256:80db49688c9d566562242d2ac38276ef0ead91d2bb8f1f38d4f25b469105c0cd` |

## Noche en el Atlas y el Simulador · 20 de diciembre de 2026

[Abrir el Atlas](https://saguntum-atlas-3d.monmode.chatgpt.site/#atlas) · [Teatro de noche](https://saguntum-atlas-3d.monmode.chatgpt.site/?luz=noche#theatre) · [Simulador en el Horno](https://saguntum-atlas-3d.monmode.chatgpt.site/?luz=noche#simulador/horno) · [Guía de la iluminación](edificios/noche/README.md) · [Pruebas de rendimiento](edificios/arranque.md)

La luna funciona en los dos visores. Se incorporan los trabajos de [calles y barrios](edificios/calles/README.md), [paisajes](edificios/paisajes/README.md) y [exteriores a distancia](edificios/exteriores/README.md). Hay 45 sectores con vista de calle y aérea. San Miguel conserva su posición en Carrer Major. El corte incluye la recopilación hasta `412294d2`, con el ventanal de Santa María y la silueta del pabellón del Horno.

En pruebas locales de navegador se abrieron las 37 visitas en cada visor y los seis ámbitos del Atlas, con luz de tarde y de noche en escritorio y perfiles emulados de móvil y tableta. Además se comprobaron los 148 acercamientos libres de ordenador y teléfono sin seleccionar las visitas. Después de unificar los modelos se repitieron los recorridos de Santa María, Castillo y Horno con luz de día y de noche. Se compararon las mallas de las 37 visitas y se verificó la transferencia de 31 desde un trabajador.

Se contrastaron los 3.029 archivos de la aplicación con el paquete para Sites. La configuración de alojamiento aporta el archivo restante. En el dominio público se revisaron 421 archivos, incluidos todos los añadidos o modificados. Los dos HTML con un script añadido por la plataforma conservaban el contenido exacto del repositorio al excluir esa inserción.

| Registro | Valor |
| --- | --- |
| Versión de Sites | 82 · `appgprj_6afeb5aaef8c8191b0062318fb3a24f1~appgver_2cb9a81a4b248191b4d72ac606ba4d68` |
| Despliegue | `appgdep_6b27a924c8fc8191bec9572365048bfe` · `succeeded` |
| Fuente de Sites | `2daf3e8bac31956f10c166b66b374246949106fd` |
| Aplicación probada | [6980baf](https://github.com/mudanzasalegre/saguntum/commit/6980baf5dbe376e089dbbd3df7b4f58edef9a56d) |
| Árbol de `dist/` | `d8ab22aad583d9d7d53b803990aa3a6155df650d` |
| Inventario de la aplicación | 3.029 archivos · 264.784.760 bytes · SHA-256 `0647540c3e99adf96bc3a60740e3f339cfe041fca183a0a90754ef9b52000d33` |
| Paquete de Sites, incluida la configuración | 3.030 archivos · 267.120.640 bytes · `sha256:20c835eead03a05e7a9de1e1768f46257ca715fc664f4cf3ac4bc46b8dcde374` |

## Agua Fresca, Sant Cristòfol y arranque del Atlas · 19 de diciembre de 2026

[Abrir el Atlas](https://saguntum-atlas-3d.monmode.chatgpt.site/#atlas) · [El norte de Sagunto](sagunto-norte/README.md) · [Calles y fachadas](edificios/a-pie/README.md) · [Mediciones de carga](edificios/arranque.md)

La Alquería del Agua Fresca y Sant Cristòfol tienen nuevos edificios, terreno, visitas y cámaras en los dos visores. Se han completado portales, arbolado, aceras y calzada en Ciudad Dormida, los patios de la Gola y los encuentros de pavimentos en Grau Vell. Esta edición integra la recopilación hasta `47b92bc6`.

Se revisaron las 37 visitas en cada visor en escritorio y en perfiles emulados de móvil y tableta. Se comprobó el contenido de 213 archivos en el dominio público y se abrieron allí seis vistas del Atlas y seis visitas del Simulador, incluidas Santa María, el Teatro, la Glorieta y el Calvario. Las pruebas de apertura en frío, geometría, pasos y colisiones se detallan en las guías.

| Registro | Valor |
| --- | --- |
| Versión de Sites | 81 · `appgprj_6afeb5aaef8c8191b0062318fb3a24f1~appgver_c2dc48df589c81919a0431c1c689d8a7` |
| Despliegue | `appgdep_6b26f2e5c5688191937aa267882bd465` · `succeeded` |
| Fuente de Sites | `61da790b3b79a0ea01ca401e6cc24de91b716800` |
| Aplicación probada | [6f4c975](https://github.com/mudanzasalegre/saguntum/commit/6f4c975e38699bc430b5868bca2abcf8609112e3) |
| Árbol de `dist/` | `9e681f2375a98fcf6d88cdf3cac110cdc8370e91` |
| Inventario de la aplicación | 2.880 archivos · 265.165.579 bytes · SHA-256 `5b8b445821b7b649515a1444616869649f48981f859d0b6aaa05343a44210b8f` |
| Paquete de Sites, incluida la configuración | 2.881 archivos · 267.386.880 bytes · `sha256:145b782bfeef7d9cf3b87b1a52f354176291e1ed87eab3a65f623e28d459ed9f` |

## Fuentes de Cavallers en Santa María · 19 de diciembre de 2026

[Abrir el Atlas](https://saguntum-atlas-3d.monmode.chatgpt.site/#atlas) · [Carrer dels Cavallers](https://saguntum-atlas-3d.monmode.chatgpt.site/#santa-maria/santa-maria-cavallers) · [Ermita de San Miguel](edificios/sant-miquel.md)

Esta edición incluye la rama de recopilación hasta `8bfd159f`. Respecto a la versión 79 solo cambia la lista de fuentes de la tercera parada de Santa María. Se han añadido la fotografía catastral y la ficha municipal de Cavallers, 6. Los otros 2.863 ficheros coinciden byte por byte, incluidos los modelos, el terreno y los visores.

Se comprobaron los dos enlaces en la galería del Atlas y del Simulador en PC y en la vista ligera en WebKit móvil emulado. Tras actualizarse la caché del dominio público se verificaron 145 respuestas, incluidos los archivos de las visitas. La portada conserva el contenido de la aplicación con el script que añade la plataforma.

| Registro | Valor |
| --- | --- |
| Versión de Sites | 80 · `appgprj_6afeb5aaef8c8191b0062318fb3a24f1~appgver_90f2bf826eac8191921ce9e777e7f1ce` |
| Despliegue | `appgdep_6b26c8e2ccb48191a8301f3a105b6847` · `succeeded` |
| Fuente de Sites | `748535b7e9ba9ac4414d3c9dcc5630bced1e17d5` |
| Aplicación probada | [e38d45a](https://github.com/mudanzasalegre/saguntum/commit/e38d45a6ce2f1f5f3c73bd4f97fba6148efdec9d) |
| Árbol de `dist/` | `a43a954b1b4099942d9cb9c1b5bfffb466ed0444` |
| Inventario de la aplicación | 2.864 archivos · 265.978.841 bytes · SHA-256 `805298ca652b5c9a0aba724f3c453de4d2602a52e85c315f1511b8ef6c6fe535` |
| Paquete de Sites, incluida la configuración | 2.865 archivos · 268.195.840 bytes · `sha256:0805f3e4c1ce6c1249a4e41d8e24ebd773effbb126a4613cb98c270a6c91b511` |

## Puerta del Circo, Fórum, Necrópolis y muro de Diana · 19 de diciembre de 2026

[Explorar la ciudad](https://saguntum-atlas-3d.monmode.chatgpt.site/#atlas) · [El suelo y los restos arqueológicos](edificios/patrimonio/movil/README.md#el-suelo-y-los-restos-arqueológicos) · [Ermita de San Miguel](edificios/sant-miquel.md)

El móvil recorta las cuatro zonas de excavación solo cuando llega el modelo correspondiente. El muro de Diana conserva su grupo geométrico y su patio. Las aceras, los alcorques y las calzadas se apoyan en el relieve de la ciudad. El plano de Gerencia se envía en gzip y conserva los 451.676 bytes al descomprimirlo. También se integran la roca con placa del Senillar y las referencias de las fichas del Teatro y del paseo del Pantalán.

En el dominio público se hicieron 37 encuadres de zoom libre tanto en escritorio como en teléfono emulado. Por separado se abrieron las seis vistas regionales y los 37 lugares en el Atlas de escritorio, las primeras paradas de los 37 lugares en el Simulador y los 21 pasos de navegación de sectores en el teléfono. Se cotejaron 145 respuestas. Los 144 recursos coincidieron byte por byte y la portada conservó su contenido con el script añadido por la plataforma. Las [pruebas locales](../research/test-phone-excavations.mjs) verificaron 576 líneas de visión en los recortes, los cinco alcorques y la vista del muro desde el patio.

| Registro | Valor |
| --- | --- |
| Versión de Sites | 79 · `appgprj_6afeb5aaef8c8191b0062318fb3a24f1~appgver_718f7cface788191b993b0d62d050142` |
| Despliegue | `appgdep_6b26c655076c81918296e2f0ca17fdcf` · `succeeded` |
| Fuente de Sites | `3d7fcae1d65f74d1f99bbaa85fd7982eddff60fe` |
| Aplicación probada | [579031c](https://github.com/mudanzasalegre/saguntum/commit/579031c4da60a90abd7ae5182fbd13328a3e195f) |
| Árbol de `dist/` | `61d4cc2dd4f46ef26d041a865d40253f5191f388` |
| Inventario de la aplicación | 2.864 archivos · 265.977.967 bytes · SHA-256 `af8a59c651c2242d8b551c38a4411667d19ad9b4cf4748a6a29d0b90bdde761d` |
| Paquete de Sites, incluida la configuración | 2.865 archivos · 268.195.840 bytes · `sha256:a2a3f357349716822c7fae5d4bf2cb299587abc59e96f05b65bf1dc4bf8c9352` |

## Zoom, Castillo e iluminación del Simulador · 19 de diciembre de 2026

[Abrir el Atlas](https://saguntum-atlas-3d.monmode.chatgpt.site/#atlas) · [Comparativa del patrimonio](edificios/patrimonio/README.md) · [San Miguel](edificios/sant-miquel.md)

El Castillo reutiliza muestras de textura durante la construcción. En el ordenador de prueba, las 53 texturas, la geometría y la captura inicial del Atlas coincidieron con la versión anterior. La apertura local en frío pasó de 32,0 a 24,4 segundos en Chromium con una RTX 3090 a 1440 × 900. Las cifras dependen del equipo y de la red. Al pasar por el Museo, el Simulador mantiene estable el número de luces de WebGL para evitar que el controlador tenga que volver a preparar los materiales.

Se incorporan el despeje y el panel superior del observatorio del Senillar y la revisión del recorrido del Alto Horno. En el dominio público se abrieron las seis vistas regionales y los 37 lugares en el Atlas, así como las 37 primeras paradas en el Simulador. Los 21 pasos de navegación por sectores pasaron en Chromium y WebKit con pantalla táctil emulada. De las 142 respuestas cotejadas, 141 coincidieron byte por byte y la portada incluyó únicamente el script adicional de la plataforma.

| Registro | Valor |
| --- | --- |
| Versión de Sites | 78 · `appgprj_6afeb5aaef8c8191b0062318fb3a24f1~appgver_40cb42ca67c881918c7f953bb144ebc1` |
| Despliegue | `appgdep_6b26bf64f9d4819192aee45cd89c032b` · `succeeded` |
| Fuente de Sites | `398b45a96917f9c6a5b91da0152c6d6f9356c2b9` |
| Aplicación probada | [c64e5b7](https://github.com/mudanzasalegre/saguntum/commit/c64e5b76ca1ef909f02b7c26f685ca565de09fc5) |
| Árbol de `dist/` | `10e39c4759f28a3cee67afa3d2cac460afddaeca` |
| Inventario de la aplicación | 2.862 archivos · 266.000.212 bytes · SHA-256 `d7d3f2b50bd5184a98c5b9745e556c52e3b9dd012cd37f9cd4993666b41f30de` |
| Paquete de Sites, incluida la configuración | 2.863 archivos · 268.216.320 bytes · `sha256:0a76dbfb29e1f88d02fc05a6cd280499503a7b4f54bcd27148ac78a3c32fb2a3` |

## La cuesta de Sant Miquel y el zoom de la ciudad · 19 de diciembre de 2026

[San Miguel en el Atlas](https://saguntum-atlas-3d.monmode.chatgpt.site/#sector/carrer-major/oeste) · [La esquina en el Simulador](https://saguntum-atlas-3d.monmode.chatgpt.site/#simulador/sector/carrer-major/oeste) · [Siete comparativas en el teléfono](edificios/patrimonio/movil/README.md)

San Miguel ocupa su parcela en Carrer Major como parte de la calle. Se mantienen los 37 lugares y las 579 paradas. El teléfono conserva los exteriores del conjunto al ampliar. El Simulador reutiliza 13 de ellos a media distancia y permite plegar la ficha desde su título. Se ha reducido el trabajo de recorte del terreno del Atlas sin cambiar las caras resultantes.

Las seis vistas regionales y los 37 lugares se comprobaron también en el dominio público en ordenador. De 136 respuestas cotejadas, 135 coincidieron con los recursos de la aplicación. El HTML de entrada conservó el contenido original y recibió un bloque de script de la plataforma justo antes de cerrar el cuerpo. Los planos del Barrio Obrero y el Sanatorio viajan comprimidos sin pérdida.

| Registro | Valor |
| --- | --- |
| Versión de Sites | 77 · `appgprj_6afeb5aaef8c8191b0062318fb3a24f1~appgver_5332036eae30819194fd58b0311db0d6` |
| Despliegue | `appgdep_6b26b9d5238c81918b2a8984c39ebb95` · `succeeded` |
| Fuente de Sites | `48e1f92b8edeb0d5f227f9cc2491201e6b171307` |
| Aplicación probada | [0ab909e](https://github.com/mudanzasalegre/saguntum/commit/0ab909e01c788072fa5be352e92d3312f84c8be4) |
| Árbol de `dist/` | `f67b8b307a7124e4120a2bbdd634162994478f40` |
| Inventario de la aplicación | 2.861 archivos · 265.995.522 bytes · SHA-256 `99b3998df2bb5fa8aedd32353a1b87398b3852db1ae6b5bf96f18099331ba3d3` |
| Paquete de Sites, incluida la configuración | 2.862 archivos · 268.206.080 bytes · `sha256:b4af7452b7ff97c2ba0ee9095127673cd958c5dab8c731faa2bf8059a9ae1f3f` |

## Reparación de la vista libre · 19 de diciembre de 2026

[Abrir el Atlas](https://saguntum-atlas-3d.monmode.chatgpt.site/#atlas) · [Comparativa con las mismas cámaras](edificios/patrimonio/README.md)

La versión 76 restaura los modelos completos al acercarse libremente en un ordenador o una tableta. Se comprobaron en local y en el dominio público las seis escenas regionales antes de seleccionar una visita, y luego las 37 visitas. En la web pública se contrastaron también los bytes de 80 recursos. La comprobación táctil de Sagunto se hizo en Chromium con una pantalla de tableta emulada.

| Registro | Valor |
| --- | --- |
| Versión de Sites | 76 · `appgprj_6afeb5aaef8c8191b0062318fb3a24f1~appgver_47642c0f6084819196abb74fe583a7aa` |
| Despliegue | `appgdep_6b26a7d5e61c8191bd8053ca19b16881` · `succeeded` |
| Fuente de Sites | `d6b5484514f1e1a740b58253709ab7c13736ecc5` |
| Aplicación probada | [b0ad7ad](https://github.com/mudanzasalegre/saguntum/commit/b0ad7ad00c861fcf6e871226567a5f4181d01d8b) |
| Árbol de `dist/` | `554a65d1eebbf3212271e6ebbd63a2d0155e8134` |
| Inventario de la aplicación | 2.830 archivos · 265.861.567 bytes · SHA-256 `9ecac9f5f670f8901a989093259b72a9095a062e70b87c5799cb92b16c400c34` |
| Paquete de Sites, incluida la configuración | 2.831 archivos · 268.052.480 bytes · `sha256:360962067d459c248e5b861f079c8c4cade4a30a23306ad07d0d770cb90cd295` |

## Edificios y sectores del Atlas · 19 de diciembre de 2026

[Atlas publicado](https://saguntum-atlas-3d.monmode.chatgpt.site/#atlas) · [Comparativa de las 18 vistas](edificios/README.md) · [Inventario y pruebas](../research/regional-buildings/README.md)

La integración reúne la versión 73, las 67 revisiones pendientes de la rama de recopilación hasta [e48ac48](https://github.com/mudanzasalegre/saguntum/commit/e48ac488ddbe6add1e4911c45ceaea79b03038f1) y el trabajo de detalle de edificios en los seis ámbitos. Se conservan el proyecto, la dirección pública, el título global, la portada, las rutas de visita y los enlaces a las paradas.

| Registro | Valor |
| --- | --- |
| Versión pública | 75 |
| Identificador de la versión | `appgprj_6afeb5aaef8c8191b0062318fb3a24f1~appgver_34f6bf622e0c81918fb56f216a8be16d` |
| Despliegue | `appgdep_6b26a2a25ee88191a941f39c4ca61b9f` · `succeeded` |
| Fuente de Sites | `50823e751648218a176ece3b7c3f1761379b78c3` |
| Aplicación probada | [7fdd9d1](https://github.com/mudanzasalegre/saguntum/commit/7fdd9d18e2a9c0cb67169e9b52e873abf4872d39) |
| Árbol Git de `dist/` en ambas fuentes | `715c8a3182c9da1a3af40213b36fece109e1c71f` |
| Archivos de la aplicación | 2.829, con 265.860.850 bytes de contenido |
| SHA-256 del inventario de archivos | `7594c32b1b309b37598d9ebf0ac7675c50b98fc4e0a9dec009d95e01e24ad784` |
| TAR local de comprobación | 268.079.616 bytes sin compresión |
| Archivo guardado por Sites | 268.052.480 bytes · 2.830 archivos contando el manifiesto |
| SHA-256 de la versión guardada por Sites | `0b9bffd4b861cb4141f038e02616cce24ca9568508bef279e1d85a47a293ff2f` |

La versión 74 (`appgprj_6afeb5aaef8c8191b0062318fb3a24f1~appgver_a16c2c3d5ae08191ac37f5c118ff1fcb`, despliegue `appgdep_6b26a06ea2588191a15007a81fb7729a`) introdujo la cuadrícula, las vistas y el trabajo de arquitectura. La versión 75 cambia únicamente `dist/js/mobile-atlas.js` para conservar las galerías abiertas mientras termina de cargar la maqueta. La versión previa a esta intervención fue la 73, con fuente de Sites `7948c4835152e232475d3b1203ff646951cc9ade`, despliegue `appgdep_6b25af0e9a2881918fde6d41b7fa5ffd` y árbol `e14451112f4f54e14ff364c5ff60bd342f944b99`.

### Verificación de la entrega

- Se compararon el árbol Git, el manifiesto de rutas, los tamaños y los SHA-256 de todos los archivos del candidato, la fuente nativa y la salida estática empaquetada. El manifiesto de alojamiento del proyecto se conserva por separado.
- Las pruebas locales incluyeron las seis regiones, las geometrías de cubierta y los frentes de Gilet y Crist Rei. Pasaron los controles del paquete, la lectura de JSON y gzip, las rutas, la recuperación del modo plano y el cambio de vista. La guía ligera comprobó los 37 lugares y el número de paradas de sus guías, 579 en conjunto.
- En la publicación se recorrieron los sectores desde el Atlas hasta el Simulador y de vuelta, con selector de cuadrícula, giro de pantalla, ortofotos, vistas de proximidad y aéreas. Las galerías de Teatro, Castillo, Santa María y Talleres se comprobaron en WebKit. La prueba de carga lenta retiene la malla del Teatro hasta abrir la galería y el plano histórico.
- Se usaron ventanas de navegador y emulación táctil. Estas pruebas no certifican la memoria disponible ni el rendimiento de todos los modelos físicos.

## Versión 58 · Portada y visitas del Atlas editorial en teléfonos

Publicada el 29 de noviembre de 2026 a las **15:18 CET** en el Site público existente. La entrada habitual y el enlace compartido con `?vista=movil` abren la ciudad con Three.js y los controles del Atlas editorial. El Castillo y el Teatro conservan su arquitectura original en la portada de Sagunto. Los demás monumentos cargan su detalle original al abrir la visita. [Abrir el Atlas](https://saguntum-atlas-3d.monmode.chatgpt.site/#atlas)

| Registro | Valor |
| --- | --- |
| Versión guardada | `appgprj_6afeb5aaef8c8191b0062318fb3a24f1~appgver_84f8cba264088191a2ebeb666e014d06` |
| Despliegue | `appgdep_6b0c342b3d748191a186cca060096687`, estado `succeeded` |
| Fuente de Sites | `d056a604efac27b1e070a0139b051821f3b6f956` |
| Aplicación en GitHub | [761229a](https://github.com/mudanzasalegre/saguntum/commit/761229aa2690e49753d4543cad628a4c88a090d8) |
| Árbol Git de `dist/` | `1315edce21005792a35c83ba82456a12d7de6789` en las dos fuentes |
| Archivos del paquete cotejados con la fuente | 1.738 |

En la dirección pública, WPE WebKit 26 con un perfil táctil de 375 × 812 abrió la ciudad, Almenara, el Circo histórico y la portada otra vez. El perfil de Pixel 7 pasó de Sagunto al Alto Horno y volvió tras girar la pantalla. Los dos recorridos terminaron sin excepciones de página. En previsualización pasaron las tres suites de política, integración y sesión, los siete escenarios de navegador y la prueba de la guía ligera opcional con sus 33 lugares y 543 entradas de parada.

La primera captura automática de WebKit se tomó antes de que apareciera el paisaje. Se comprobó después la imagen de la ciudad ya compuesta y se muestrearon los colores del fotograma WebGL. Falta repetir el recorrido en el iPhone 13 mini físico. [Captura de WebKit en producción](../research/validation-v58/atlas-iphone-portrait.webp) · [Resultados](../research/validation-v58/production-qa.json) · [Detalle de la implementación](ATLAS_MOBILE_3D.md)

## Versión 57 · Atlas móvil por visita

Publicada el 29 de noviembre de 2026 a las **14:26:55 CET**. En el iPhone 13 mini del usuario, Safari cerraba el Atlas de la versión 56 repetidamente. Su iPad abría la página. La versión 57 sirve un catálogo ligero en teléfonos y carga la guía, la ortofoto y la maqueta del lugar elegido. [Abrir el Atlas móvil](https://saguntum-atlas-3d.monmode.chatgpt.site/?vista=movil#atlas)

| Registro | Valor |
| --- | --- |
| Versión de Sites | `appgprj_6afeb5aaef8c8191b0062318fb3a24f1~appgver_4cb73e567d408191864993ee5bb3bc7f` |
| Despliegue público | `appgdep_6b0c280bd8c48191a95d251512508ffc`, estado `succeeded` |
| Fuente de Sites | `0a877a7e3fbc7a6c1b13ef7f56f7abef055c4754` |
| Aplicación en GitHub | [d6f35c7](https://github.com/mudanzasalegre/saguntum/commit/d6f35c7fe8e6e75becff3555d3fc378a1a6f1023) |
| Árbol de `dist/` en ambas fuentes | `08f4af65091d8fa16b9191e5173582d5ba949351` |

En la dirección pública, Chromium con perfil táctil de 375 × 812 abrió las 33 visitas y contó 543 paradas en los selectores. Las maquetas ocuparon hasta 1.562 triángulos con terreno incluido. La prueba bloqueó los contextos 3D y registró cero intentos de solicitarlos. Girar la maqueta cambió los píxeles del lienzo. Al simular la recarga de una sesión detallada interrumpida, la página volvió a Almenara en la versión móvil.

WPE WebKit 26.0 en Linux abrió la entrada habitual, el enlace móvil explícito, Almenara y el Circo histórico con el perfil de teléfono. Las cuatro rutas identificaron la versión 57. El trabajo de GitHub Actions terminó correctamente. Una ejecución local agotó el tiempo del escenario opcional de máximo detalle. Su repetición aislada dibujó 2.954.069 triángulos en Almenara. Queda por repetir en el iPhone 13 mini físico la prueba que originó el cambio. [Resultados públicos](../research/validation-v57/production-qa.json) · [GitHub Actions](https://github.com/mudanzasalegre/saguntum/actions/runs/46267214333) · [Implementación](ATLAS_MOBILE_3D.md)

## Versión 56 · Compatibilidad móvil y renderizado adaptativo

SAGUNTUM · Atlas vivo se publicó el 29 de noviembre de 2026 a las **13:24:00 CET** (12:24:00 UTC). Sites confirmó el estado `succeeded`, la audiencia pública y la URL original. [Abrir SAGUNTUM](https://saguntum-atlas-3d.monmode.chatgpt.site/)

| Registro | Valor |
| --- | --- |
| Proyecto | `appgprj_6afeb5aaef8c8191b0062318fb3a24f1` |
| Versión guardada | **56** · `appgprj_6afeb5aaef8c8191b0062318fb3a24f1~appgver_736331ba20248191ad7e85065f2755e0` |
| Despliegue | `appgdep_6b0c194d934c8191b8f2ef30e48b5dbd` · `succeeded` |
| Fuente de Sites | `f12a0c227167ea3e3ef428ae8a3ffaf19b48d728` |
| Fuente de la aplicación en GitHub | [eac95c70921d44e585bdf42155c92bc7ffea9481](https://github.com/mudanzasalegre/saguntum/commit/eac95c70921d44e585bdf42155c92bc7ffea9481) |
| Árbol Git de `dist/` en ambas fuentes | `c743eb077a0d00ded5cb2e434231016477499d6e` |
| Paquete registrado por Sites | **267.642.880 bytes**, 1.660 archivos. Huella `sha256:4a0672e39a0ffc2665b816ce842cef792666ea480c8c6bb92fbe8b6f6bec8972` |
| Archivo local generado por el empaquetador de Sites | **161.154.802 bytes** en gzip, **267.653.120 bytes** de TAR expandido. SHA-256 del gzip `045529a67d22e4a269c603c85eea93dcbcf4cd48065d4fe2a92980465732a09d` |

### Código y paquete

El checkout de Sites coincidía con la versión 55 publicada, commit `7c6bcb69c8e5b897fc593756f602288e81403dc5`. Se compararon sus archivos con GitHub antes de integrar los cambios de v56. Se conservaron los archivos históricos de investigación propios del checkout y el manifiesto del proyecto. Los modelos, terrenos, cartografía, texturas, visitas y fuentes de v55 conservan sus bytes. La distribución añade cuatro módulos y modifica seis archivos de ejecución o estilos.

El diagnóstico gráfico ya lee la parada del motor activo. Antes de la corrección, el Atlas nativo mostraba `null` para la parada en el informe aunque la visita y la URL conservaran Almenara o el Circo. La suite comprueba ahora ese valor en el plano, en el Atlas detallado, en modo seguro y en el Atlas compatible. [Corrección y prueba](https://github.com/mudanzasalegre/saguntum/commit/eac95c70921d44e585bdf42155c92bc7ffea9481)

Se cotejaron los 1.659 archivos de aplicación y el manifiesto incluido en el paquete con el checkout fuente. El TAR expandido deja 782.336 bytes frente al límite de referencia de 256 MiB documentado para este proyecto. El tamaño registrado en la tabla procede de la respuesta de Sites al aceptar el paquete de v56. El servicio no devuelve un campo con el máximo general vigente.

### Pruebas y comprobación pública

- El candidato histórico probado en `1e898a1f` y GitHub `0f720ae2` compartían el árbol `dist/` `0f9f437085b93e50dd7ef1c1a0cc668a9effacee`. La corrección del diagnóstico cambió dicho árbol y motivó una ejecución nueva. [CI anterior · seis escenarios](https://github.com/mudanzasalegre/saguntum/actions/runs/46259851380)
- El commit publicado pasó la comprobación de sintaxis, las tres suites de política, integración y sesión, el control de tamaño y los seis escenarios de navegador. El workflow utilizó Ubuntu 24.04, Playwright 1.51.1, Chromium y SwiftShader con `SAGUNTUM_GPU_SMOKE=1`. Los seis escenarios también pasaron en la previsualización. [CI del código publicado](https://github.com/mudanzasalegre/saguntum/actions/runs/46261832522/job/141343035612)
- Se verificaron el inventario de 33 lugares y las cámaras de 543 paradas. La comprobación de recursos cubrió 237 módulos, 719 importaciones, 780 JSON, 542 imágenes y las referencias de teselas, relieves, edificios y red territorial. En el origen público, 18 respuestas HTTP 200 coincidieron byte a byte con el código fuente, incluidos los diez módulos y estilos revisados, la portada y las guías del Castillo, el Circo y la Plaza del Fórum.

- En producción, WPE WebKit 26.0 sobre Debian 13 con perfil de iPhone 13 abrió el plano histórico del Circo y dibujó 2.954.057 triángulos en Almenara. En ambas rutas, el diagnóstico identificó la versión 56, el lugar y la parada. Un ensayo local del Castillo con WPE había cerrado la página antes de obtener una medición. En local sí se verificó la recuperación al plano con la GPU bloqueada.
- En la URL pública pasaron los seis escenarios de Chromium. Con la GPU bloqueada se conservaron las paradas de Almenara y del Circo histórico, y Android pudo abrir directamente su plano. En los tres casos 3D se midieron 2.954.069 triángulos en el iPhone emulado (detallado), 3.625.331 en el iPad horizontal (seguro) y 598.021 en el Pixel 7 (compatible). La ronda aprobada registró cero excepciones de aplicación. Una ronda concurrente inicial había agotado 240 s en el iPhone. La repetición en solitario usó el mismo código, las mismas rutas y el mismo límite.
- Una visita pública desde el plano del Circo abrió el catálogo en su orden original (17 lugares en Sagunto, nueve en el Puerto y siete en costa y paisajes). Desde el plano se abrió el Atlas compatible, después el Simulador y, mediante el enlace de visita, de nuevo el Atlas detallado. Las tres vistas 3D conservaron la parada y la capa histórica. Al regreso, el Atlas dibujó 3.316.395 triángulos y el diagnóstico abierto desde Capas mostró `circo/circo-historica`. La primera prueba concurrente había agotado 200 s al esperar ese último render. El recorrido completo en solitario pasó sin errores de página ni respuestas HTTP fallidas del origen. [Evidencia pública y medidas de las pruebas](../research/validation-v56/production-qa.json)

Quedan pendientes Safari en equipos Apple, iPhone, iPad y Android físicos, el rendimiento sostenido y el consumo real de memoria en sus GPU. [Guía técnica de renderizado](ATLAS_MOBILE_3D.md)

## Versión 55 · Corrección documentada de Almenara y su ladera

El 27 de noviembre de 2026 se publicó la revisión de las cinco zonas señaladas por el usuario, en el Site original y conservando su acceso público. El despliegue `appgdep_6b0972a6ac4081918c902a04c2e5ead6` terminó con estado `succeeded`.

| Evidencia | Valor |
| --- | --- |
| Fuente publicada en Sites | `7c6bcb69c8e5b897fc593756f602288e81403dc5` |
| Árbol Git de la aplicación `dist/` | `f53572e9858bf44a31aec22bb10022bad923f685` |
| Archivo registrado por Sites | 1656 archivos, 267622400 bytes |
| Huella del contenido registrado | `sha256:47661469317422e210303d21a2449c94b9215c1cbf8f758a84bc1fb9d453d08e` |

[Almenara publicada](https://saguntum-atlas-3d.monmode.chatgpt.site/#castle/almenara) · [Crujías y adarve](https://saguntum-atlas-3d.monmode.chatgpt.site/#castle/almenara-bateria) · [Restos de depósitos](https://saguntum-atlas-3d.monmode.chatgpt.site/#castle/almenara-aljibes) · [Defensas de la ladera](https://saguntum-atlas-3d.monmode.chatgpt.site/#castle/almenara-baluarte) · [Investigación](../research/validation-v55/east-evidence.md) · [Validación](../research/validation-v55/README.md)

Se sustituyen los dos bloques largos por crujías abiertas, con fachadas perforadas, niveles distintos, adarve y escalera longitudinal. Las tres ruinas interiores tienen formas diferenciadas y fragmentarias. La torre circular queda unida a la cortina y muestra el pequeño arco exterior tapiado. El edificio genérico de unos once metros desaparece: su huella alberga ahora la cámara baja y abierta del nido de ametralladora próximo a Daoiz. La muralla oriental de Tres Castellets incorpora unos 205,7 m de trazados conservados y mantiene sus dos huecos actuales.

Las cimentaciones y el pequeño acceso del nido se ajustan a la malla final. Tres senderos próximos se adaptan localmente al suelo en Atlas y Simulador, conservando trazados y etiquetas de acceso. La guía añade seis fuentes y alcanza 42; se mantienen 22 paradas, siete recintos, los 33 lugares y la numeración global. Las asociaciones inciertas de las ruinas con el inventario de cisternas y las cotas aproximadas permanecen explícitas.

El manifiesto reúne ocho informes aprobados y ningún hash obsoleto: 763 comprobaciones comunes y 24 específicas, 182 mallas coincidentes entre Atlas y Simulador, 48 encuadres normales y diez cercanos, nueve escenarios de plano y contacto de los senderos comprobado mediante 37.160 muestras del Atlas y 31.020 del Simulador. Las vistas CPU general, naranja y amarilla se regeneraron tras las últimas correcciones; los otros 16 renders conservan su procedencia anterior aprobada.

La revisión pública comprobó los textos nuevos, las fuentes, el plano ampliado, el orden de las 22 paradas y el recorrido Atlas → Simulador → Atlas manteniendo la parada 14. El navegador de comprobación carece de WebGL2; se verificó la alternativa 2D y no se atribuyen pruebas de GPU ni mediciones de rendimiento. [Registro público](../research/validation-v55/production-qa.json) · [Manifiesto](../research/validation-v55/validation-manifest.json)


## Versión 54 · Recinto oriental de Almenara

El 27 de noviembre de 2026 se publicó la ampliación de la Plaza de Almenara y sus laderas en el Site original, conservando el acceso público. El despliegue `appgdep_6b095efb3830819183604531f3de27bb` terminó con estado `succeeded`.

| Evidencia | Valor |
| --- | --- |
| Fuente publicada en Sites | `5a3c3d935f4d15d85496f25d7e4495aac0679528` |
| Árbol Git de la aplicación `dist/` | `078d8c01ab2494df3b2bda3a074e018859bd371f` |
| Archivo registrado por Sites | 1651 archivos, 267530240 bytes |
| Huella del contenido registrado | `sha256:9696a247347e05ea80473a12c62664e644532f19db83559d94c0d998350cbfaf` |

[Almenara publicada](https://saguntum-atlas-3d.monmode.chatgpt.site/#castle/almenara) · [Batería norte](https://saguntum-atlas-3d.monmode.chatgpt.site/#castle/almenara-bateria) · [Aljibes](https://saguntum-atlas-3d.monmode.chatgpt.site/#castle/almenara-aljibes) · [Baluarte](https://saguntum-atlas-3d.monmode.chatgpt.site/#castle/almenara-baluarte) · [Dependencias](https://saguntum-atlas-3d.monmode.chatgpt.site/#castle/almenara-dependencias) · [Investigación](../research/validation-v54/east-evidence.md) · [Validación](../research/validation-v54/README.md)

El modelo incorpora cuatro plataformas, cuatro ruinas con interiores diferenciados, ocho trazas, tres áreas de roca y una proyección semicircular adosada. Las defensas norte y nordeste distinguen merlones perforados, escalera, adarve y troneras anchas; el flanco sur conserva la silueta quebrada sobre roca. Los depósitos tienen fondo, revestimiento y coronación continua. El suelo interior y las conexiones con la puerta se ajustaron para suprimir montículos y cruces con muros sin aplanar las laderas exteriores.

Se añadieron las paradas **12–15**: batería norte, depósitos de agua, baluarte y dependencias. El Castillo tiene **22 paradas**, siete recintos y 36 fuentes en su guía. Se mantienen los **33 lugares** y su orden Sagunto/Puerto/resto; los 32 registros ajenos al Castillo conservan sus contenidos. El plano oriental usa una escala de 50 m y dispone de acercamientos específicos para Almenara y las cuatro nuevas paradas.

La validación aprueba 672 comprobaciones del constructor real; Atlas y Simulador tienen registro idéntico, sin diferencias geométricas. Se revisaron 219 muestras de los caminos por constructor, 207 del paso de Almenara, 48 poses normales, diez cercanas y nueve escenarios del plano. Las cuatro vistas CPU finales usan las 160 mallas y 200.785 triángulos del Castillo exportados de la aplicación; muestran el fondo del aljibe y la coronación corregida. La revisión pública comprobó las cuatro nuevas paradas, su acceso desde el plano y la ida y vuelta Atlas → Simulador → Atlas. El navegador de revisión no dispone de WebGL 2; no se atribuye una prueba gráfica GPU ni de rendimiento a esta comprobación. [Registro público](../research/validation-v54/production-qa.json)

Las huellas siguen la cartografía y la ortofoto PNOA, contrastadas con fotografías, el Plan Director, el inventario de cisternas y documentación militar. Las alturas relativas, los acabados y la asignación funcional de varias ruinas siguen expresamente interpretados. No se reconstruye como conocido un palacio hipotético ni se convierten en obras ejecutadas todas las propuestas de los planos históricos.

El paquete local tiene 267540480 bytes expandidos, con 894976 bytes de margen frente a 256 MiB. La publicación conserva el mismo modelo en Atlas y Simulador.

## Versión 53 · Puerta y circo romano completo

El 27 de noviembre de 2026 se publicó la capa histórica del Circo Romano en el Site original, conservando su acceso público. El despliegue `appgdep_6b0950a076708191bfd3d258a6e91fe2` terminó con estado `succeeded`.

| Evidencia | Valor |
| --- | --- |
| Fuente publicada en Sites | `3d3d523247d827acbec8b0debc333a1a85114019` |
| Árbol Git de la aplicación `dist/` | `04503fd37e06c5e0681d71a3d7e759ef81185a2d` |
| Archivo registrado por Sites | 1646 archivos, 267438080 bytes |
| Huella del contenido registrado | `sha256:5970c1300dcf81f794fff0c62a71501825576db6619bb67142a42218cf28c35a` |

[Circo completo publicado](https://saguntum-atlas-3d.monmode.chatgpt.site/#circo/circo-historica) · [Puerta actual](https://saguntum-atlas-3d.monmode.chatgpt.site/#circo/circo-conjunto) · [Circo en el Simulador](https://saguntum-atlas-3d.monmode.chatgpt.site/#simulador/circo/circo-historica) · [Investigación](../research/validation-v53/circo-evidence.md) · [Registro cartográfico](../research/validation-v53/circo-registration.md) · [Validación](../research/validation-v53/README.md)

El selector **Puerta actual / Circo completo** conserva la puerta meridional como ancla y permite retirar el contexto contemporáneo dentro de la huella histórica, manteniendo la ciudad exterior. El registro sobre la misma ortofoto ICV de 2012 de la publicación corrige la posición longitudinal del conjunto y aproxima su cabecera oriental achatada. La referencia es 273 × 70 m, con intervalo occidental de 270–290 m y una *spina* de 151 m. Los 237 m reconocibles en 1938 se explican como cimentación observada. El cierre de las carceres, las gradas y varios alzados siguen marcados como interpretación.

Se mantienen las **33 visitas**, su orden 17/9/7 y los 20 identificadores del Circo: 14 paradas actuales y seis históricas. Los planos históricos añaden la puerta 3 como referencia seleccionable. Los 32 registros restantes de los índices territoriales conservan sus contenidos. La guía reúne ocho fuentes y once hitos.

La validación cubre el encaje de la puerta y el trazado, ocho proyecciones del conjunto en cuatro tamaños de pantalla, 42 encuadres del Simulador, doce puntos transitables y tres ciclos de restauración de materiales. La máscara de 49 triángulos coexiste con los diez del Fórum; los shaders y las sombras se comprobaron con sus constructores reales en CPU. Cuatro renders CPU inspeccionan las mallas, texturas y recortes de la aplicación. El navegador de revisión no dispone de WebGL 2; la comprobación pública verificó rutas, modos, planos y fuentes, incluido el paso Atlas → Simulador → Atlas y el funcionamiento del modo sin GPU. No se atribuyen mediciones de rendimiento gráfico a esta revisión. [Registro público](../research/validation-v53/production-qa.json)

El paquete local final tiene 267448320 bytes expandidos y 987136 bytes de margen frente a 256 MiB. Se compactaron siete JSON sin alterar sus valores, números, claves ni cadenas; el ahorro de 927.128 bytes está documentado en el [registro de equivalencia](../research/validation-v53/distribution-json-equivalence.json).

## Versión 52 · Plaza del Fórum y parque arqueológico

El 27 de noviembre de 2026 se publicó la nueva visita a la Plaza del Fórum en el Site original, conservando su acceso público. El despliegue `appgdep_6b093f776fac8191a0256e4585f596a3` terminó con estado `succeeded`.

| Evidencia | Valor |
| --- | --- |
| Fuente publicada en Sites | `7c798336b46556233de8117492be11fed15b14ab` |
| Árbol Git de la aplicación `dist/` | `c1a55e7005b9efa6933da74749010ed6c7a2b7fb` |
| Archivo registrado por Sites | 1645 archivos, 268400640 bytes |
| Huella del contenido registrado | `sha256:a8a9601ed4672d60c95de5d756de33ea26b99b90b843b6f15aec72ac6c443d30` |

[Plaza del Fórum publicada](https://saguntum-atlas-3d.monmode.chatgpt.site/#forum-plaza) · [Accesos en el Simulador](https://saguntum-atlas-3d.monmode.chatgpt.site/#simulador/forum-plaza/forum-plaza-accesos) · [Investigación histórica](../research/forum-plaza-history.md) · [Registro cartográfico](../research/forum-plaza-layout.md) · [Validación reproducible](../research/validation-v52/README.md)

La Plaza del Fórum es la visita **12**, después de la Puerta del Circo. El catálogo contiene **33 lugares: Sagunto 1–17, Puerto 18–26 y costa y paisajes 27–33**. La nueva guía reúne diez paradas, cuatro lecturas, trece fuentes y once hitos cronológicos. Se conserva el contenido de las otras 32 visitas y sus encuadres territoriales.

El modelo sigue el contorno cóncavo del parque, las medianeras conservadas, el depósito circular, los restos bajos del recinto porticado, los paseos entre cotas, los jardines verticales y el entorno urbano. La excavación permanente deja libres los entrantes ocupados por edificios. Se preparó la cota de calle antes de retirar el terreno del parque para evitar que la malla gruesa hundiera las aceras; los pisos propios sustentan la cámara y el recorrido a pie. La contención exterior cierra los encuentros bajo las calles y su retorno sur. La identificación del edificio como segundo foro y las funciones discutidas de estructuras posteriores permanecen marcadas como hipótesis.

Se comprobaron 22 encuadres en dos proporciones de pantalla, los mapas de las diez paradas y 18 puntos de circulación en rampas, escaleras y galería mediante el adaptador real del Simulador. Las cinco vistas CPU finales inspeccionan la geometría, el contexto y las texturas exportados de la aplicación. El navegador de comprobación no dispone de WebGL 2: la revisión pública verificó el catálogo, el plano, la selección de paradas y el cambio Atlas → Simulador → Atlas conservando la parada. No se atribuye a esta revisión una prueba gráfica GPU o de rendimiento. [Registro de publicación](../research/validation-v52/production-qa.json)

El primer paquete excedió el límite de TAR expandido de Sites y no creó una versión. Se eliminaron exclusivamente espacios externos a las cadenas en los JSON de esta ampliación: se ahorraron 280399 bytes y se comprobó la igualdad de todos sus valores. El paquete local definitivo ocupa 268410880 bytes expandido, con 24576 bytes de margen respecto de 256 MiB; una ampliación posterior deberá revisar ese presupuesto. Los datos y la geometría de los renders son equivalentes a los compactados, según el [registro de hashes y equivalencia](../research/validation-v52/distribution-json-equivalence.json).

## Versión 51 · Foro y Puerta de Almenara

El 26 de noviembre de 2026 se recuperó y completó la revisión interrumpida del Foro y la Puerta de Almenara. La versión 51 quedó publicada en el Site original, conservando su acceso público. El despliegue `appgdep_6b08a7d8a1848191aaca82f2f08cbb4d` terminó con estado `succeeded`.

| Evidencia | Valor |
| --- | --- |
| Fuente publicada en Sites | `6a32c4395e716f92c30ebb0628c6e7c3204c5cae` |
| Árbol Git de la aplicación `dist/` | `dc11afa6ecb4696e32b3823903837d9545a05be9` |
| Archivo registrado por Sites | 1635 archivos, 267939840 bytes |
| Huella del contenido registrado | `sha256:21e1553e7d99ecf3361ff244064d3d7001ee5969ca764f778b2081fb227bbb77` |

[Foro publicado](https://saguntum-atlas-3d.monmode.chatgpt.site/#castle/foro) · [Puerta de Almenara](https://saguntum-atlas-3d.monmode.chatgpt.site/#castle/puerta-almenara) · [Almenara en el Simulador](https://saguntum-atlas-3d.monmode.chatgpt.site/#simulador/castle/puerta-almenara) · [Evidencia del Foro](../research/validation-v51/foro-evidence.md) · [Evidencia de Almenara](../research/validation-v51/almenara-evidence.md)

El Foro distingue los restos conservados del templo de su restitución arqueológica, los niveles excavados de la basílica, el rellano elevado de la curia y sus piezas dispersas. Almenara separa el frontis alto con arco apuntado y dos óculos trilobulados del cuerpo posterior bajo, con bóveda, arco rebajado y tres aberturas. Se ajustaron los dos tramos de muralla contiguos para recuperar la silueta documentada, los aparejos de ladrillo y piedra, las bases ataludadas, la escalera lateral y el paso. Se eliminaron las caras coincidentes de la curia y se cerró la terraza posterior de la puerta.

Las validaciones aprobaron 50 comprobaciones de geometría y terreno, 16 del constructor real del Simulador y 56 de la guía. La guía enlaza 35 fuentes y 72 hechos. Se contrastaron 40 poses en dos relaciones de aspecto, los 116 lotes de Atlas y Simulador, y 207 muestras de apoyo y colisión del paso con el MDT original. Se mantienen los 32 lugares, las 18 paradas del Castillo, los siete recintos y los datos de las otras 31 visitas. Las tres vistas CPU finales corresponden a la curia y a las dos caras de Almenara; sus huellas coinciden con el código publicado. [Validación reproducible](../research/validation-v51/README.md)

En la URL pública se verificaron los textos nuevos de Almenara y el Foro, sus enlaces directos y el cambio Atlas → Simulador → Atlas conservando la parada elegida. El navegador de comprobación no dispone de WebGL 2: se verificaron la interfaz, el plano y la documentación; no se atribuyen capturas GPU ni mediciones de FPS a esta revisión. Las cotas y detalles sin levantamiento métrico siguen marcados como interpretativos. [Registro público](../research/validation-v51/production-qa.json)


## Versión 50 · Castillo, recintos y entorno

El 26 de noviembre de 2026 se publicó la revisión documentada del Castillo de Sagunto, su relieve local y las 18 paradas de la visita. El despliegue `appgdep_6b087aaeba988191a5bde54516fbec63` terminó con estado `succeeded` en el Site original, conservando su acceso público.

| Evidencia | Valor |
| --- | --- |
| Fuente publicada en Sites | `f765f4a96948d6c045813b5f94adab39e2782f07` |
| Árbol Git de la aplicación `dist/` | `b0218207c2bdafcc2837a87738e56615d8441f21` |
| Archivo registrado por Sites | 1633 archivos, 267868160 bytes |
| Huella del contenido registrado | `sha256:28081bcf04e315f2696ff836dec8723b07ce0b36967f83f3c3f3714105ddaf49` |

[Castillo publicado](https://saguntum-atlas-3d.monmode.chatgpt.site/#castle) · [Ciudadela en el Atlas](https://saguntum-atlas-3d.monmode.chatgpt.site/#castle/ciudadela) · [La misma parada en el Simulador](https://saguntum-atlas-3d.monmode.chatgpt.site/#simulador/castle/ciudadela) · [Investigación](../research/castle-history.md) · [Memoria del modelo](../research/castle-model.md)

Las murallas distinguen fábricas, remates deteriorados y tramos con parapetos, adarves y merlones apoyados en las fotografías. Se incorporan aspilleras físicas, la torre telegráfica de Ciudadela y cubiertas inclinadas en tres grupos de edificios. El foro recibe una terraza de tierra y grava sobre una corrección local del relieve, preservando las excavaciones del templo y la basílica. Atlas y Simulador comparten la arquitectura, la acomodación del terreno y las superficies de caminos y escalones. Se mantienen las 32 visitas, el número 15 del Castillo, sus 18 identificadores y los siete grupos de recintos.

La geometría aprobó 50 comprobaciones: 25.315 triángulos de suelo examinados, 27 rayos de pasos, dos óculos y 167 aspilleras abiertos. La guía aprobó 53 comprobaciones y enlaza 29 fuentes, 72 hechos y 15 hitos. Se verificaron 40 poses mediante el cálculo real de cámaras, los 107 lotes del adaptador del Simulador, el ajuste local de la terraza y las máscaras de caminos y colisiones. Se revisaron seis renders CPU del modelo efectivo y se registraron las huellas de fuentes e imágenes. [Evidencias y reproducción](../research/validation-v50/README.md)

En la URL pública se comprobaron la portada territorial, las fuentes, la ocultación y reapertura del panel, el inicio de la visita, el plano con las 18 paradas y el enlace Atlas → Simulador → Atlas conservando Ciudadela. El navegador disponible tiene WebGL desactivado: la comprobación pública fue de interfaz y plano, sin mediciones de FPS ni validación visual GPU. El nivel de la terraza y los detalles menores siguen siendo interpretativos; no se presentan como un nuevo levantamiento arqueológico. [Registro público](../research/validation-v50/production-qa.json)

## Versión 49 · Teatro Romano y ladera

El 26 de noviembre de 2026 se publicó la revisión documentada del Teatro Romano, su entorno y las 16 paradas de la visita. El despliegue `appgdep_6b086f39ea5081919b268b9c05e89004` terminó con estado `succeeded` en el Site original.

| Evidencia | Valor |
| --- | --- |
| Fuente publicada en Sites | `7e677cfe861991e2740bc16e536e0c7867f6787c` |
| Árbol Git de la aplicación `dist/` | `3084095f9548b2101105512428cb4bcd00db0fb4` |
| Archivo registrado por Sites | 1631 archivos, 267827200 bytes |
| Huella del contenido registrado | `sha256:5524a7ee5f6f8bd08bdd2b1a461746b8c26c5a755308230eade561db2ab8bcf5` |

[Teatro Romano publicado](https://saguntum-atlas-3d.monmode.chatgpt.site/#theatre) · [Vomitorios en el Atlas](https://saguntum-atlas-3d.monmode.chatgpt.site/#theatre/teatro-vomitoria) · [La misma parada en el Simulador](https://saguntum-atlas-3d.monmode.chatgpt.site/#simulador/theatre/teatro-vomitoria) · [Investigación](../research/theatre-history.md) · [Memoria del modelo](../research/theatre-model.md)

El modelo diferencia las gradas claras de los flancos de fábrica rugosa, corrige el remate superior y rehace el cuerpo escénico con tres exedras, galerías, suelos y cubierta. La fachada posterior incorpora 14 aberturas físicas y su pasarela metálica. El entorno añade accesos, contenciones, afloramientos y 21 copas interpretadas con apoyo cartográfico. Se retiran sólo dos pinos procedurales vecinos que duplicaban esas copas. Atlas y Simulador comparten la arquitectura y conservan las 32 visitas y sus enlaces.

La geometría aprobó 146 comprobaciones, incluidos 180 rayos de aberturas y 16 muestras de cubiertas sin huecos ni caras superpuestas. La guía aprobó 286 comprobaciones y enlaza 22 fuentes, 57 hechos y 17 hitos; mantiene los 16 identificadores anteriores. Se verificaron 36 poses mediante el cálculo real de cámaras y la igualdad de los buffers arquitectónicos en el adaptador del Simulador. Los seis renders CPU de inspección conservan las huellas de las fuentes y de las imágenes. [Evidencias y reproducción](../research/validation-v49/README.md)

En la URL pública se comprobaron las 22 fuentes, la ocultación y reapertura del panel, el inicio y avance de la visita, el plano con las 16 paradas y el enlace Atlas → Simulador → Atlas conservando la parada de los vomitorios. El navegador disponible no pudo crear WebGL 2; la comprobación pública fue de interfaz y plano, y no se presentan mediciones de FPS ni validación visual GPU. [Registro público](../research/validation-v49/production-qa.json)

## Versión 48 · Santa María, interior y panel plegable

El 26 de noviembre de 2026 se publicó la revisión del entorno occidental y del Mediodía de Santa María, sus interiores y el control para ocultar y mostrar la información de las visitas. El despliegue `appgdep_6b082d51772c819199b70b81ff34c30a` terminó con estado `succeeded` en el Site original.

| Evidencia | Valor |
| --- | --- |
| Fuente publicada en Sites | `1c7be8a5fafba5118e7b4b22e3c5ba0d372574cf` |
| Árbol Git de la aplicación `dist/` | `3f3d120480d199ff9614d4171f5ff4f7df3a2090` |
| Archivo registrado por Sites | 1630 archivos, 267632640 bytes |
| Huella del contenido registrado | `sha256:dc85ddfc3cd8aedb9979b1dc378666d82fb805d9823e72e5776e582c7df53ed6` |

[Portada occidental y plaza](https://saguntum-atlas-3d.monmode.chatgpt.site/#santa-maria/santa-maria-portada-principal) · [Naves](https://saguntum-atlas-3d.monmode.chatgpt.site/#santa-maria/santa-maria-naves) · [La misma parada en el Simulador](https://saguntum-atlas-3d.monmode.chatgpt.site/#simulador/santa-maria/santa-maria-naves) · [Fuentes, decisiones y alcance](SANTA_MARIA_ENTORNO_INTERIOR.md)

La revisión incorpora las terrazas y escaleras de la Plaça dels Tarongers, el recinto de piedra y cruz del Mediodía, la fachada occidental corregida y tres vistas interiores con cubierta presente. Los paños y nervios laterales dejan de atravesar el tejado. Se retiran tapas, muros y relieves superpuestos, y Atlas y Simulador comparten un ajuste continuo de profundidad de cámara. El panel plegable conserva la parada y el punto de lectura.

La arquitectura aprobó 81 comprobaciones; la integración de Plaza Mayor y Santa María, 31. Se verificaron 36 poses de cámara después de registrar el modelo en el terreno final. El espacio público pasó 2.156 muestras de cierre de contrahuellas, 631 tramos de perímetro, 480 puntos del conector y 1.318 muestras de encuentro con las calles. El resto de pavimentos mantiene continuidad en 51.128 triángulos y 598 uniones en T. [Evidencias y renders](../research/validation-v48/README.md)

En la URL pública se comprobaron el texto y la ruta de la portada occidental, la parada de Naves, la ocultación y reapertura por teclado conservando `scrollTop=1089`, y el enlace Atlas → Simulador → Atlas manteniendo esa parada. El Simulador sirvió el mismo texto nuevo del interior. El navegador disponible no tiene WebGL 2: la comprobación pública fue de interfaz y plano; las vistas 3D se revisaron mediante las mallas reales por CPU y el diagnóstico de profundidad con Mesa/EGL. [Registro público](../research/validation-v48/production-qa.json)

## Versión 47 · Plaza Mayor y Santa María

El 26 de noviembre de 2026 se publicó la revisión documentada de los soportales del cierre sur y del entorno de Santa María. El despliegue `appgdep_6b0819a6bb6c8191914b77b67101d94e` terminó con estado `succeeded` en el Site original. La aplicación utiliza los mismos modelos y pavimentos en Atlas y Simulador, con dos visitas independientes dentro de un conjunto territorial compartido.

| Evidencia | Valor |
| --- | --- |
| Fuente publicada en Sites | `6fb4184318d00c5aa6c02ed7cdc69266bcbac962` |
| Árbol Git de la aplicación `dist/` | `be4c95e7349ed28d2856a3f98dc151a1b16d85a8` |
| Archivo registrado por Sites | 1626 archivos, 267560960 bytes |
| Huella del contenido registrado | `sha256:9547a2556ab98201572824ad0a7dc8367279c2b53a359693276ba1916b02d045` |

[Plaza Mayor publicada](https://saguntum-atlas-3d.monmode.chatgpt.site/#plaza-mayor) · [Escalinata de Santa María](https://saguntum-atlas-3d.monmode.chatgpt.site/#santa-maria/santa-maria-escalinata) · [Fuentes, decisiones y límites](PLAZA_SANTA_MARIA.md)

La revisión incorpora cuatro vanos y cinco apoyos en los números 7–8 y 9, el ajuste de las fachadas y cubiertas documentadas, una calle continua entre Plaza Mayor, Cavallers y Sagrari, el pretil de la escalinata y el cierre físico del umbral. Se retiran las ocho representaciones genéricas sustituidas por los frentes detallados. Se mantienen las 16 paradas de cada monumento, las 32 visitas globales y el recorrido territorial anterior.

Las pruebas aprobaron 34 comprobaciones de los soportales, 19 de Santa María, 15 de suelo y 30 de integración. El pavimento conjunto se revisó en 59.088 triángulos y 599 uniones en T, sin alturas incompatibles; la plaza se muestreó en 2.698 posiciones, sin huecos ni solapes interiores. Los renders de inspección se generaron con las mallas y normales efectivas de Three.js en Blender; su iluminación no representa el render del navegador.

En la URL pública se comprobaron las fuentes nuevas de Plaza Mayor, la parada y el plano de la escalinata, y el enlace de ida y vuelta al mismo destino del Simulador. El navegador de comprobación no dispone de WebGL: la inspección de interfaz fue en modo 2D y no se presentan mediciones de rendimiento GPU. [Continuidad del pavimento](../research/validation-v47/pavement-continuity-qa.json) · [Integración](../research/validation-v47/ensemble-qa.json) · [Vista final del conjunto](../research/validation-v47/plaza-cierre-sur.jpg)


## Versión 46 · Numeración territorial y recorrido guiado

El 26 de noviembre de 2026 se publicó la numeración común de las 32 visitas y el recorrido territorial con pausa, desplazamientos suaves y fundidos entre ámbitos o encuadres opuestos. El despliegue `appgdep_6b0807ee1f7881918b533db44885b1dd` terminó con estado `succeeded` en el Site original. La sincronización con GitHub incorpora también las mejoras visuales ya publicadas en Sites 45.

| Evidencia | Valor |
| --- | --- |
| Fuente publicada en Sites | `0ff907a4f1d5a3dfaa81e7d84a7052e672c14ec9` |
| Árbol Git de la aplicación `dist/` | `90e02482213aa9ca3d97b0900489fa0dba157e31` |
| Archivo registrado por Sites | 1624 archivos, 267479040 bytes |
| Huella del contenido registrado | `sha256:d50fddda196a51ca8683a38e609efe391c534f1be3f8f62c288415d277771f66` |

[Atlas publicado](https://saguntum-atlas-3d.monmode.chatgpt.site/#atlas) · [Simulador](https://saguntum-atlas-3d.monmode.chatgpt.site/#simulador) · [Comportamiento y validación](RECORRIDO_GUIADO.md)

La validación cubrió los catálogos reales del Atlas y del Simulador, 18 pruebas del motor/panel, la navegación con Three.js y OrbitControls reales y un muestreo completo de las 32 vistas en horizontal y vertical sobre el MDT. Se verificaron en navegador los grupos del catálogo y la búsqueda con número estable. El navegador disponible carecía de WebGL 2: no se atribuyen a esta revisión mediciones de FPS ni validación visual del render en hardware real.


## Base recuperada · versión 45

El 26 de noviembre de 2026 se recuperó el proyecto original de Sites, que declaraba la versión 45 como la última publicada. La fuente abierta fue `756e37ae100aa80dd08d35dee86b93281a0c7e5f`, cuyo árbol `dist/` es `878427de53e6e02c5eff1ecd04462e15f859c1ba`. GitHub seguía en la revisión documentada de la versión 44; se comprobó que su árbol `dist/` coincidía con la base `cbb24d3` de Sites antes de integrar las mejoras visuales de la 45 y el nuevo recorrido. La numeración y el recorrido se describen en [RECORRIDO_GUIADO.md](RECORRIDO_GUIADO.md).

## Versión 44 · Sobrevuelo y continuidad de las visitas

El 24 de noviembre de 2026 se publicó la revisión que conserva el monumento elegido durante el traslado de la cámara y ajusta la preparación patrimonial durante el vuelo territorial rápido en WebGPU. El despliegue `appgdep_6b05846940248191a5e1b21189c9327e` alcanzó el estado `succeeded`. La fuente de Sites `cbb24d3574d6d3786209438dce2b0431e40b01f8` y el código de GitHub `325d5be7203d72983d4af88e6f0f052060ccc684` comparten el árbol de distribución `1cdcb7e012486db9d6c33175f24ba80b1012fd43`. Sites registró 1618 archivos con huella `sha256:756e06d51ee0282691c70c010849551716bb60010df2b46c226fc0b875b52da7`. [Simulador publicado](https://saguntum-atlas-3d.monmode.chatgpt.site/#simulador) · [Comparación de los cuatro sobrevuelos](../research/streaming-v43/sobrevuelo.json) · [Prueba de las 32 visitas y los 529 enlaces](../research/streaming-v43/rutas.json)

## Versión 43 · Aproximación a los monumentos y detalle de calle

El 24 de noviembre de 2026 se publicó la nueva carga territorial en el proyecto original. El despliegue `appgdep_6b0582b619848191a7e6e7f15e4812d7` terminó con estado `succeeded`. El código de Sites `ee7dca5e47d4f5de44b4f4659e2822f89757c2fd` y el de GitHub `de37aea` tienen el mismo árbol de distribución `cadf2c1c5c62adfe7cdf226a0bc44e8ec168330a`. Sites registró 1618 archivos con huella `sha256:d081e884d5965d59cac725a0ad5ace82b819c42d07b9271ac81bebe64234e16e`. [Abrir el simulador](https://saguntum-atlas-3d.monmode.chatgpt.site/#simulador) · [Mediciones y comparaciones](../research/streaming-v43/README.md)

## Versión 42 · Simulador WebGL 2 y WebGPU

El 24 de noviembre de 2026 se publicó el simulador de doble motor en el proyecto original. La versión integra V2 y V3 y conserva la portada regional, los 32 lugares y sus enlaces. El despliegue `appgdep_6b057bacd81081919940a476a7ff666c` figura como `succeeded`. [Simulador publicado](https://saguntum-atlas-3d.monmode.chatgpt.site/#simulador) · [Arquitectura y compatibilidad](SIMULADOR_RENDER_V4.md)

| Referencia | Valor |
| --- | --- |
| Fuente de Sites | `548318f6178dbd5cfbaa00fc4bffb2affc084da7` |
| Revisión equivalente de la aplicación en GitHub | `bdca7ac2ce862fa5fd8da25d5ad584ce17a38b86` |
| Árbol Git de `dist/` en ambos repositorios | `7baa679785fbe159d983912e93e1652cc8eeda3f` |
| Archivo registrado por Sites | 1617 archivos, 267755520 bytes, `sha256:8548c316683bdfc64344817551428c8b8c4d376833e3ffbf037472966146a148` |

Sobre la URL pública, Chrome abrió la portada con el título **SAGUNTUM · Sagunto y Puerto de Sagunto**. Se compararon doce recursos servidos con la distribución local. El simulador dibujó la parada de José Romeu en WebGL 2 y la de los trípodes marítimos en WebGPU con un adaptador NVIDIA de hardware. Ambas declararon los 32 lugares y terminaron sin errores de consola o de página. [Comprobación en producción](../research/render-v4/produccion.json)

WebKit 27.2 en Windows, con emulación táctil de iPhone 13, abrió la Glorieta publicada. Al provocar la pérdida del contexto WebGL, el plano mantuvo la parada de Romeu y permitió volver a dibujarla en 3D. También se recuperó un arranque interrumpido y se completó el paso del simulador al plano, a la visita y de vuelta a 3D. La validación en Safari sobre un dispositivo Apple físico queda pendiente. [Recuperación en producción](../research/render-v4/produccion-webkit.json)

Las mediciones de dos motores, los perfiles de las pausas y las comparaciones de cámara se conservan en el repositorio. [Recorrido de tres vueltas](../research/render-v4/rendimiento.md) · [Comparativa de 60 capturas](../research/render-v4/README.md) · [Ensayo de compilación anticipada](../research/render-v4/perfil-traslado/precarga-webgl2.md)

## Versión 41 · Exploración territorial a pie y patrimonio

El 23 de noviembre de 2026, Sites publicó la versión 41 en la dirección original de SAGUNTUM. El despliegue `appgdep_6b043301be3c8191bf77e9874bea4841` alcanzó el estado `succeeded`. Se abrió primero la versión 40 del proyecto original y se verificó la igualdad de los árboles de distribución antes y después de la edición. [Simulador publicado](https://saguntum-atlas-3d.monmode.chatgpt.site/#simulador) · [Controles y alcance](EXPLORACION.md)

| Referencia | Valor |
| --- | --- |
| Commit de Sites | `d2b18cd956c6c7dfc303e1b103335088718a7218` |
| Commit de código en GitHub | `b70cf79b170a9ca2bc9c6479f1a031635119cff9` |
| Árbol Git de `dist/` en ambos repositorios | `6ff44f745dab2b5f4cdaa707611f14083c8a613e` |
| Contenido del archivo nativo de despliegue | 1.592 archivos, SHA-256 `7e68ee9036879f48b2f5e7d223d9a1f3e7a7bde90c1fd0c342442c787896214a` |

En la URL pública se contrastaron nueve recursos servidos con el código y los datos publicados en GitHub. Chrome comprobó la entrada a pie en la Plaça Major, el regreso con 0 m de desviación y el vuelo con controles reasignados hasta Puerto y Grau Vell. WebKit recuperó la parada de José Romeu de la Glorieta tras perder el contexto WebGL y volvió del plano a 3D. [Recursos publicados](../research/navegacion-v41/produccion-recursos.json) · [Recorrido en Chrome](../research/navegacion-v41/produccion-chrome.json) · [Recuperación en WebKit](../research/navegacion-v41/produccion-webkit.json)

## Versión 38 · Todos los lugares del Atlas en el simulador

El proyecto original de Sites publicó la versión 38 el 22 de noviembre de 2026. El despliegue `appgdep_6b03359912648191ad44f0f85bb8b267` alcanzó el estado `succeeded`. La revisión reúne 32 lugares y 529 paradas con enlaces compartibles entre el simulador y las visitas originales. [Simulador](https://saguntum-atlas-3d.monmode.chatgpt.site/#simulador) · [Documentación territorial](VISITAS_TERRITORIALES.md)

| Referencia | Valor |
| --- | --- |
| Commit de Sites | `3b65d446c878cc22703cd6c4fc2259448a8c2f39` |
| Commit de distribución en GitHub | `ed6eb1bc45acee0ddd7684d3e7546bf0caca7081` |
| Árbol Git de `dist/` en ambos repositorios | `7bf39e7383bef9b5b7f59baff700da8ed6dfbc48` |
| SHA-256 del contenido registrado por Sites | `cadb51f1ef4b5a2e8f71fb49753f1ab7b7faa11685be95e01a6bd0253d00e69d` |
| Archivos del paquete | 1582 |

En el sitio público se comprobaron la portada global y sus seis ámbitos, y se verificó por contenido la publicación de once archivos del simulador. La prueba de WebKit en Windows, con el perfil de un iPhone 13, recuperó la parada de José Romeu después de una pérdida de contexto y de un arranque interrumpido. [Identidad y ámbitos](../research/visitas-territoriales/produccion/portada.json) · [Integridad de recursos](../research/visitas-territoriales/produccion/recursos.json) · [Recuperación WebGL](../research/visitas-territoriales/produccion/recuperacion-webkit.json)

En Chrome sobre la URL publicada se abrieron las 529 rutas en plano y se cargó una parada tridimensional en cada uno de los 32 lugares. La prueba recorrió la búsqueda, el mapa numerado, las capas y el historial. Entró en la visita del Casino y regresó al simulador con una diferencia de cámara de 0,000 m. También cambió de parada desde el Atlas en el Palancia y abrió esa parada en el simulador. El registro de errores de página, consola y recursos quedó vacío. [Resultados en producción](../research/visitas-territoriales/produccion/chrome/rutas.json)

## Versión 37 · Glorieta móvil y render territorial

Sites publicó la versión 37 el 22 de noviembre de 2026. La distribución tiene 1.525 archivos y conserva el mismo árbol de aplicación en los dos repositorios. El despliegue público es `appgdep_6b030dcbec648191875bed1231b68144`. [Glorieta](https://saguntum-atlas-3d.monmode.chatgpt.site/#glorieta) · [Simulador](https://saguntum-atlas-3d.monmode.chatgpt.site/#simulador)

| Referencia | Valor |
| --- | --- |
| Commit de Sites | `a1b5f60157e72d479cbc2abc2fd83ac868b6a6c0` |
| Commit de la distribución en GitHub | `01ee65c100b09447dda8c70fbf1eee41d4b4ca23` |
| Árbol Git de `dist/` | `4fcdf4ac2f6e247bcbae8fb4180735ba10e1b363` |
| SHA-256 del contenido registrado por Sites | `4c428cefba4ff5649b38ef783411c82b6ec0adbdbc0d2201ba685792614fa41d` |

Las dos ortofotos originales de preparación pueden consultarse en `research/territory/originales/`. Sites sirve las variantes que el visor utiliza en cada dispositivo. En seis documentos de planos y contextos se retiraron espacios de formato y se verificó la igualdad de los datos antes de publicar. [Pruebas de la Glorieta](../research/glorieta-memoria/visita-movil.md) · [Comparación de fachadas](../research/realismo-urbano/README.md) · [Comparación de paisaje](../research/validation-v37-landscape/README.md)

En la URL pública se forzó la pérdida del contexto gráfico, se abrió el plano en la parada de José Romeu y se volvió al 3D. La prueba cubrió también la recuperación de un arranque interrumpido y el recorrido simulador → plano → visita → simulador. En la prueba de ida y vuelta en 3D se midió una diferencia de cámara de 0,000 m. Los perfiles táctiles se ejecutaron en Windows. [WebKit](../research/glorieta-memoria/produccion/webkit.json) · [Chrome](../research/glorieta-memoria/produccion/chrome.json) · [Cámara](../research/glorieta-memoria/produccion/visita/resultados.json) · [Comprobación de recursos publicados](../research/glorieta-memoria/produccion/recursos.json)

## Versión 36 · La Glorieta de Sagunto

El proyecto original publicó la Glorieta el 22 de noviembre de 2026. El despliegue `appgdep_6b0304878d988191b9b7d34893fe01a9` alcanzó el estado `succeeded`. El paquete registrado contiene 1273 archivos. [Visita publicada](https://saguntum-atlas-3d.monmode.chatgpt.site/#glorieta) · [Verificación en producción](../research/glorieta-validacion/produccion/resultados.json)

| Referencia | Valor |
| --- | --- |
| Commit de origen en Sites | `4205b8ae70c71a5e4b99eaa96a73ef9c2e0b4498` |
| Commit de implementación en GitHub | `854eba0dff3ebe47f105ccb16dc6add66543e27e` |
| Árbol Git idéntico de `dist/` | `cdf4dfec042f9ba208525d9898f07efff5a2cf32` |
| SHA-256 del archivo registrado en Sites | `eecb5334ca41273659e18d4bcf468cc041de3f7359bd483e27baec4a88c02b70` |

## Versión 35 · Acabado patrimonial del simulador

Sites publicó la versión 35 el 22 de noviembre de 2026 en el proyecto original. El despliegue `appgdep_6b02fef76c30819187908e75ab4e3193` terminó con estado `succeeded`. En producción se abrieron los soportales, se cambiaron la iluminación y el terreno y se entró en la parada del Atlas. Al volver, la diferencia de posición de cámara fue de 0,000 m. También se comprobó el enlace a Gerencia y la descarga íntegra de los módulos de escena, el worker patrimonial, los encuadres, las copas y el relieve de Sagunto. [Abrir el simulador en los soportales](https://saguntum-atlas-3d.monmode.chatgpt.site/#simulador/plaza-mayor/plaza-soportales) · [Resultado en la URL pública](../research/validation-atlas-parity/produccion.json)

| Referencia | Valor |
| --- | --- |
| Commit de origen en Sites | `eaed495ea389b2a594772dddfcf4c2abb67c0ca8` |
| Commit de implementación en GitHub | `cc21aae5dfaf157f157a0a988cde1b42eb8997a4` |
| Árbol Git idéntico de `dist/` | `0977fa265aa7963aed7e82274c90379485e96009` |
| SHA-256 del archivo registrado por Sites | `6679a248d7ce078d0420c053fd32f59633e0848cad9513a410635bc66e4a5acb` |
| Archivos en el paquete registrado | 1.260 |

## Revisión gráfica · versión 34

Sites publicó la revisión gráfica del Simulador el 22 de noviembre de 2026. El despliegue `appgdep_6b02f12722d48191a46d72049b11f1ef` terminó con estado `succeeded`. [Simulador publicado](https://saguntum-atlas-3d.monmode.chatgpt.site/#simulador) · [Comparación entre las versiones 33 y 34](../research/validation-visual/README.md)

| Referencia | Valor |
| --- | --- |
| Commit de origen en Sites | `1058c0fd7d3a9c44e9680346099837829a291257` |
| Commit de implementación en GitHub | `f56359f93021f50d4b8eb07669d320be314f95c7` |
| Árbol Git idéntico de `dist/` | `56de53b6f53d9b51e9b2b50d843180c537576495` |
| Archivo de distribución registrado por Sites, SHA-256 | `11d6c239975f06f6603ef1d640b12759e735db4f4e5dfb9337d9bb33b1c6bce9` |
| Archivos en el paquete registrado | 1.220 |

## Publicación territorial · versión 33

El 22 de noviembre de 2026, Sites publicó el [Simulador 3D](https://saguntum-atlas-3d.monmode.chatgpt.site/#simulador) en el proyecto original. El despliegue terminó con estado `succeeded`.

| Referencia | Valor |
| --- | --- |
| Commit de origen en Sites | `f03ddbec199b5d2fd77d187b6db20061316590fb` |
| Commit de implementación en GitHub | `1d364d07c512f7c996b54a82b45239b855864f2c` |
| Árbol Git idéntico de `dist/` en ambos commits | `5d42f610ccc4acd8e63f5dec478a7952d034bfeb` |
| Archivo de distribución registrado por Sites, SHA-256 | `53cdd5f90ebca057fc40a4a5dbea0f5cc19c027f94d6b3b977afde26511f0bc8` |

El paquete desplegado contiene 915 archivos, incluido el manifiesto. Las fuentes editables, recetas cartográficas y pruebas se encuentran en este repositorio. [Documentación del simulador](SIMULADOR.md)

## Copia local de Sites v32

- Proyecto Sites: `appgprj_6afeb5aaef8c8191b0062318fb3a24f1`.
- Web publicada: https://saguntum-atlas-3d.monmode.chatgpt.site
- Versión **32**, la última guardada en Sites al exportar el 22 de noviembre de 2026.
- Commit de origen `568bb3627fa6ed0c21c123e7b89a14aa50415cd7`.
- Árbol Git de origen `522ee2b27452e2c702f6f8f239f88ab3245cfe4c`.
- Se copiaron **2.233 archivos** (777.320.824 bytes). Se verificó el contenido de cada archivo contra su blob de origen. Ninguna ruta exportada coincide con las reglas de exclusión de Git.
- `dist/` contiene el código editable de la aplicación, la cartografía y los recursos, incluido Three.js r180. `research/` contiene la documentación, los scripts y las evidencias de validación que estaban en el commit.

## Ejecución y validación

Desde la raíz, sirve la aplicación con `python -m http.server 8000 --bind 127.0.0.1 --directory dist` y abre `http://127.0.0.1:8000/#atlas`. La aplicación estática funciona sin compilación ni instalación de dependencias.

En una copia temporal se ejecutaron 703 comprobaciones de distribución, 1.354 de la geometría y las cámaras costeras y 69 de los controladores de visita. Chrome abrió la portada y el enlace directo `#grau-vell/grau-sala-torre` con WebGL por software, sin errores de página, fallos HTTP ni peticiones externas.

La prueba de distribución se ejecutó con `python -X utf8 research/validation-v32/validate_static_assets.py`, Node 22 y ripgrep. Las pruebas de geometría y controladores utilizaron `three@0.180.0` y `@napi-rs/canvas@1.2.0` instalados en la copia temporal. Algunos scripts de investigación necesitan datos o herramientas externas para regenerar sus resultados.

## Antes del primer push del código

1. Revisar si el paquete contiene credenciales, tokens, claves, información privada o archivos `.env`.
2. Confirmar derechos de distribución de fotografías, cartografía y texturas.
3. Inspeccionar `package.json` y gestor de paquetes antes de inventar instrucciones de ejecución.
4. Conservar el lockfile y registrar SHA-256 del paquete exportado.
5. Conservar `dist/` porque en este proyecto contiene el código fuente de la aplicación estática. Excluir las dependencias descargadas para las pruebas locales.
6. Servir una copia limpia y comprobar rutas, componentes 3D y navegación de escenas.
7. Subir los fuentes a GitHub y anotar el SHA del commit y la versión de Sites.

La exportación se hizo localmente. El repositorio de Sites y la publicación web no recibieron cambios durante la copia.
