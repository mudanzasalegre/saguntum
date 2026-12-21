# Conejera · El saliente cuadrado no es la junta de la punta norte

La [junta de la punta norte](visita16-conejera-angulo-junta-228.md) queda unos 21,0 m al noroeste de V226. En el saliente cuadrado noreste se compararon **los cuatro cruces de borde ya marcados en dos ortofotos independientes** con el modelo detallado, sin buscar otro máximo de cota. Se usaron los mismos píxeles consignados en el [registro del saliente](visita16-conejera-saliente-noreste.md), no se volvió a elegir visualmente un punto que encajara.

![Cruces de las dos ortofotos y respuesta del modelo en planta](visita16-conejera-saliente-cruces.webp)

| Cruce del saliente | ICV/PNOA 2015 | ICV verdadera 2025 |
| --- | ---: | ---: |
| Norte, V226 | 25/25 | 24/25 |
| Este, V225 | 18/25 | 22/25 |
| Sur, V224 | 19/25 | 9/25 |
| Oeste, V227 | 16/25 | 1/25 |

Los valores son impactos verticales de fábrica en una cuadrícula de 1 × 1 m centrada en cada cruce, con paso de 0,25 m. **Los centros de los cuatro cruces de 2015 tienen malla debajo. En el vuelo de 2025, el centro de los cruces de sur y oeste no tiene impacto** en el paño muestreado. La distinción no se ve comparando sólo la distancia al eje. En el cruce norte, por ejemplo, el eje V226 queda a 1,83 m de la lectura de 2025, pero la cara de fábrica que devuelve el rayo ya está presente (113,26 m en la maqueta). El extremo de coronación más próximo de las dos secciones está a 1,13 m en planta; un extremo no es toda la cara.

Los dos mosaicos muestran el volumen en planta, pero la diferencia entre centros y sus distintas sombras no establece la traza por cara. La [oblicua exterior de Ricardo](https://castillosricsol.es/wp-content/uploads/2022/03/sagunto-15.jpg), ya enlazada y publicada en 2022 sin fecha de toma verificada, permite reconocer el saliente separado de la punta norte; no localiza inequívocamente los **dos cruces hacia el suroeste** (V224 y V227) ni aporta cotas. La [forma general que documenta el Plan Director, hoja 65](https://www.sagunto.es/media/b1qd4rn2/plan-director-del-castillo_-web.pdf#page=65) no es una foto métrica de esas dos caras: su eje visual apunta hacia el Albacar. No se convierte la sombra central en un hueco, ni se rellenan las cuatro esquinas por analogía con V228. Para intervenir haría falta una toma próxima que identifique las dos aristas meridionales junto con el extremo norte del mismo saliente, o una sección con sus caras rotuladas.

Comprobación de CPU del constructor patrimonial nativo en la parada Conejera, base `2a937f06c2ffb30748452afa026c2515b9e8b212`. Coordenadas ETRS89 / UTM 30N. 200 rayos verticales sobre la malla `muralla-exterior`, no sobre terreno. Prueba de diagnóstico, sin cambio de malla ni recorrido, sin nueva prueba de navegador. Gráfico propio a partir de cruces ICV/PNOA 2015 y 2025 (CC BY); no se reproducen fotos ni ortofotos.

[Resultado de los 200 rayos](visita16-conejera-saliente-cruces-prueba.json), reproducido en `0f88aacb` con los mismos valores.
