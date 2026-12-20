# Ciudadela oriental · Una franja elevada que no se debe convertir en muro

Base `8f31f2a0271a7d6491679b272492b4bf43cf32f3` (R1247), CPU y sin ediciones. La prueba se limita al compartimento oriental entre el tabique longitudinal y el borde exterior. Es distinta del tabique noreste de las dependencias del norte, de los almacenes abovedados y de la escalera cubierta de San Fernando. En la ortofoto se ensaya una transversal de **5,55 m** entre E733182,62/N4395356,52 y E733188,03/N4395355,28, ETRS89 huso 30. `s` positivo al este, `n` al norte. Es una línea de comparación, no la huella de un muro.

![La franja en dos años y los retornos a cada lado](visita16-ciudadela-dependencias-este.webp)

En la [ortofoto ICV 2024](https://terramapas.icv.gva.es/0202_2024CVAL0025?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&LAYERS=2024CVAL0025_RGB&STYLES=&SRS=EPSG:25830&BBOX=733120,4395350,733195,4395410&WIDTH=600&HEIGHT=480&FORMAT=image%2Fpng) y la [RGB verdadera ICV 2025](https://terramapas.icv.gva.es/0202_2025PVAL0015?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&LAYERS=2025PVAL0015_RGB&STYLES=&SRS=EPSG:25830&BBOX=733120,4395350,733195,4395410&WIDTH=600&HEIGHT=480&FORMAT=image%2Fpng) cambia la sombra junto a la franja. Ambas distinguen el recinto y su lado más cubierto; no dejan identificar un paño vertical continuo ni el suelo debajo de la cobertura. La consulta acotada del catálogo WMS para contrastar infrarrojo devolvió timeout; no se infieren sus valores.

En las nubes archivadas de 2009 y 2015 se compararon 45 y 49 ecos (44 y 35 pulsos) y se obtuvieron 24 parejas que no reutilizan pulsos de una misma campaña (≤0,60 m XY y ≤0,20 m de diferencia vertical). La superficie visible de la maqueta se calcula con rayos contra terreno triangulado y fábrica, no con el terreno analítico.

| Banda s 0–5 m | Retornos observados | Malla nativa |
|---|---|---|
| Sur, n −3 a −0,75 m, seis pares bajos | 160,605–160,820 m por pareja, mediana 160,685 m. 2015 clase 2; 2009 clases 1 o 2. | 6/6 terreno, +0,101…+0,287 m, mediana +0,131 m. |
| Norte, n +0,25…+2,8 m, diez pares altos | 164,990–166,000 m, mediana 165,783 m. Los diez son **4/5**, no hay clase suelo en esa banda de control. | 10/10 terreno, −4,521…−3,250 m, mediana −3,955 m respecto a la cobertura clasificada, no respecto a un suelo medido. |
| En el eje, n −0,043 m, un par alto | 166,06 y 166,01 m, ambos clase 5. | Sólo terreno, 161,058 m. No identifica dintel ni muro. |

Además, cerca del borde sur, **cuatro pulsos de 2015** (pasada 204) tienen un retorno alto clase 5 y otro bajo clase 2. Su separación vertical es de **3,81–5,55 m**, a **0,43–0,62 m** de distancia XY. Ejemplo: E733185,020/N4395355,430 a 166,18 m y E733185,130/N4395354,820 a 160,63 m dentro del mismo pulso. No son dos alturas en una misma vertical. No excluyen que haya piedra debajo de la cobertura ni describen un hueco. La cobertura elevada está repetida en los vuelos, pero elevar suelo o levantar un paño a 165–166 m sólo con estos retornos mezclaría materiales.

**Decisión:** se conserva el relieve y la fábrica; no se añade pared, planta alta, escalón, paso, ni cobertura alta a ciegas. Cada sección necesita una vista reciente del **lado sur mirando al norte**, con el comienzo y final de la banda encuadrados junto a los dos muros de los lados, o un perfil donde separe suelo/cubierta y fábrica visibles. La información no acredita que el espacio sea transitable.

[Pares de control de los dos vuelos](visita16-ciudadela-dependencias-pares.csv) y [cuatro pulsos de 2015](visita16-ciudadela-dependencias-pulsos.csv). La comprobación de la malla nativa se repitió con 27 × 69 rayos verticales y 27 × 8 laterales, además de retornos y centroides. No es una prueba de Safari físico ni una reconstrucción de la vegetación.

Créditos: [ICV LiDAR 2009](https://datos.gob.es/es/catalogo/a10002983-lidar-2009-de-05-puntos-por-metro-cuadrado-de-la-comunitat-valenciana1) e [ICV/PNOA LiDAR 2015](https://datos.gob.es/es/catalogo/a10002983-lidar-2015-de-05-puntos-por-metro-cuadrado-de-la-provincia-de-valencia), tesela 732–4396. Ortofotos anotadas en CC BY 4.0, © ICV / PNOA / SCNE; recorte presentado a 0,125 m/px antes del reamostrado visual frente a 25/15 cm de resolución nativa; sin fotos de terceros.
