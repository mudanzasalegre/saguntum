# Alto Horno n.º 2 · la vía perimetral no es el borde excavado

**Visita 22, Pabellón y alrededores.** La [fotografía de la curva, 2 de junio de 2023](https://commons.wikimedia.org/wiki/File:Alto_Horno_n2_Puerto_Sagunto_18.jpg) distingue la solera de hormigón, dos raíles sobre traviesas y balasto, y la calzada. La [vista desde la aproximación norte](https://commons.wikimedia.org/wiki/File:Alto_Horno_n2_Puerto_Sagunto_07.jpg) permite reconocer el ramal antes de que gire hacia el lado occidental. Ambas son de 19Tarrestnom65 (CC BY-SA 4.0, enlazadas; no se usan como texturas). El [decreto BIC, anexo I §3.4](https://www.boe.es/diario_boe/txt.php?id=BOE-A-2024-9526) distingue la vía añadida tras la remodelación urbana de la antigua rampa inclinada de carga. El decreto describe su finalidad, no el estado operativo actual.

[Plano esquemático de los controles](visita22-alto-horno-via-perimetral.svg) · [lecturas y consultas WMS reproducibles](../../research/validation-v22/horno-perimeter-rail-controls.json).

| Sector | Lectura frente al eje digital |
|---|---|
| Norte | En tres vuelos los raíles continúan hacia la mediana. Un control claro se ve **unos 30 m más al norte** que el extremo digital. El extremo del recorte no es el final real de la vía. |
| Oeste | En tres controles el eje digital queda **unos 2,4–2,7 m** por dentro. La traza visible va junto a la calzada, no junto al cerramiento excavado. En el control O700 se descartó la lectura de 2021 por sombra. |
| Sur | En cuatro controles la distancia en planta al eje digital es **unos 3,2–5,0 m**. La vía y la línea exterior de marcas de calzada no son el mismo elemento. |

Se leen a mano centros aproximados entre los dos raíles en PNOA 2021 y 2024 e ICV 2025, con estaciones coincidentes en ETRS89 / UTM 30N. La separación entre lecturas de los vuelos llega a aproximadamente 0,5 m. No equivale al error absoluto ni es una medición de ancho de vía. Las cifras comparan cada centro medio con el segmento más cercano de los 25 vértices digitales guardados en `horno-context.json` del commit `e813921`. El tamaño del píxel solicitado al servicio no es la resolución del vuelo.

Se ha actualizado la fototeca y la nota de fidelidad de la parada, **no la geometría, los pasos, el acceso, la calzada o la navegación**. Para rectificar juntos el tramo norte, la curva y el balasto faltan cotas de solera y un registro continuo del lado este y de la terminación de los raíles. No se conectan por suposición los extremos ni se señala la vía como un itinerario transitable.

[Prueba de fototeca](../../research/validation-v22/horno-perimeter-rail-plan-qa.json): **4/4** en Atlas clásico, progresivo, Simulador en plano y iPhone 13 mini emulado en ligero. Se conservaron las tres fotos y el enlace al estudio del pabellón audiovisual, y se comprobó el salto a Memoria. No se descargó malla, no se probó el 3D ni hardware físico.
