# Sector 21 · fachada de Penya Esvaradora 2A

Se han rehecho los dos paños orientados al norte de un mismo cuerpo catastral: portón de madera de dos hojas con mirillas enrejadas en el este, huecos, rejas, zócalo de piedra y acceso estrecho en el tramo oeste. La parte de fachada reflejada en el modelo suma unos 17,1 m. No son dos edificios y no se modifica todo el número ni la manzana. No se toca el retorno, la cubierta, la rasante, el adoquín ni la navegación.

| Paño de `cat-3458211YJ3935G_part1-0` | Atlas · entorno de Berenguer | Simulador · `6_-2` |
|---|---|---|
| Oeste | borde 1 (9,116 m) | borde 22 (9,20 m) |
| Este | borde 2 (8,018 m) | borde 21 (8,00 m) |

El [callejero del ICV](https://terramapas.icv.gva.es/0901_Viarias?SERVICE=WFS&REQUEST=GetCapabilities) identifica el 2A por el portal 706274 (E733288,53 / N4395656,00, EPSG:25830), junto al extremo oeste. La [ficha 34582-11 del PEPCHAS, tomo III](https://aytosagunto.es/es/ayuntamiento/areas-y-servicios/archivo-municipal/documentos-digitalizados/plan-especial-proteccion-del-conjunto-historico-artistico/) registra la finca como Plaça de Cervantes 2. El 2A identifica aquí el frente a Penya, no la entrada de la plaza. No se colocó ahí el portón principal por proximidad: la fachada de la parcela continúa al este. El Atlas ya mostraba el cuerpo por medio del contexto de Berenguer, que excluye ese mismo ID de la capa general; se interviene directamente en su propietario sin duplicar la parcela. En el Simulador se modifica el detalle de calle, no la vista simplificada.

La [imagen de la Dirección General del Catastro](https://ovc.catastro.meh.es/OVCServWeb/OVCWcfLibres/OVCFotoFachada.svc/RecuperarFotoFachadaGet?ReferenciaCatastral=3458211YJ3935G), fechada el 30/06/2014, identifica el orden de portones y huecos; tiene dominante cálida. La planta procede de los registros del modelo y se comprobó su orientación con la cuadrícula y la [ortofoto ICV 2025 de 15 cm](https://terramapas.icv.gva.es/0202_2025PVAL0015?SERVICE=WMS&REQUEST=GetCapabilities). Las dimensiones de carpinterías, tonos y proporciones son de reconstrucción, no de levantamiento. El recorrido visual de agosto de 2022 confirma el portón con mirillas, el zócalo y las rejas frente a la cámara de Penya 3; desde las posiciones 2 y 5 se ven el quiebro, las dos aceras y la conexión hacia el cruce de n’Amàlia Danés. No se han conservado capturas de Google ni usado sus imágenes como material o fuente geométrica.

Pendiente: cambios posteriores a 2022, acabados no visibles, detalles de los retornos y el frente de ladrillo en el fondo antes del giro a n’Amàlia, que queda como caso separado. La placeta de Sant Tomàs no se contabiliza como recorrida por haber visto el rótulo desde el extremo de Penya. La diferencia de altura previa entre visores no se corrige con esta intervención.

## Verificación

Cuatro encuadres con cámara fija antes/después, en Atlas y Simulador WebGL2; sin errores de página. En el generador del Simulador, de 3.319 partes solo cambia la representación detallada de los dos paños elegidos: 351 → 2.745 índices del cuerpo completo, con las demás partes y la vista simplificada idénticas. 237 pruebas de sector correctas. Site y rama principal sin cambios.

![Penya Esvaradora 2A en el Atlas y el Simulador](sector21-penya-2a-visores.webp)
