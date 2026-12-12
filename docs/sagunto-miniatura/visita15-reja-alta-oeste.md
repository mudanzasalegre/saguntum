# Teatro Romano · La reja del acceso alto oeste

![Lectura 3D de la reja desde el frente y en oblicuo](../../dist/assets/visitas/theatre/fotos/reja-alta-oeste-lectura.webp)

## Qué está documentado

- La [memoria municipal del proyecto, zona 08, p. 35 (PDF 40)](https://contrataciondelestado.es/FileSystem/servlet/GetDocumentByIdServlet?DocumentIdParam=LhTT7AhH9rBTAdM2oBjLZhzZdPHVuhvmXAT8S7xmF8rNEICiQcz82zD6f9KpuMBs1HxIZysegCvMkRg4GFXIaSgl%2B3Wj9xNe5QAHnsLPSArVTD3T98KC0nSgQFM0q%2B5s&cifrado=QUC1GjXXSiLkydRHJBmbpw%3D%3D#page=40), registrada el 23 de octubre de 2023, muestra desde fuera la antigua pasarela y el hierro en abanico bajo el arco. La barandilla de la pasarela tapa parte de los paños inferiores.
- La [foto de Pieter van Everdingen del 25 de febrero de 2020](https://commons.wikimedia.org/wiki/File:Sagunto_-_Roman_Theatre_-_Iron_Fence_-_20200225_PvE_(Q3896297).jpg) muestra desde dentro aros, radios, dos hojas con rombos y un encuentro central. El patrón es compatible con el de la zona 08 en la memoria. La ficha de la foto no aporta un número de boca; no la asignamos a un aditus inferior. La versión WebP existente se conserva con atribución y CC BY-SA 4.0.
- La [recepción municipal de marzo de 2026](https://aytosagunto.es/es/actualidad/2026-03-30-el-ayuntamiento-de-sagunto-finaliza-las-obras-para-mejorar-el-entorno-monumental-del-castillo-y-del-teatro-romano/) cita la mejora del acceso a la cávea oeste. No certifica que esta reja permanezca exactamente igual. La foto de la memoria se enlaza, no se reproduce.

## Qué añade la maqueta

La galería de **Pórtico superior** reúne la vista frontal y en oblicuo, la foto interior con sus créditos y la referencia exterior. Desde **Vomitorios** se puede contrastar la foto interior con la memoria, sin trasladar la reja a ese punto de cámara.

La [pieza Three.js](modelos/teatro-z08-reja.mjs) separa las dos hojas de rombos, el marco y el remate de radios. Se encaja en el ancho y la altura del vano de la maqueta; el número y espesor de las barras, la proyección respecto al muro y las dovelas neutras no son medidas de la obra. No hay bisagras, cerrojo ni anclajes reconstruidos sin evidencia. Es una consulta documental de 2020–2023, no una geometría de tránsito ni una pieza del modo «Antes de la reforma».

## Comprobaciones

- Con la versión de Three.js del Atlas: 84 diagonales en dos paños y 114 segmentos de abanico, rayos de prueba distinguen el vacío central del montante. Las dos vistas mantienen la separación entre hierro y encuadre neutro.
- En los componentes de galería del Atlas y del Simulador, a 390 y 980 px: apertura de ambas paradas, carga de la lámina y de la foto vigente, enlace a la página 40 y advertencia de fecha. Se mantienen los 16 identificadores de paradas. No se han modificado los modelos georreferenciados, el recorrido, las colisiones, el terreno ni el Site público.
