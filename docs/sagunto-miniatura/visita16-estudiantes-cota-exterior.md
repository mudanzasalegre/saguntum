# Estudiantes norte: ensayo de ajuste del terreno exterior

Los cortes 26–28 confirman que el terreno libre al norte de la muralla está demasiado alto en el modelo. En los 151 puntos sin impactos de la muralla, adarves, parapetos ni elementos de Estudiantes, el exceso mediano es de **0,94 m en el Atlas y 0,92 m en el Simulador**. Se comparan terreno y superficie del vuelo PNOA de 2023 con los del ICV de 2015: diferencia entre modelos de terreno ≤ 0,60 m, y superficie menos terreno ≤ 0,75 m (2023) y ≤ 0,80 m (2015).

**Ensayos descartados:**

| Ensayo | Error cuadrático medio Atlas / Simulador (m) | Por qué no se integra |
| --- | ---: | --- |
| Malla vigente | 1,020 / 0,976 | Referencia de partida. |
| Ajuste ceñido a los puntos | 0,065 / 0,076 | Rebajaba también terreno bajo la proyección de estructuras en 260 comprobaciones visor–punto, hasta 1,45 m. |
| Ajuste con franja de protección | 0,547 / 0,518 | Ningún cambio superior a 2,5 cm bajo estructuras en los cortes muestreados, pero queda un escalón de transición no acreditado junto a la zona ajustada. |

Son comprobaciones sobre los puntos empleados para definir el ajuste, no una validación independiente. Las mallas de arquitectura quedaron idénticas: 397 en el Atlas y 398 en el Simulador. En Estudiantes se abrieron el 3D y el plano de los dos visores en la emulación de iPhone 13 mini. No se verificó un teléfono físico ni se cambió la aplicación.

Se amplió el análisis a 33 × 36 m: 391 de 4.891 celdas de medio metro cumplen los filtros en ambos vuelos. Las celdas aceptadas forman islas; no justifican enlazar por interpolación toda la ladera ni modificar el pie de la muralla. Conviene contrastar la transición con una sección fiable o una vista oblicua registrable antes de integrar otra malla. No se deduce de aquí ningún paso o escalón de obra.

[Comparación de mallas: vigente y segundo ensayo descartado](visita16-estudiantes-cota-exterior-visores.webp). Fuentes: [MDT50cm (CNIG)](https://centrodedescargas.cnig.es/CentroDescargas/detalleArchivo?sec=13151986), [MDS50cm (CNIG)](https://centrodedescargas.cnig.es/CentroDescargas/detalleArchivo?sec=13118296) e ICV (MDT y MDS de 2015 para el contraste).
