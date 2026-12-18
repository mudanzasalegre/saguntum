# Espolón · Qué puede comprobar una vista desde la senda norte

![Senda exterior, posiciones probadas y líneas de visión sobre la ortofoto](visita16-espolon-senda-exterior-visibilidad.webp)

La [ficha oficial de la FEMECV](https://senders.femecv.com/es/sendero/ver/sl-cv-42) distingue la senda perimetral SL-CV 42 de la visita interior. Su [track](https://femecv.blob.core.windows.net/publico/gpx/TRACKSLCV042.gpx) sitúa ocho puntos de prueba al norte del quiebro del Espolón. En la maqueta, desde esos ocho puntos se alcanza el remate incluso al variar la altura simulada de los ojos. Desde un punto más oriental, el propio relieve corta la vista. Esto concreta la [prueba anterior en cuadrícula](visita16-espolon-merlon-oclusiones.md): ya no se parte de cotas de cámara arbitrarias sobre la ladera.

| Objetivo | Resultado en cada visor |
| --- | --- |
| Remate norte, E733010,12 / N4395454,56, cota **165,98 m** en la maqueta | **24 de 27** rayos llegan a su malla, desde ocho posiciones; los tres del punto 40 quedan detrás del relieve. |
| Paño de cuatro entrantes, punto de prueba E733109 / N4395395, cota **166,40 m** en la maqueta | **20 de 27** rayos quedan detrás del relieve. Los siete restantes tocan fábrica cerca del objetivo sin identificar el frente ni ninguno de los entrantes. |

Los puntos 50 y 51 quedan a unos 36 m en planta del remate, con rumbos de cuadrícula de 220° y 200°. Sirven para clasificar el ángulo de **fotos ya tomadas**, no para dar indicaciones de acceso. La panorámica de febrero de 2026 de [Senderismo Jubilados](https://es.wikiloc.com/rutas-senderismo/27-02-2026-castillo-de-sagunto-grupo-c-262934191) muestra la silueta desde fuera, pero no se ha restituido la posición de esa cámara. La [foto de Viajes y Rutas](https://www.viajesyrutas.es/2026/12/castillo-de-sagunto-que-ver.html) fechada el **12 de julio de 2025** por EXIF, ya enlazada en la visita, mira al arco del fondo del foso y no al frente de cuatro entrantes.

## Comprobación reproducible

- GPX de 277 vértices, numerados desde 0 en el [CSV de 108 ensayos](visita16-espolon-senda-exterior-visibilidad.csv). Tiempos internos del 13/07/2020; el plano FEMECV impreso en 2022 es posterior. No se toma la altitud del GPS como nivel de la senda.
- Atlas progresivo y Simulador en WebGL2, cargados en la parada real de Dos de Mayo. Tres alturas de ojo (1,25; 1,65; 2,05 m) sobre la rasante que devuelve cada visor. Se prueba el primer impacto de fábrica y se muestrea el relieve cada metro hasta unos 2 m antes del objetivo. «Alcanza» requiere impacto en la malla de merlones a menos de 2 m y ausencia de oclusión por ese relieve en el muestreo. No se evalúan vegetación, accidentes de escala inferior al paso ni seguridad del terreno. Ambos visores coinciden en la clasificación.
- La lámina dibuja el subconjunto de rayos indicado a 1,65 m: ocho hacia el remate y uno hacia los entrantes desde el punto exterior más próximo a ellos. No incluye imágenes de Google ni usa las fotos de terceros como textura. Ortofoto PNOA 2024, IGN/SCNE, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/); puntos derivados del track oficial FEMECV, sin redistribuir el track.

**Decisión:** conservar el remate y el paño como están. Buscar para el primero una toma de frente desde el norte y para el segundo una toma a ras del paso interior. No se cambia geometría, recorrido ni Site público.
