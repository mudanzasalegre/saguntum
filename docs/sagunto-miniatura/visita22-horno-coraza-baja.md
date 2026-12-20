# Visita 22 · La coraza baja, gris azulado junto a los conductos claros

**Paradas 04 y 07 · acabado interpretativo.** En las fotos de cerca, la chapa exterior detrás de los codos del aire tiene un matiz gris más azulado que los tubos claros. En la maqueta ambos tendían al mismo gris verdoso. Se separa ligeramente su lectura sin retocar la geometría, los codos, boquillas, terreno o la vista interior.

- [María Sanz, IMG_20250725_191136, publicada el 23/10/2025](https://media.traveler.es/photos/68da9fe98c432f8b0d501065/master/w_1600,c_limit/IMG_20250725_191136.jpg). Chapa dentro de [1027,624,1090,684] y caras claras junto a la vista de entrada. SHA-256 493db3e846e03402df22d7c6e575c46cd6c754c84991ca2eff5317c38a6d9c61.
- [19Tarrestnom65, foto 36, 2/06/2023](https://commons.wikimedia.org/wiki/File:Alto_Horno_n2_Puerto_Sagunto_36.jpg). Chapa sobre el portal (derivado 960 × 1280, [138,309,246,364]) y tomas circulares. SHA-256 del JPEG de inspección 1bc646152c0f01f9717c816941ac64af150d72745f140a879e572f6ce0b248de.
- [Diana Sánchez Mustieles, foto 19, octubre de 2012](https://patrindustrialquitectonico.blogspot.com/2012/11/visita-al-horno-alto-de-puerto-de.html). Contraste de perfil, chapa [913,1097,971,1157] frente al codo claro. SHA-256 9ddd7dee41143b47d5ccdc322f10bfb5b6453504ac6ea14e2c433e3d34602d44.

Comparación reproducible con 3 recortes de chapa y 3 de tubo en cada imagen. La diferencia de mediana de (B−G)/(R+G+B) entre grupos tiene el mismo signo en las tres tomas (+0,0055, +0,0507 y +0,0564, respectivamente); su magnitud varía mucho con luz, tono y cámara. Es evidencia de contraste **relativo**, no de un color de pintura medido. No se toca el acabado interior ni se copian imágenes o muestras a texturas.

## Implementación y prueba

Sólo cambian valores de color por vértice en los dos lotes exteriores de la coraza, concentrados en las cotas digitales próximas a las toberas. Se mezcla el tono de forma gradual por altura, no se perfila un límite histórico de repintado. No se cambia el material base, textura, brillo, rugosidad, luces ni color por periodos (al activarlo la coraza vuelve a usar el color didáctico sin matiz). La textura procedural y el envejecimiento existente se mantienen.

- 6.372 vértices reciben matiz; 7.398 de esos lotes y los restantes 118 lotes conservan todos sus atributos. Posiciones, normales, UV, 120 lotes y el total de triángulos, posiciones de cámara, planta, definición de puertas, luz y barreras se mantienen. El Atlas nativo y el constructor del worker calculan valores exactos iguales. La ida y vuelta material↔periodos conserva ambos estilos.

![Antes y después en Atlas progresivo y Simulador](visita22-horno-coraza-baja-visores.webp)

La coraza queda ligeramente más azul, sin alterar los codos claros. La imagen de control del revestimiento interior quedó idéntica en cada visor. Se mantuvo el salto de Toberas a Revestimiento y vuelta en 3D y en plano; también pasaron las ocho paradas del recorrido de comprobación en cada visor y sus alternativas en plano. [Pruebas](visita22-horno-coraza-baja-prueba.json). Son pruebas en WebKit emulado; no se afirma comprobación visual en Atlas clásico, Safari físico ni WebGPU.
