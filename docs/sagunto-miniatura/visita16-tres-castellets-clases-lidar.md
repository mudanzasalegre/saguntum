# Tres Castellets · Antes de levantar el remate inferior

**Decisión:** conservar el terreno, el lienzo y el hueco B. En la banda del remate liso, una parte de los retornos que el vuelo de 2015 clasificó como suelo coincide con construcción en el de 2009. Los dos vuelos registran una franja elevada, no que sea el suelo continuo donde se apoya toda la muralla. Trasladar el déficit de 5,87 m del barrido anterior a un recrecido del terreno puede enterrar la fábrica dibujada.

[Comparación de puntos, terreno y corona digital](./visita16-tres-castellets-clases-lidar.webp) · [10 pares de control](../../research/mobile-atlas/tres-castellets-pares-lidar.csv).

Se estudian los metros **84–96** del eje descendente OSM 523549298, después del final de las almenas y antes del giro a la interrupción B. ETRS89 / UTM 30N. El [barrido anterior](https://github.com/mudanzasalegre/saguntum/blob/24a72706966cabb1de2fb2225764bf7b344fb1bb/docs/sagunto-miniatura/visita16-tres-castellets-ejes-control.md) midió un déficit mediano de 5,87–5,88 m en el eje frente al MDT 2015. Las [ortofotos PNOA 2024 e ICV 2025 y las tomas de contexto](https://github.com/mudanzasalegre/saguntum/blob/24a72706966cabb1de2fb2225764bf7b344fb1bb/docs/sagunto-miniatura/visita16-tres-castellets-remate-liso.md) separan el remate liso del tramo almenado; la sombra cambia de lado, pero no da una cota del contacto. No se repiten ni alteran la repisa central ni el lienzo independiente ya reparado al norte de B.

| Separación transversal | ICV 2009, clase 2 | ICV 2015, clase 2 |
|---|---:|---:|
| ±0,60 m respecto al eje | 0 retornos | 4: +5,74 m |
| −3 a −0,60 m | 3: −0,21 m | 27: +4,32 m |
| +0,60 a +3 m | 3: +0,92 m | 19: +6,19 m |
| −7 a −3 / +3 a +7 m | 34: +1,57 / 20: +1,40 m | 56: +1,27 / 35: +1,53 m |

Diferencias medianas en vertical frente a los triángulos del terreno territorial, en las mismas XY. En **10 parejas no repetidas** a ≤0,65 m en planta y ≤0,25 m en cota, ambos vuelos reconocen una superficie entre 100,95 y 102,77 m, a 0,42–2,95 m del eje hacia un lado. Para 2009 es clase 6 y para 2015 clase 2. Por ejemplo, E733777,80 / N4395488,23, 101,84 m en 2015: a 0,20 m hay un retorno clase 6 de 101,92 m en 2009. Su posición no permite llamarlo cimentación ni roca: podría incluir plataforma baja, roca o fábrica. También hay una banda alta de retornos clase 6 en 2009, cerca del eje, con un grupo entre 105,4 y 106,5 m. No equivale por sí sola a la coronación presente. El vuelo 2015 no la clasifica como construcción en esta ventana.

Los rayos CPU del corte exacto `24a72706966cabb1de2fb2225764bf7b344fb1bb` (entrada territorial de Atlas progresivo y Simulador) dan terreno de aproximadamente 95,7–96,6 m y remate liso de 98,75–99,75 m en el eje. Ejemplo estación 88: terreno 95,79 m y corona 98,75 m; trasladar ahí +5,74 m de la mediana que clasifica 2015 como suelo enterraría el remate casi 2,8 m. Esto descarta sólo el ajuste uniforme; no impide corregir por separado la ladera limpia y la altura del muro con un perfil medido reciente que muestre las dos caras y el quiebro. El código de topología, las trazas, máscaras y navegación permanecen intactos. No se deduce ubicación de un arco ni tránsito por el hueco B.

**Método:** se usaron las mallas reales de cuatro teselas territoriales instaladas tras 16 actualizaciones cerca de E733779/N4395485 a 60 m, sin sustituir sus triángulos por una altura analítica. El muestreador [CPU](../../research/mobile-atlas/check-tres-castellets-descendente.mjs) compara los perfiles del modelo y, si se le pasa un JSON de los retornos recortados, toma las mismas XY. Los diez pares enlazados se seleccionan por menor distancia en planta, sin reutilizar retornos, y se filtran a un máximo de 0,25 m de diferencia vertical. No es una prueba de paso o de Safari físico.

Fuentes: [LiDAR ICV 2009](https://dadesobertes.gva.es/es/dataset/lidar-2009-de-05-puntos-por-metro-cuadrado-de-la-comunitat-valenciana) y [LiDAR ICV 2015](https://dadesobertes.gva.es/es/dataset/lidar-2015-de-05-puntos-por-metro-cuadrado-de-la-provincia-de-valencia), hoja 0668, © ICV / SCNE (CC BY 4.0). Se comparte una figura propia y los puntos derivados, no la nube ni fotos ajenas.
