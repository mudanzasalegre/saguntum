# Saguntum · comprobación conjunta del Atlas y el Simulador

Corte integrado: `cf3827d0ffdf2720167cde9a02f2f8916695db2f`. Se sirve la misma carpeta `dist` sin sustituciones de módulos ni peticiones externas. El navegador es WebKit emulado (375 × 664 píxeles CSS, DPR 3), no Safari en un teléfono físico.

La cadena recorre diez selecciones por visor y modo, desde el campanario y las Capillas de Santa María hasta Diana, la Basílica y la Ciudadela del Castillo, el Teatro, el entorno del Alto Horno, Juegos del Pantalán y Les Fotges; termina de vuelta en el campanario. Se comprueban las galerías de Capillas y Tres Pouets, el enlace entre Diana y el Fòrum con retorno en plano, y el cambio Actual → Antes de la reforma → Actual en el Teatro 3D. En cada muestra 3D se permite como máximo un modelo detallado residente.

Se comprueban además las 37 entradas de visita en cada modo plano. La auditoría CPU vigente cuenta 34 modelos, 23 reservas geométricas y 26 visitas asociadas a una reserva; esto no dice que cada visita tenga una silueta independiente. Se verifican la exclusión exclusivamente visual de tres reservas, los enlaces diferidos y las colisiones con el terreno empaquetado para el cruce del Alto Horno y los paneles de Juegos.

[Resultados de conjunto, plano y CPU](../../research/mobile-atlas/territory-integration-cf3827d0.json). El [corte histórico R1101](siluetas-cobertura-r1101.md) fija su propio catálogo de 14 reservas y no se utiliza para validar el catálogo actual. El comprobador vigente es `research/test-territory-heritage-overview-inventory.mjs`.

Esta comprobación no cubre toda la navegación a pie, los 579 pasos individuales, fidelidad histórica, consumo de red real, WebGPU ni la publicación. El modo clásico ha tenido controles de cambios concretos en sesiones aparte, no forma parte de esta cadena.

## Primer cuadro en frío

Una apertura local nueva por visor, sin visita seleccionada: en ambos se inició la petición de 232 archivos antes de retornar el primer dibujo WebGL2; habían terminado 231. La suma de sus tamaños **en disco** es 13.998.253 y 13.824.155 bytes, respectivamente. No son bytes transferidos ni una medición de red real: WebKit no informa el tamaño de las respuestas interceptadas. No se pidieron las guías completas del Teatro ni del Castillo. Los dos archivos de alturas, los atlas de pavimentos y la vegetación son los mayores insumos; se deben contrastar por separado antes de diferirlos para no abrir huecos ni perder una cubierta. Dos muestras emuladas no permiten estimar una mejora en el tiempo del iPhone.

Repetir la cadena con `python research/mobile-atlas/test-territory-integrated-cf3827d0.py <dist> <resultados>`; para las 74 entradas se conserva el [comprobador de plano completo](../../research/mobile-atlas/test-territory-all-plans.py) con el [catálogo de entradas fijo](../../research/mobile-atlas/territory-plan-entries-2026-12-19.json).
