# SAGUNTUM · Atlas vivo

## Paisajes a escala de calle

En **Paisajes** puedes elegir una parada con las flechas o con el selector de la ficha. **Vista general** vuelve a la región. Las imágenes de este cuaderno son capturas del Atlas. Los enlaces abren las visitas desde la dirección original.

### De Almardà al paseo de Casablanca

| [Pasarela de Almardà](https://saguntum-atlas-3d.monmode.chatgpt.site/#dunas-almarda/pasarela) | [Microrreserva en Almenara](https://saguntum-atlas-3d.monmode.chatgpt.site/#dunas-almarda/microrreserva) |
| --- | --- |
| ![Tablones en curva entre la vegetación de la duna](pasarela.jpg) | ![Pasarela alta hacia el acceso del paseo](microrreserva.jpg) |

En [Vegetación de la duna](https://saguntum-atlas-3d.monmode.chatgpt.site/#dunas-almarda/barron) se ven las diferencias de porte entre barrón, grama y matas bajas. La distribución se apoya en [cinco recortes de ortofoto](../../../research/regional-buildings/dune_cover.py). El [Ayuntamiento de Sagunto](https://aytosagunto.es/es/actualidad/la-colla-verda-despide-el-2023-con-una-plantacion-dunar-en-la-playa-de-almarda/) describe las plantaciones dunares. Cada mata es una interpretación. El visor no asigna especies a ubicaciones individuales.

Las cuatro pasarelas cartografiadas conservan su itinerario. Los tablones siguen la pendiente y los accesos complementarios incorporan estacas, cuerdas, pérgolas y alumbrado. El [paseo de Casablanca](https://saguntum-atlas-3d.monmode.chatgpt.site/#dunas-almarda/casablanca) está en Almenara, al norte de Sagunto. El suelo del mirador sirve de referencia a la cámara de ambos visores. El [recorrido de costa](../recorrido-costa.md) distingue lo observado en las panorámicas antiguas de lo contrastado con imágenes aéreas.

![Mirador, paseo y escollera de Casablanca](casablanca.jpg)

### Dos desembocaduras diferentes

| [Gola de Quartell](https://saguntum-atlas-3d.monmode.chatgpt.site/#dunas-almarda/quartell) | [Gola de Queralt](https://saguntum-atlas-3d.monmode.chatgpt.site/#dunas-almarda/queralt) |
| --- | --- |
| ![Compuertas frente al carrer del Teuladí](quartell.jpg) | ![Caseta, pasarela peatonal y desembocadura de Queralt](queralt.jpg) |

En Quartell se distinguen los dos mecanismos de elevación, los tramos de escalera y la pasarela de mantenimiento. En Queralt la caseta mira a la calle Moncofa al otro lado del agua. Desde el paseo se ve la pérgola curva del jardín. En el Simulador se pueden abrir directamente [Quartell](https://saguntum-atlas-3d.monmode.chatgpt.site/#simulador/dunas-almarda/quartell) y [Queralt](https://saguntum-atlas-3d.monmode.chatgpt.site/#simulador/dunas-almarda/queralt). Las medidas de las carpinterías, las alturas, los tonos, las barandillas y las luminarias son aproximaciones. Las fachadas de Moncofa siguen las parcelas de la Dirección General del Catastro.

Las orillas se han trazado a mano en la [ortofoto ICV de 2025](https://terramapas.icv.gva.es/0202_2025PVAL0015?SERVICE=WMS&REQUEST=GetCapabilities) y en [PNOA Máxima Actualidad del IGN](https://www.ign.es/wms-inspire/pnoa-ma?SERVICE=WMS&REQUEST=GetCapabilities) hacia el interior. El [registro de secciones](../../../research/regional-buildings/golas.py) recoge el ámbito, la resolución y la huella de cada recorte. La línea de mar sigue la base de OpenStreetMap. Los perfiles de playa cambian y las fotos no acreditan el estado posterior a las obras de 2026.

La superficie dibujada en cada tramo es de 2.248 m² en Quartell y 1.475 m² en Queralt en la proyección ETRS89 / UTM 30N. La cota del agua y la profundidad solo sirven para representar el canal. El recorte de cada triángulo se limita al interior de sus orillas. El modelo de elevaciones, la red de itinerarios y los permisos de paso conservan sus datos.

En el Simulador se eliminaron solapes de aceras, bordillos y asfalto que caían dentro del cauce. La [comprobación geográfica](../../../research/regional-buildings/check_golas.py) lee los datos distribuidos con el Atlas y el Simulador. La [prueba de las dos mallas](../../../research/test-coastal-location.mjs) comprueba la cobertura de agua, el ajuste del tablero, los seis alzados de Moncofa, las cámaras a pie y la conservación del detalle cercano en el móvil.
