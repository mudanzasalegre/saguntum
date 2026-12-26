# Jesús Obrero: silueta del campanario · El Port de Sagunt

Se corrige únicamente el volumen exterior de la torre (referencia catastral 8648101YJ3984N, parte 4). La nueva silueta se sitúa entre el ábside curvo y el bloque parroquial junto a Arquitecte Alfredo Simón. La planta, rasante, colisiones y accesos no cambian. No se recrean huecos, acabados ni una cruz sin evidencia suficiente.

La altura **interpretativa**, 27,1 m sobre el terreno local, toma la mediana de 11 celdas interiores del MDS normalizado ICV 2015 (hoja 0668, malla 1 m); es una referencia de modelado, no una cota certificada ni de obra actual. La [ortofoto ICV 2025 de 15 cm](https://dadesobertes.gva.es/es/dataset/ortofoto-de-2025-de-la-provincia-de-valencia-en-rgbi-y-de-15-cm-de-resolucion) permite contrastar la planta. La [fotografía publicada en febrero de 2021](https://www.levante-emv.com/morvedre/2021/02/24/fallece-parroco-ejercio-12-anos-35377629.html) documenta el remate plano; no permite medirlo ni reconstruir el pie.

## Comportamiento y comprobación

- Cerca se prolonga la huella exacta, sin techo intermedio. Lejos, la silueta sólo se añade en las reservas de esta rama que carecen de ella. El recorte de la malla lejana evita duplicar la parte contigua ya representada. No modifica la selección de capas.
- A/B en Atlas progresivo y Simulador (WebKit WPE emulado, 1440 × 900): cinco encuadres por visor, incluidos entrada y salida del sector 16_0. Se compararon los fotogramas presentados, la carga del sector, la silueta general y los dos encuadres a pie. 20 muestras sin errores JS ni peticiones fallidas. El candidato conserva un solo volumen durante el cambio de nivel de detalle.
- A/B del plano alternativo (375 px, perfiles móviles emulados): cuatro arranques, capturas idénticas entre brazos dentro de cada visor, sin peticiones del modelo o del trabajador de edificios. Los ensayos no acreditan Safari físico, WebGPU ni el Atlas clásico.

Esta corrección es exclusiva para la rama de recopilación. El Site público v91 tiene distinto constructor y ya incluye la pieza lejana con altura anterior en el suplemento Puerto; no debe trasladarse esta adición sin reconciliar antes qué fuente controla esa pieza.
