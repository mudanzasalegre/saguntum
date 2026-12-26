# Luis Cendoya: recuperar la cubierta inclinada ya presente en v91

Sector prioritario Puerto, zona B, finca 8339509YJ3983G (parte 2). La ortofoto y una fotografía catastral del frente, contrastada con una vista de calle de agosto de 2022, permitieron distinguir la vivienda de dos plantas. No se asignan balcones a una arista ni se afirma una cota real. Esta revisión recupera el perfil que ya conserva la publicación v91, no reconstruye una cubierta nueva para esa publicación.

## Cambio acotado

- Base rama: 70c64f489bca64cef94077a91faacdff4c1fbaf0. Fuente publicada: 135e0abf64cab3ed1169c412b163d8a2b34328e3.
- Único dato: `dist/assets/territory/building-fabric/2_0.bin`, fila 957 del sector `16_2`, ID `cat-8339509YJ3983G_part2-0`, campo 3: de `null` a `[-0.51873,0.85494,-0.0,0.3728]` exactamente v91.
- Blob base 0e0a0ad43de4dd310b0e0c84158620277e8e0c64; restaurado b28b3a77a6297417e442e2fc3013b8c8f788a09e, SHA-256 79a21e368d1091e7e6dd4f33a9a60edf620e8e8519f6359dceb172e161e002c6. +23 bytes comprimidos. El resto de los datos descomprimidos es idéntico.
- Huella, acceso, ruta, cota final, vecinos, portal, colores y cuatro huecos de dos plantas quedan intactos; desaparecen dos falsas ventanas de la tercera planta que quedaban por encima del alero. El Atlas clásico tiene otra fuente y no se modifica.

## Evidencia de aceptación, 22 dic 2026

CPU, workers v91 y rama, tres terrenos (incluido Puerto 5m del release), control de dos vecinos, ciclo overview/Street/Fine/Street. Street 30→30 triángulos; Fine 126→94. El piso del modelo es 5,988 m y cota final 14,988 m, sin alteraciones; alero e1 13,067–13,117 m. Son cotas del modelo, no una medición in situ.

WebKit WPE, WebGL2 local, 800×600 calidad 1: ocho capturas 3D con cámaras fijas, ready, pending=0, fabric settled, 22 sectores de edificios y 8 de viario, sin errores JS. En el acercamiento, 52 edificios y 12 chunks, 346→344 aperturas; ambas comparativas tienen 19.085 píxeles de escena distintos y 14.506 con diferencia >10, bbox [327,191,554,398], localizada en cubierta, fachada y su sombra. En la vista intermedia, 54 edificios, 342 aperturas y 12 chunks idénticos; bbox del cambio [380,259,448,326] en ambos visores. Plano 2D: cuatro arranques ready, sin solicitar el binario, capturas base/candidata RGB idénticas. Las primeras capturas de calidad 2 con carga pendiente se excluyen. No es prueba en dispositivo físico ni en WebGPU.

[Comparativa Atlas progresivo y Simulador](cendoya-tejado-visores.webp) (arriba Atlas, abajo Simulador; izquierda base, derecha candidato; SHA-256 7a577c8b15ebd9311d6f58222703becceb559cbc896be3130c4f152b14070769).

Fuente de observación: [fotografía de fachada Catastro](https://ovc.catastro.meh.es/OVCServWeb/OVCWcfLibres/OVCFotoFachada.svc/RecuperarFotoFachadaGet?ReferenciaCatastral=8339509YJ3983G); ICV 2025 y vista manual de agosto 2022. No se copia ninguna imagen externa en el producto.
