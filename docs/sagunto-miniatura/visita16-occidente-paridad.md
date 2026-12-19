# Castillo · diferencia de relieve del Atlas clásico en móvil

Base exacta 7fd73850738d5f4f5fc3db2d704231324535cd5b. Seis transectos occidentales, 15 sondas por transecto y construcción. Comparación nueva con Atlas clásico de escritorio y perfil clásico móvil, frente al constructor territorial local que comparten Atlas progresivo y Simulador. No añadir ni corregir rasantes físicas a partir de este control.

[Dos cortes con las superficies del modelo](visita16-occidente-paridad-cpu.webp).

En los **89 puntos** con capa local de suelo en las tres construcciones, coincide el tipo de la primera superficie vertical (lote de fábrica, grava o terreno). El punto restante queda al sur del límite de la malla patrimonial local territorial; no se reemplaza ese dato por cero ni se interpreta como agujero en el visor. No se observa una desaparición de paño en el corte, pero en el retorno sur sí cambia la altura digital que se dibuja.

| Ancla (ETRS89 / UTM 30N) | Máximo absoluto de altura en escritorio vs. territorial | Máximo absoluto en clásico móvil vs. territorial |
| --- | ---: | ---: |
| E732996 / N4395452, apoyo norte del Espolón | 0,301 m (terreno) | 0,325 m (terreno) |
| E733021 / N4395446, retorno norte | 0,083 m (terreno) | 0,088 m (terreno) |
| E733092 / N4395401, antes del foso | 0,415 m (fábrica) | 0,250 m (terreno) |
| E733102 / N4395398, cortina norte de Ciudadela (53) | 0,709 m (terreno) | 0,606 m (fábrica) |
| E732991 / N4395408, retorno sur de Dos de Mayo (91) | 0,222 m (grava) | **1,060 m (fábrica)** |
| E733084 / N4395379, franja sur de Ciudadela | 0,341 m (grava) | 0,540 m (terreno) |

El máximo de 1,060 m cae en **E732990,684 / N4395409,975** (t = −2, hacia dentro, en el corte de coordenadas común). El lote superior es muralla exterior en los tres casos: **163,130 m territorial, 163,078 m clásico de escritorio, 162,070 m clásico móvil**. El relieve, medido por separado mediante intersección con el terreno real de cada construcción, da **157,731 / 157,425 / 156,984 m**. La malla de terreno previa a las correcciones locales, que en ese punto utiliza el constructor arquitectónico clásico, da 157,303 escritorio y 156,743 móvil. Así, la diferencia del móvil no es un paño oculto por el suelo: la propia fábrica visible local se genera más baja.

## Alcance del control

- La posición cartesiana se unificó con la transformación del terreno territorial. Constructor original de terreno clásico y cadena de correcciones oeste de 7fd7385, más constructor nativo y relieve patrimonial territorial. La sonda cruza posiciones idénticas; no es una comparación de color, luz o textura. Mismas opciones base de la app (paso exterior 14 m escritorio y 24 m móvil, extendFineGridWest condicionado a phoneCoreMinX = −413). No se montaron otras visitas, fachadas/vegetación/cielo ni WebKit. En el oeste no se aplican recortes de cimientos de esas otras visitas; la propia altura de monumentos se construye con el terreno equivalente (no copiar a la puerta cubierta o a otros sectores).
- El punto R = E732990,684 cae alrededor de x=−466 en el marco local del Atlas clásico. El inicio de refinamiento fijo −413 no alcanza ese punto. El resultado no es una medición de campo, una prueba de colisión ni una prueba en Safari físico. [Controles del ensayo local](visita16-occidente-paridad-cpu.json). No se abren accesos ni se modifica el Site.

## Qué causa el escalón digital y cómo probar una mejora

Se modificó **sólo en el constructor aislado** la extensión de rejilla fina móvil de −413 a −470. El mismo lote pasa de 162,070 a 163,170 m, frente a los 163,130 m territoriales. No se toca el dato de terreno ni el modelo de muro. La extensión afecta a columnas completas y conlleva **38.229 vértices adicionales (+6,33 %)** en la malla de terreno; no es el candidato recomendado.

En un segundo ensayo se refina sólo la ventana local x −475…−452 / z 241…272, paso objetivo 1,75 m:
- **+319 vértices** (603.897 → 604.216, +0,053 %). En el corte del retorno y los 14 puntos comparables, diferencia RMS del primer contacto **0,684 → 0,159 m** respecto al modelo territorial. El punto de muro 162,070 pasa a **163,203 m**; quedan +0,073 m respecto a la referencia digital. Las cinco sondas de muralla de ese corte quedan a 0,061–0,077 m del modelo territorial.
- En los otros cinco cortes CPU no cambia la altura visible de ninguno de los 73 puntos comparables entre el clásico móvil antes y el ensayo local; no es prueba de una invariancia fuera de esas sondas. El constructor territorial y el escritorio quedarían fuera de la condición de propuesta.
- **Pendiente crítica:** la grava en t−4 también sube 0,488 m respecto al clásico móvil de base; sigue 0,443 m por debajo del territorial. No declarar firme, recorrido o posición de cámara invariantes. Comprobar continuidad del firme, puerta de foso y cambio vista/plano de la visita con el candidato exacto en WebKit; antes/después de la misma pose, teléfono y escritorio. Evitar integrarlo hasta que pase esas pruebas y no se formen bordes nuevos.

No se cambia el modelo distribuido. La variante local sólo se estudiará con el Atlas clásico móvil en navegador y un control del paso; no se ha validado en un teléfono físico ni altera el Atlas progresivo o Simulador.

## Comprobación posterior del firme

En el primer metro del brazo sur, cuatro intervalos de unos 24 cm empeoran con el refinamiento inicial. El más acusado pasa de −3,8 a **+38,9 cm** entre sus extremos. Las dos sondas siguen tocando grava: no desaparece ninguna pieza, pero el relieve muestreado debajo de ella cambia y concentra la pendiente. Los cuatro casos pertenecen a la misma celda del Atlas clásico móvil (x −486…−462, z 245…247,5 de su marco local).

Se ensayó otra ventana que no toca esa celda, empezando en z = 247,5. Los **909 intervalos** de los bordes interiores y del centro conservan su cota; sólo dos de 1.585 sondas exteriores cambian más de un milímetro y el máximo es 2,24 cm. Recupera parte de la altura digital del muro (162,417 m en el testigo frente a 162,070 m de base y 163,130 m en territorial), a coste de 574 vértices más. El retorno sigue visualmente sin comprobar: WebKit cerró la prueba de arranque del Atlas clásico móvil antes de mostrar imagen. Se retienen las dos variantes, sin cambiar firme ni muro. [Resumen CPU](visita16-occidente-firme-cpu.json).
