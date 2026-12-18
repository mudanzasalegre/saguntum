# Dos de Mayo · La repisa de roca que queda bajo el lienzo sureste

![Dos ortofotos y dos cortes con los retornos de ambos vuelos](visita16-dos-mayo-escarpe-dos-campanas.webp)

Al pie del lienzo sureste de Dos de Mayo se reconocen una franja alta y rocosa, pegada a la fábrica, y una ladera inferior con vegetación. La [foto a pie publicada en 2015](https://castillodesagunto.blogspot.com/2015/01/el-castillo-ayer-y-hoy-ii.html), desde el lado de la muralla, deja ver el encuentro. La [foto desde la ladera del recorrido publicado en abril de 2026](https://s2.wklcdn.com/image_37/1138116/258574798/151491950.700x525.jpg) separa las dos superficies desde el lado contrario. El muro bajo del primer plano de esta segunda imagen es otra pieza: no pertenece al lienzo alto. Se enlazan ambas fuentes sin copiar las fotos al repositorio ni obtener de ellas una cota.

## Qué permiten medir los dos vuelos

El eje de los cortes va de **E733059,88 / N4395383,33** a **E733067,59 / N4395379,94** (ETRS89 / UTM 30N). Es la referencia de planta del modelo, no la cara exterior de la fábrica. La ortofoto [ICV 2024](https://terramapas.icv.gva.es/0202_2024CVAL0025?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetCapabilities) y la ortofoto verdadera [ICV 2025](https://terramapas.icv.gva.es/0202_2025PVAL0015?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetCapabilities) distinguen el resalte; los bordes de sombra no se usan como límite métrico.

- **Parte alta occidental:** entre −0,2 y 4,6 m de progresiva, a 2,45–4,80 m hacia la ladera, ocho ecos de suelo de [ICV 2015](https://descargas.icv.gva.es/dcd/03_mde/01_lidar/2015_PVAL_0005/01_Nube/01_25830_05_CP_03_IRG_13_LAZ/030101_2015PVAL0005_25830_CP_IRG_732-4396.laz) dan **157,15–158,52 m**. Cada uno tiene un retorno de [ICV 2009](https://descargas.icv.gva.es/dcd/03_mde/01_lidar/2009_CVAL_0005/01_Nube/01_25830_04_RA_00_SAC_13_LAZ/030101_2009CVAL0005_25830_RA_SAC_732-4396.laz) en clase 4 marcado a **0,08–0,64 m** de distancia en planta y a **≤0,33 m** de diferencia vertical. Para comparar la nube de 2009 se toman vecinos de 155–159 m en esa misma ventana, no máximos de toda la ladera. La clase 4 no certifica que el retorno sea vegetación o roca; la lectura de la forma procede también de la planta y las fotos.
- **La ladera más baja sigue aparte:** entre 5 y 8 m hacia fuera y en los 8,42 m del eje, la mediana redondeada de los ecos de suelo es **aproximadamente 152,0 m** en ambas campañas (10 y 23 ecos, respectivamente). No son puntos para levantar toda la ladera.
- **El apoyo inmediato no queda levantado:** los ecos dentro de los primeros dos metros se mezclan con el lienzo. Tampoco se sabe dónde termina exactamente el resalte hacia levante. No se convierte la diferencia de cinco metros entre bandas en un muro nuevo ni en un escalón de un recorrido.

En la [tabla de retornos](visita16-dos-mayo-escarpe-dos-campanas.csv) se conservan cotas originales de la tesela ICV 732-4396, clasificación, tiempo GPS, número de retorno y posición relativa. Ventana de la tabla: progresiva −1 a 9 m y distancia exterior −2 a 9 m. En cada sección de la lámina se dibujan puntos hasta 0,85 m a cada lado de la progresiva indicada; no se forma una superficie con los ecos. Los recortes usan los servicios WMS de ICV, ventana E733023–733112 / N4395350–4395430, y se amplían para comparar. © ICV / PNOA / SCNE, CC BY 4.0.

[Diagnóstico anterior de la franja alta](visita16-dos-mayo-escarpe-alto-control.md) · [La repisa baja ya corregida](visita16-dos-mayo-repisa-pulso.md)

## Qué cambia en el Atlas y el Simulador

![Comparación desde la ladera y en oblicuo en los dos visores](visita16-dos-mayo-escarpe-dos-campanas-visores.webp)

Se recupera una parte del resalte en el terreno exterior, dejando la unión inmediata con la fábrica y la ladera baja intactas. El perfil se enlaza por debajo de las cotas altas observadas: una mejora de continuidad de la roca, no un levantamiento de su remate. No se toca la malla de la muralla, no se incorpora un volumen separado ni cambia el trazado.

| Comprobación | Atlas progresivo y Simulador 3D |
| --- | ---: |
| RMS en los ocho controles de la banda alta | 3,32 → 2,96 m |
| Mayor ajuste de terreno en 1.845 muestras | +0,92 m |
| Muestras que cambian más de 2 cm | 128 |
| Máximo cambio en el pie (hasta 2 m) y la ladera baja (desde 5,25 m) | 0 mm |
| Cambio de rasante y altura de marcha en 152 puntos del eje del paso | 0 mm |
| Contrapendientes nuevas en el muestreo (más de 5 cm en una separación de 25 cm hacia fuera) | 0 |

Cotas de la comprobación: consulta de terreno del visor, no resultado de una restitución fotogramétrica. El RMS de la banda alta se calcula interpolando la rejilla de control del visor en la posición de cada eco, no como una validación independiente de obra. Las dos cámaras anteriores y posteriores coinciden por visor. En WebKit emulado a 375 px ambos planos alternativos abren Dos de Mayo, vuelven a Ciudadela y regresan a Dos de Mayo. No se probó en teléfono físico ni se cambian navegación, visitas o Site público.

[Controles antes/después, con las coordenadas del eje de comparación y de los 152 puntos del paso](visita16-dos-mayo-escarpe-dos-campanas-controles.csv).
