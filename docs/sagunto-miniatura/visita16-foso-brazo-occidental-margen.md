# Dos de Mayo · Comprobación fuera de la cinta del brazo occidental

La franja baja y la loma son anteriores a la adecuación del itinerario. Para comprobarlas sin confundirlas con la grava, crucé los [retornos de terreno de las dos nubes](visita16-foso-brazo-occidental-2023.md) con los triángulos de la cinta y sus bordes que usa el modelo. El objetivo es acotar dónde se podría probar un ajuste que no cambie la senda.

![Retornos externos a la cinta, antes de las obras y en la ortofoto del ICV de 2025](visita16-foso-brazo-occidental-margen.webp)

Se retuvieron los puntos de clase 2 en las estaciones 89–100, entre 1,15 y 2,30 m a cada lado de la línea de sondeo. Se deduplicaron los retornos de ventanas vecinas y se asignaron a la sonda de menor distancia longitudinal. Distancias en planta al triángulo más próximo de las superficies de `buildDosMayoGravel` en la proyección ETRS89 / UTM 30N del Simulador. Es una máscara de la geometría **del modelo**, no una medición de anchura real.

| Vuelo | Banda baja | Banda alta | Baja / alta a ≥1 m del borde modelado |
| --- | ---: | ---: | ---: |
| 2015 | 8 | 10 | 4 / 6 |
| 2023 | 43 | 29 | 24 / 19 |

Ninguno de los 90 retornos cae en la cinta modelada. Los más cercanos de 2023 están a 0,57 m, al sur, y a 0,62 m, al norte. En 15 pares por proximidad (menos de 0,55 m en planta y en el mismo lado), el cambio absoluto de cota observado entre vuelos no supera 0,135 m. Son vecinos en dos nubes de densidad distinta, no la repetición de una misma diana. La ortofoto PNOA de 2021 deja ver la relación con el paso previo; en ICV 2025, parte del lado bajo coincide con la sombra del lienzo. El infrarrojo del mismo vuelo no proporciona otra perspectiva ni fija un borde en ese lugar.

**En el Simulador**, distinguí la malla patrimonial local de la malla territorial gruesa que permanece debajo: las cotas del CSV se refieren a los triángulos de relieve fino después de cargar el Castillo. En el flanco bajo, 11 de 24 sondas de 2023 a más de un metro de la cinta coinciden en planta con la mampostería del foso del modelo. No sirven para justificar un corte debajo del muro. En el flanco alto, las 19 sondas de 2023 a esa distancia no cortan fábrica visible: la malla queda entre 0,20 y 0,69 m por debajo de los retornos, con una mediana de 0,32 m. El mayor desfase se concentra cerca de la estación 96, no a lo largo de toda la loma. El [CSV](visita16-foso-brazo-occidental-margen.csv) separa las cotas del terreno y las intersecciones con fábrica. Falta completar la medición equivalente de la malla del Atlas.

**Criterio de prueba:** empezar por el flanco alto descubierto cerca de la estación 96; conservar como mínimo el primer metro desde el borde de la senda del modelo, y excluir también fábrica, roca que la sostenga y rampas. No usar la franja baja en sombra para inferir cómo quedó el contacto tras las obras. No se modifica la geometría ni se incorpora un paso.

Fuentes: [ICV 2025 RGBI, 15 cm](https://datos.gob.es/es/catalogo/a10002983-ortofoto-de-2025-de-la-provincia-de-valencia-en-rgbi-y-de-15-cm-de-resolucion), [PNOA histórico](https://www.ign.es/wms/pnoa-historico?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetCapabilities) (IGN/CNIG), [nube de 2023](https://centrodedescargas.cnig.es/CentroDescargas/detalleArchivo?sec=12598736) y [LiDAR ICV 2015](https://datos.gob.es/es/catalogo/a10002983-lidar-2015-de-05-puntos-por-metro-cuadrado-de-la-provincia-de-valencia). CC BY 4.0; obra derivada de LiDAR-PNOA-cob3 2022–2025, [SCNE](https://www.scne.es/). La rama examinada es `6daef171`.
