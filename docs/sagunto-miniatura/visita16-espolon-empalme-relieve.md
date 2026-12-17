# Espolón · El terreno del empalme norte en el Atlas y el Simulador

En la banda interior del retorno norte del Espolón se sumaban dos subidas de terreno en el Simulador: la de la plataforma alta y la del apoyo junto al quiebro. Las dos se calculaban desde el terreno sin corregir. En el Atlas, la segunda ya partía de la primera. El cambio hace que el Simulador use el mismo orden para ese apoyo, en lugar de sumar dos veces parte del desnivel. No amplía la zona de actuación ni mueve la fábrica, el borde de la plataforma o el recorrido.

![El mismo encuadre del Simulador y el contraste de cotas con el Atlas](visita16-espolon-empalme-relieve-visores.webp)

## Una diferencia del modelo, no una cota nueva del castillo

En **E733003,66 / N4395454,21**, la base que recibe el Simulador da **157,31 m**. La malla de correcciones le suma **5,05 m** de plataforma y **2,50 m** de apoyo. En la aplicación secuencial de las dos correcciones, la primera ya llega a **162,63 m** y el apoyo no vuelve a elevar esa misma posición. Las cotas del terreno dibujado se comprueban aparte: la interpolación de sus triángulos no devuelve siempre el mismo valor que la función de alturas.

Los vuelos [ICV 2021](https://dadesobertes.gva.es/dataset/ortofoto-de-2021-de-la-comunitat-valenciana-en-rgbi-y-de-25-cm-de-resolucion), [ICV 2023](https://dadesobertes.gva.es/dataset/ortofoto-de-2023-de-la-comunitat-valenciana-en-rgbi-y-de-25-cm-de-resolucion) y [verdadera 2025](https://datos.gob.es/es/catalogo/a10002983-ortofoto-de-2025-de-la-provincia-de-valencia-en-rgbi-y-de-15-cm-de-resolucion) separan el retorno, la franja interior y el tramo bajo de la cortina vecina. La [foto tomada desde la plaza en julio de 2014](https://commons.wikimedia.org/wiki/File:Castell_de_Sagunt_Placa_del_dos_de_maig_02.jpg) permite distinguir el borde liso inmediato y la cortina almenada más al este. No fija la altura de ese suelo. Los [perfiles del quiebro](visita16-espolon-quiebro-norte.md) y el [apoyo ya corregido](visita16-espolon-soporte-norte.md) siguen siendo las referencias del terreno. Aquí no se prolonga el apoyo ni se cambia el muro para ajustar máximos del MDS.

## Comprobaciones

Sobre 360 sondas del Simulador, cambian 41 cotas de terreno y se conservan los impactos de toda la geometría patrimonial muestreada, incluida la grava y los caminos del recinto. En las nueve posiciones del núcleo comparadas con el Atlas, la diferencia cuadrática media baja de **1,27 m a 0,33 m**. En E733004,33 / N4395454,00 el terreno dibujado pasa de **164,55 a 162,69 m**, frente a **162,79 m** en el Atlas. La corrección no intenta eliminar todas las diferencias de resolución de las dos mallas.

Se comprobó el Simulador con dos cámaras iguales antes y después; se elimina el pico artificial junto al muro, no se alisa el retorno. Los dos planos de visita cargan a 375 px. El Atlas 3D progresivo emulado conserva los enlaces de Ciudadela a Dos de Mayo y vuelta, sin errores ni desbordamiento horizontal. No se ha comprobado en un teléfono físico.

Coordenadas ETRS89 / UTM 30N. El gráfico es una comprobación del modelo y no un levantamiento. Fuentes públicas ICV / IGN-CNIG / SCNE, CC BY 4.0. No se actualiza el Site público.
