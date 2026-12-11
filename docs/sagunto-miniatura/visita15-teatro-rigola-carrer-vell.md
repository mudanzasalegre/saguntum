# Visita 15 · Rigola junto al Teatro, Carrer Vell del Castell

Junto a la cávea, el asfalto deja de encontrarse directamente con el borde: la maqueta incorpora una banda de rodeno con sus juntas. Es un tramo de unos 19 m en el lado del Teatro, entre las inmediaciones de 04-A y 04-B. No completa la curva oeste ni representa la rigola de granito del lado opuesto.

- [D06-II, EP.01 y EP.08, expediente 8/25-C, PDF 1 y 8](https://contrataciondelestado.es/FileSystem/servlet/GetDocumentByIdServlet?DocumentIdParam=zWWxIMrr6WjF1fvYCbnQQHlPfqYXOGNofWNYwUDrmQiC%2Fd4wsQCdTAKbl%2BA%2BsXM9BJbmxDNhpUX3c781lCdq%2Fr%2BEXtChEKU0dXUfMEFdo1C1aXEvq3KHa%2FAEHgtDrQw0&cifrado=QUC1GjXXSiLkydRHJBmbpw%3D%3D). La sección CC diferencia una banda de rodeno de unos 45 cm en el lado del Teatro y otra de granito de unos 30 cm al otro lado. Sólo se representa una parte de la primera.
- [Memoria D01, PDF 35 y 47–48](https://contrataciondelestado.es/FileSystem/servlet/GetDocumentByIdServlet?DocumentIdParam=LhTT7AhH9rBTAdM2oBjLZhzZdPHVuhvmXAT8S7xmF8rNEICiQcz82zD6f9KpuMBs1HxIZysegCvMkRg4GFXIaSgl%2B3Wj9xNe5QAHnsLPSArVTD3T98KC0nSgQFM0q%2B5s&cifrado=QUC1GjXXSiLkydRHJBmbpw%3D%3D). La zona 05 especifica adoquines de arenisca de 16×10 cm, con juntas de 6 a 10 mm. Tamaño y anchura de banda guían la maqueta; el aparejo y color son de elaboración propia.
- [Recepción municipal de marzo de 2026](https://aytosagunto.es/es/actualidad/2026-03-30-el-ayuntamiento-de-sagunto-finaliza-las-obras-para-mejorar-el-entorno-monumental-del-castillo-y-del-teatro-romano/). Confirma que se actuó en los bordes de la calzada, pero no ofrece un levantamiento de su ejecución. Las imágenes del acto no se han usado como prueba del detalle de esta franja.

## Colocación y límites

Se usa el plano para determinar el tramo y el lado, y el borde de la calzada ya dibujada en cada visor para encajar la banda. No se fuerza el trazo cuando la curva del plano y la de la maqueta discrepan. Cada adoquín se recorta contra los triángulos reales de la calzada y queda milímetros por encima de su plano; no se cambia el eje, el ancho de la calzada, el terreno ni las superficies usadas al caminar. La banda sólo se muestra en el Teatro actual.

La [prueba geométrica](../../research/validation-v49/theatre-rear-rigola.mjs) usa la polilínea del tramo de la red, descarta vías ajenas, y verifica que todos los vértices están en el lado correcto, dentro de la franja y a 7–11 mm del plano de dibujo. En esta prueba el recorte cubre 18,57 m de longitud de referencia.

[Comparación en Atlas y Simulador](visita15-teatro-rigola-carrer-vell-visores.webp). Capturas WebGL2 desde cámaras de comprobación, no nuevos puntos de la visita.

En el Simulador se aplica la época directamente al cambiar la vista, no al siguiente movimiento de cámara. Si se descarga la calle y vuelve a entrar en escena, el acabado recupera el estado de la época seleccionada. La prueba cubre la descarga y recarga de la malla, además del recorte de la superficie.

Verificado en los dos visores: el borde aparece en «Actual», se oculta en «Antes de la reforma» y reaparece al volver al estado actual. En el Simulador se comprobó la secuencia completa sin descargar el sector ni recolocar la cámara tras el cambio.
