# San Fernando · El apoyo del peto al girar hacia el Antiquarium

En el primer tramo del giro que sube hacia el Antiquarium (**E 733270,59 / N 4395280,01**), una pieza del peto quedaba suspendida por encima de la albardilla y dejaba una rendija oscura. La sección de apoyo de la maqueta es recta; las dos piezas alrededor de la abertura volvían a consultar una curva de alturas que no coincidía con ese plano. En sus bordes interiores la diferencia era de **10 y 65 cm**, respectivamente. Son cifras del modelo, no dimensiones del muro real.

![Ubicación del giro y comparativa del peto a cámara fija en Atlas y Simulador](visita16-san-fernando-apoyo-peto-giro-visores.webp)

Las ortofotos históricas PNOA de 2015 y 2024 distinguen el giro de la banda baja y del paño largo hacia el museo. [La revisión del lienzo sur](visita16-san-fernando-lienzo-sur.md) documenta el cambio de nivel y ayuda a no confundirlo con la cubierta. El objetivo aquí es más limitado: las piezas superiores apoyan en la recta que ya dibujaba la albardilla. **No se igualan las alturas de los paños, se mantiene la abertura y no se modifica la albardilla**, el cuerpo inferior, el acceso, la cubierta ni el camino.

## Comprobaciones

- De las **57 tramos de la malla** del constructor con piezas superiores separadas, sólo cambia el apoyo de las dos de este tramo. En las dos calidades, bajan **36 vértices** de un solo lote sin desplazamiento en planta ni cambios en el número de triángulos. La diferencia máxima es de **0,65 m**; las otras **434/418 mallas** y los **1.704 registros de ruta** permanecen iguales.
- El **Atlas 3D progresivo y el Simulador** cargan la misma geometría corregida en WebGL 2. Las capturas locales con entorno reducido usan una cámara fija por visor y alternan los atributos anteriores y corregidos solo en la zona afectada. No se cambia su color.
- **San Fernando → Antiquarium → San Fernando** comprobado en el plano del Atlas ligero y en el plano del Simulador, con Chromium emulado a 375 px CSS. No es una prueba en un teléfono físico ni en Safari. No se ha actualizado la web pública.

**Fuentes:** [PNOA 2015 y 2024, ortofota histórica del IGN](https://www.ign.es/wms/pnoa-historico?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetCapabilities), sobre la misma ventana E733120–733330 / N4395245–4395370, ETRS89 / UTM 30N. Recortes y capturas propias, IGN / PNOA / SCNE, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). El [ajuste anterior de los dos empalmes de San Jorge](visita16-san-fernando-empalmes-peto.md) está en otro tramo y no se retoca.
