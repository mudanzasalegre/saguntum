# Santa María · dónde dejan de servir las cotas del Mediodía

El [perfil transversal previo](visita01-mediodia-dos-vuelos.md) describe dos cubiertas escalonadas junto a la portada del Mediodía, y la [sección de Juan Gomis](visita01-mediodia-seccion-gomis.md) permite distinguirlas de los intradoses. ¿Se pueden extender esas dos alturas de una punta a otra? **No:** el contraste ampliado confirma dos cambios de altura distintos.

| Franja y tramo (z local, en metros) | ICV 2009, mediana (retornos) | ICV 2015, mediana (retornos) |
| --- | ---: | ---: |
| Intermedia hacia poniente, −26 a −22 | 72,91 m (14) | 72,94 m (21) |
| Intermedia antes de la portada, −14 a −10 | 74,98 m (13) | 74,92 m (21) |
| Intermedia a la altura del ventanal, 0,35 a 5 | 75,07 m (17) | 74,99 m (23) |
| Baja a la altura del ventanal, 0,35 a 5 | 69,00 m (6) | 68,94 m (10) |
| Baja hacia la cabecera, 8,8 a 11,8 | 70,12 m (6) | 70,07 m (7) |

En ambos vuelos, la intermedia de poniente queda unos **2 m por debajo** de la intermedia central; la baja cerca de la cabecera queda unos **1,1 m por encima** de la baja central. El intervalo de transición −22 a −14 mezcla retornos altos y bajos; la cabecera baja tiene un retorno a 74,68 m en 2015. Las medianas acotan zonas de contraste, no la línea exacta de cada cambio ni la pertenencia de ese retorno alto a una fábrica concreta. No se asigna a un estribo ni a una linterna por descarte. Tampoco se corrigen alturas con una lectura de los intradoses del plano de Gomis en una crujía sin identificar.

## Control reproducible antes de tocar una cubierta

El [CSV](visita01-mediodia-control-longitudinal.csv) reúne 482 primeros retornos de clase edificio en ocho tramos longitudinales, dos bandas y dos vuelos. Campos E/N/Z en metros, horizontal ETRS89/UTM30N. Bandas x local: baja −21 a −18; intermedia −15,5 a −9,6. Se conservan incluso los retornos altos de los bins mixtos. Selección de la misma [hoja ICV/PNOA de 2009 y 2015](visita01-mediodia-dos-vuelos.md#fuentes-y-datos), CC BY 4.0, con extensión axial y sin interpolación. Hay observaciones compartidas con el CSV previo: no son vuelos nuevos ni otra validación estadísticamente independiente.

`node research/mobile-atlas/verify-santa-mediodia-longitudinal.mjs dist docs/sagunto-miniatura/visita01-mediodia-control-longitudinal.csv`

Sobre la maqueta base `201f2e7`, rayos verticales en el mismo XY de cada retorno prueban sólo las mallas del tejado y la bóveda correspondiente. En 461 ubicaciones hay ambos impactos; la bóveda actual queda más de 0,40 m por encima del retorno exterior en **355/461**, incluidos **34/35** en la banda intermedia occidental y **40/40** en la del ventanal. El margen de 0,40 m es un filtro diagnóstico, no precisión de las bóvedas reales; no se transforma la cota del retorno en una cota del intradós. No se alteró la geometría.

Para un candidato futuro, hay que comprobar por separado el cuerpo occidental, la crujía del ventanal y el encuentro con la cabecera. Primero identificar en levantamiento actual el arranque, clave y bajada de bóveda, techo exterior y encuentro de cada paño en la **misma** sección; después comprobar continuidad con los retornos exteriores, y que no se corta la fábrica ni se abren pasos en Atlas/Simulador. Es preferible mantener el modelo conocido a resolver esa intersección desplazando arbitrariamente las bóvedas. No se acredita accesibilidad física.
