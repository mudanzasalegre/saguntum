# Teatro · rejilla en la pasarela 04-B del Carrer Vell

La pasarela trasera deja de parecer una chapa maciza con franjas. El suelo se ve como una rejilla galvanizada: se lee el terreno bajo la malla, también en el brazo que gira hacia la calle. El marco, los soportes, la barandilla y la rasante del modelo se conservan.

![Comparación de la plataforma opaca y la rejilla visible en el modelo](visita15-carrer-vell-rejilla-04b.webp)

*Render del componente aislado, con fondo de ensayo y cámara fija. No es una fotografía, una comprobación presencial de la obra ni una captura del Site público.*

## Alcance de las fuentes

- [Mediciones del proyecto RACONS, D02, p. 110 del PDF](https://contrataciondelestado.es/FileSystem/servlet/GetDocumentByIdServlet?DocumentIdParam=LBScvu%2Bq54EtpNKsRhxlqZuYpVoTeYQqHSzHKWlTsMVmI4TGVlFETH60pU2%2FlFMt97ssx%2F3w9SL7UAfbjRQ8pZyaszU4cHalid1z3RnQ8CAC1%2FzDIE0Kw%2FPWNnLS0Z0z&cifrado=QUC1GjXXSiLkydRHJBmbpw%3D%3D#page=110): la partida 5.8 especifica malla nominal 35 × 70 mm para la pasarela oeste 08 y la trasera 04-B. La 04-A tiene otra malla (partida 5.9, 34 × 38 mm), así que no recibe este acabado. El detalle CO.01 de [Planos II](https://contrataciondelestado.es/FileSystem/servlet/GetDocumentByIdServlet?DocumentIdParam=zWWxIMrr6WjF1fvYCbnQQHlPfqYXOGNofWNYwUDrmQiC%2Fd4wsQCdTAKbl%2BA%2BsXM9BJbmxDNhpUX3c781lCdq%2Fr%2BEXtChEKU0dXUfMEFdo1C1aXEvq3KHa%2FAEHgtDrQw0&cifrado=QUC1GjXXSiLkydRHJBmbpw%3D%3D#page=13) identifica la rejilla como elemento separado.
- La [recepción municipal de marzo de 2026](https://aytosagunto.es/es/actualidad/2026-03-30-el-ayuntamiento-de-sagunto-finaliza-las-obras-para-mejorar-el-entorno-monumental-del-castillo-y-del-teatro-romano/) confirma que se sustituyeron las rampas provisionales de la parte posterior. No confirma el despiece, el sentido de cada pletina ni el producto instalado. El paso 04-B se representa según proyecto. No se asignan las fotos de las escaleras junto al foro a esta pasarela.
- Sólo se cambia 04-B. La 08 queda pendiente de su propio contraste: el recuento en la partida 5.7 no es suficiente para alterar sus peldaños ni sus medidas.

## Verificación

- Las superficies superior e inferior conservan sus vértices. La máscara se aplica al render, no a la superficie que detectan los rayos. Se retiran 768 triángulos de las antiguas barras decorativas. Se preservan las superficies de apoyo de la maqueta, las huellas de plano y los componentes no afectados; no se abre una ruta nueva.
- En la zona de la plataforma, 788 rayos por cada visor coinciden con la superficie anterior al margen de las barras decorativas (diferencia menor de 1,5 cm). La misma textura RGBA de 64 × 64 px llega al Simulador por el serializador del Worker; los dos renders del componente coinciden píxel a píxel en la prueba WebGL.
- Enlace del proyecto comprobado en ambos paneles, a 390 y 980 px. Se conservan las 16 paradas. Prueba de componentes, no del Site completo.
