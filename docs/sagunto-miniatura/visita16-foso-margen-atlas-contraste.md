# Dos de Mayo · Segunda medición del margen alto del giro

La prueba completa del Atlas clásico recupera las mismas **90 referencias de suelo** del [análisis del margen occidental](visita16-foso-brazo-occidental-margen.md). Se comprueba el terreno de la escena real de la parada, tras construir la malla fina del Castillo. Los 19 controles de 2023 del lado alto y 24 del bajo quedan a un metro o más del borde de la senda según la distancia calculada en el análisis anterior. No se asigna a ninguno una cota observada del pavimento actual.

![Controles del margen alto y diferencias de cota](visita16-foso-margen-atlas-contraste.webp)

[Lecturas por coordenada en ETRS89 / UTM 30N](visita16-foso-margen-atlas-contraste.csv) · [Ajuste de relieve anterior](visita16-foso-flanco-alto.md) · [LiDAR de 2023](https://centrodedescargas.cnig.es/CentroDescargas/detalleArchivo?sec=12598736) · [Ortofoto ICV 2025 de 15 cm](https://terramapas.icv.gva.es/0202_2025PVAL0015?SERVICE=WMS&REQUEST=GetCapabilities).

Los 90 puntos dieron cota en ambos visores sobre la misma base de geometría, commit `a4026545`. El Atlas clásico (modo seguro) se consultó a través del muestreador del relieve triangulado que acaba de construir la página real de la parada. En el Simulador se tomó el primer impacto vertical en los triángulos del relieve patrimonial local, no en la malla territorial gruesa ni en el muestreador peatonal. Se usaron coordenadas de la misma nube, no puntos seleccionados para maximizar el acuerdo. Los CSV conservan las lecturas anteriores del Simulador para poder contrastarlas.

| Controles de suelo de 2023 fuera de la cinta, sin cruce de fábrica en la maqueta | Atlas: modelo − LiDAR | Simulador: modelo − LiDAR |
| --- | --- | --- |
| 19, flanco alto | mediana −0,29 m; RMS 0,30 m | mediana −0,26 m; RMS 0,31 m |
| 13, flanco bajo (11 de los 24 cruzaban el foso modelado y se excluyen) | mediana −0,30 m; RMS 0,32 m | mediana −0,18 m; RMS 0,28 m |

En los tres puntos del flanco alto cercanos a la estación 96, el punto más próximo al borde del firme (**E733090,68 / N4395378,53**, a 1,08 m en la maqueta) queda 0,45 m por debajo en Atlas y 0,63 m en Simulador. En los otros dos, a 1,38 y 1,50 m, la diferencia en Atlas es sólo de 0,08–0,09 m; en Simulador, de 0,30–0,37 m. Así se comprueba por qué no conviene subir otra vez todo el margen ni usar estos retornos para modificar el firme. El ajuste ya publicado eleva en el Simulador en torno a 32–34 cm esos dos puntos, frente a unos 2 cm en el más próximo al borde. La diferencia restante queda localizada donde el relieve transita hacia el camino; no demuestra la altura de un escalón moderno.

**Decisión:** conservar el ajuste y la franja baja. Para probar otro cambio, limitarlo al flanco expuesto cerca de la estación 96 y aportar un contraste actual del contacto con el camino, además de verificar que no mueve el firme ni cubre fábrica.

La nube de 2023 es anterior a la adecuación de 2024–2025. Datos de suelo ICV / PNOA / SCNE, CC BY 4.0; recorte cartográfico y anotaciones propios. No se toca la maqueta, las murallas, la navegación ni la web pública.
