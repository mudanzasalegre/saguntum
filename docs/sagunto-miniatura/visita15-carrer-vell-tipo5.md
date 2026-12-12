# Visita 15 · Carrer Vell, reja del pretil bajo (zona 05)

![Comparación de la geometría central de Atlas y Simulador, con y sin la reja](visita15-carrer-vell-tipo5-contraste.webp)

## Qué cambia

En el borde de la calzada que mira a la cávea, el pretil bajo que ya existía en el modelo muestra ahora un **fragmento central de la reja tipo 5**, de 3,30 m. Sus dos pletinas siguen la pendiente del borde modelado; las varillas se conservan verticales. La coronación de la reja queda a 0,80 m por encima del pretil y el borde inferior de la pletina baja a 0,08 m de él. Las pletinas dibujan 50 × 10 mm y las varillas de 12 mm de diámetro, con aproximadamente 10 cm de paso. El lacado oscuro es una aproximación visual. No es el muro alto de la cávea, ni la barandilla de la pasarela alta oeste (zona 08).

## Fuentes y alcance

- [Ayuntamiento de Sagunto · Proyecto de accesos, EP.08](https://contrataciondelestado.es/FileSystem/servlet/GetDocumentByIdServlet?DocumentIdParam=zWWxIMrr6WjF1fvYCbnQQHlPfqYXOGNofWNYwUDrmQiC%2Fd4wsQCdTAKbl%2BA%2BsXM9BJbmxDNhpUX3c781lCdq%2Fr%2BEXtChEKU0dXUfMEFdo1C1aXEvq3KHa%2FAEHgtDrQw0&cifrado=QUC1GjXXSiLkydRHJBmbpw%3D%3D#page=8), septiembre 2023: planta, sección longitudinal AA’ y transversal CC’ de zona 05. El tramo señalado como 37,98 m en la lámina no es la longitud del fragmento del modelo.
- [Detalle CO.01](https://contrataciondelestado.es/FileSystem/servlet/GetDocumentByIdServlet?DocumentIdParam=zWWxIMrr6WjF1fvYCbnQQHlPfqYXOGNofWNYwUDrmQiC%2Fd4wsQCdTAKbl%2BA%2BsXM9BJbmxDNhpUX3c781lCdq%2Fr%2BEXtChEKU0dXUfMEFdo1C1aXEvq3KHa%2FAEHgtDrQw0&cifrado=QUC1GjXXSiLkydRHJBmbpw%3D%3D#page=13), tipo 5: pletinas, varillas, montantes, apoyo sobre el murete existente. Los extremos del fragmento y la fase de las varillas no son un inventario de la obra ejecutada.
- [Recepción municipal, 30 de marzo de 2026](https://aytosagunto.es/es/actualidad/2026-03-30-el-ayuntamiento-de-sagunto-finaliza-las-obras-para-mejorar-el-entorno-monumental-del-castillo-y-del-teatro-romano/): confirma las actuaciones de borde y las barandillas del conjunto, no la longitud ni las cotas exactas de este tramo.
- [SANTINEBOT, panorama del Teatro de septiembre de 2026](https://s2.wklcdn.com/image_78/2344234/285934064/165344501.jpg): buena lectura del muro curvo y el encuentro con la calzada. La reja más próxima pertenece a otra escalera, no se usa como prueba dimensional de la tipo 5. Foto enlazada sin redistribuirla.

El fragmento no cambia el modelo anterior a 1990; se oculta con el grupo moderno igual que la rigola y el pretil. No añade colisión, cambia la calzada o certifica accesibilidad. Falta registrar la continuidad del tramo largo (alineación, interrupciones y extremos) con evidencia posterior a la obra.

## Comprobación

Con la vía 163560117 de la cartografía local, el sector de red del Simulador y el relieve regional de 2 m, se ejecutaron los generadores de geometría de ambos visores. En cada uno, los 744 triángulos nuevos dieron comprobación vertical sobre la coronación anterior y la altura del detalle se mantuvo entre 0 y 0,80 m (tolerancia numérica menor de 0,01 mm). Se verificó que todas las posiciones y colores de las caras anteriores del pretil y las rigolas, y los vértices de las calzadas, no cambian. Se ensayó la gestión de visibilidad del Simulador al cambiar de época y al reenganchar la malla. En Atlas, la malla sigue bajo el mismo identificador que oculta el selector de época. La lámina es una vista aislada de las mallas reales producidas por ambos generadores, no una captura de la app completa ni una comprobación móvil.
