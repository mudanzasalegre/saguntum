# Sector 21 · Pavimento de Plaça de l’Hospital

Esta primera corrección de modelo cubre **148,09 m² de la zona interior** de la plaza. No añade una calle por el eje peatonal ICV ni altera la rasante, la colisión, la navegación, las fachadas, el arbolado o el encuentro con Cavallers.

- **Referencias:** [ortofoto ICV 2025, 15 cm](https://datos.gob.es/es/catalogo/a10002983-ortofoto-de-2025-de-la-provincia-de-valencia-en-rgbi-y-de-15-cm-de-resolucion), para acotar un interior conservador, y [foto a pie, diciembre de 2021](https://s1.wklcdn.com/image_43/1302911/90373989/59017984.400x300.jpg), para identificar el acabado enlosado gris cálido. Ver [contraste de plaza y red](sector21-hospital-tarongers.md). El dibujo de las losas se genera localmente, sin píxeles de la foto ni atribuir un despiece medido.
- **Límite:** el [contorno en EPSG:25830](../../dist/js/sagunto-hospital-paving.js) tiene un margen de 4,03 m hasta el eje de red más próximo (4 m de ancho de calzada en esa fuente) y de 2,90 m hasta la huella de edificio más cercana en la tesela territorial. El borde de ladrillo, los alcorques y desniveles puntuales no se reconstruyen en esta tanda; faltan sus dimensiones y límites completos.
- **Implementación:** una misma teselación se adapta a la superficie de cada visor, con un suplemento visual de 10,5 cm sobre su muestreo. Respeta las huellas servidas; no es una nueva superficie de tránsito.

## Comprobaciones

- Capturas locales comparadas con la misma cámara en cada visor: E733256/N4395785, mirando al interior a altura peatonal. En Atlas, la zona delimitada pasa de terreno ocre a losas; en Simulador cubre parte de la mancha oscura junto al arbolado. No se extendió el contorno a la zona que queda sin contrastar.
- Simulador en WebGL2, con edificios `6_-2` y red `3_-1` cargados; Atlas comprobado con su visor local. No se ha certificado el backend WebGPU.
- 23 pruebas Node de geometría y regresión de los sectores 20/21; la malla pasa comprobaciones de área, orientación, adaptación de cotas, recorte y rechazo de cotas inválidas.
- El sector 21 sigue abierto. En Tarongers los encuadres locales de ambos extremos muestran la geometría existente, pero la cobertura visual difiere entre visores. El siguiente contraste debe separar material/solape de terreno del trazado y de los cambios de nivel reales.

También se comprobaron encuadres aéreos en los dos visores. Las sesiones locales registraron cero errores de página. El contorno queda dentro de la plaza en las vistas aéreas, sin tapar la calzada diagonal.

![La misma vista peatonal, antes y después, en Atlas y Simulador](sector21-hospital-comparacion.webp)

**Paso posterior:** [continuidad del pavimento norte con tres ortofotos](sector21-hospital-pavimento-norte.md).
