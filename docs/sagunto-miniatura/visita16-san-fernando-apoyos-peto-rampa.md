# San Fernando · Cuatro apoyos del peto bajo la rampa occidental

En la mitad final del [lienzo alto occidental](visita16-san-fernando-lienzo-alto-remate.md), la coronación del muro cambia de pendiente. Las piezas junto a cuatro aberturas de su peto no seguían bien esa pendiente: unas quedaban suspendidas y otras se hundían en la moldura de apoyo. Es un defecto de la malla, no una separación comprobada en el monumento. En el peor punto, la discordancia era de **49 cm**.

![Localización de las dos zonas y comparativas a cámara fija en Atlas y Simulador](visita16-san-fernando-apoyos-peto-rampa-visores.webp)

Las ortofotos PNOA 2015 y 2024 permiten distinguir el lienzo de la rampa, que queda detrás y a otra altura. La [ficha de la rampa y el adarve](visita16-san-fernando-rampa-adarve.md) los documenta por separado. La corrección no suaviza el perfil largo ni copia una altura de la foto: cada pieza se apoya en la cara recta de la albardilla de **su propio tramo**. Se mantiene la forma en planta de las cuatro aberturas y el resto del paño. No se toca la fábrica baja, la rampa, el itinerario, la puerta verde ni la cubierta.

| Zona aproximada, ETRS89 / UTM 30N | Discordancia en los dos bordes de cada abertura, antes |
| --- | --- |
| A · E733152–733154, N4395329 | 45 y 49 cm por encima / 27 y 22 cm por debajo |
| B · E733164–733166, N4395329 | 24 y 25 cm por debajo / 17 y 19 cm por encima |

En los ocho bordes probados, después del ajuste la base del peto coincide con el plano de apoyo modelado. Los valores no dan cotas de obra ni el ancho real de las aberturas.

## Comprobaciones

- De 57 tramos de generación de aberturas auditados, sólo cambian los cuatro descritos. En ambos detalles cambian de altura 288 vértices almacenados de dos lotes, sin desplazamiento en planta ni cambios en la triangulación. Los otros **433/417 lotes** y **1.704 registros de ruta** se conservan.
- El Atlas progresivo y el Simulador 3D cargan las dos mallas corregidas en WebGL 2. La comparación alterna sólo los atributos de sus piezas afectadas, con la misma cámara en cada visor. No se repinta la fábrica.
- Comprobadas las paradas Puerta de San Fernando y San Fernando, ida y vuelta, en el plano del Atlas ligero y del Simulador, con Chromium emulado a 375 px CSS. No equivale a una prueba en Safari ni en un iPhone físico. La web pública sigue sin cambios.

Fuentes cartográficas: [PNOA 2015 y 2024, ortofoto histórica del IGN](https://www.ign.es/wms/pnoa-historico?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetCapabilities), sobre la misma ventana E733110–733200 / N4395295–4395370. Recortes y capturas propias. Crédito IGN / PNOA / SCNE, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). No se utiliza la sombra para medir la altura de los huecos.
