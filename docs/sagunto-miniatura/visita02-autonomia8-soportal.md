# Visita 02 · soportal de Autonomia 8

Al pie de los balcones se recupera el paso cubierto de Autonomia 8. Antes una pared genérica ocupaba su frente y otra separaba los dos cuerpos. Ahora la galería tiene dos columnas de piedra, dintel, techo y pavimento que sigue el terreno. Se recorren sus dos tramos sin atravesar el muro del fondo ni las columnas.

## Fuentes y alcance

- [Ficha municipal 132](https://aytosagunto.es/media/y1zhyqmy/04-95pl_tomoi_opt.pdf#page=132): Autonomia 8, manzana 34596, parcela 10; soportal con columnas y fotografía de esquina. No es el soporte del nº 17, que se conserva en esta revisión.
- El tramo se registra sobre los dos cuerpos del Catastro que asoman a la calle, corroborados por [ICV 2025](https://datos.gob.es/es/catalogo/a10002983-ortofoto-de-2025-de-la-provincia-de-valencia-en-rgbi-y-de-15-cm-de-resolucion). La foto municipal y el contraste a pie de agosto de 2022 ayudan a distinguir el soporte de esquina y el intermedio. Se reconstruye la fábrica visible, no se incorporan imágenes ni datos de medición del panorama.
- Los ~7,7 m de frente corresponden al registro de la huella modelada. Perfil de las columnas, sección del dintel y cotas menudas son aproximaciones. No se garantiza el acceso efectivo en la calle ni se inventa el interior. Quedan fuera la logia alta y los detalles no documentados del muro de fondo.

## Comprobaciones

- [Antes y después en Atlas y Simulador](visita02-autonomia8-soportal-visores.webp), misma cámara dentro de cada pareja.
- Pruebas sobre el suelo, el techo, la continuidad entre cuerpos y la colisión de las dos columnas. Se mantienen los balcones, la huella, la cubierta y el portal del Almudín. La maqueta ligera y el catálogo móvil conservan sus bytes.
- El Simulador lee el pavimento de la galería y distingue el paso libre y las columnas con su cálculo de navegación. Estas comprobaciones son del modelo, no una evaluación de accesibilidad del edificio.

```bash
node research/validation-plaza-sur/autonomia8/validate-autonomia8-east.mjs
node research/validation-plaza-sur/autonomia8/validate-autonomia8-porch.mjs
```
