# Santa María · pilastra baja al pie de la escalinata

**Visita 01, parada 5 («Escalinata»).** Mirando desde Plaça Major hacia la portada del Evangelio, el tramo que arranca de la plaza acaba junto a una pieza pétrea de frente liso y pie abierto con acanaladuras. Es una pieza baja unida al pretil inclinado, no el remate alto junto al crestón. No se repone ningún adorno desaparecido.

Dos referencias del mismo extremo, sin reutilizar imágenes:
- [Google Street View, agosto de 2022](https://www.google.com/maps/@?api=1&map_action=pano&pano=_q_VlIQ0oKwZLPNsyWLrlg&viewpoint=39.6792045,-0.2787831&heading=256&pitch=-4): se ve el brazo oriental desde su pie, la pieza acanalada y el pasamanos mural.
- [Recorriendo Europa, «Portada lado del Evangelio» (foto 233) y «Escalinata» (234)](https://www.recorriendoeuropa.es/2026/09/iglesia-de-santa-maria-sagunto-valencia.html): las dos tomas oblicuas del frente y del costado distinguen el pie del pretil y la unión de la coronación inclinada. La fecha de captura consignada en ambos EXIF es 18 de abril de 2024; el artículo se publicó en septiembre de 2026.

La maqueta conserva la escalinata existente y añade sólo el frente y la base de esa pilastra, con una forma aproximada anclada al borde del terreno actual. No cambia la huella, la sección de paso, los peldaños, el rellano, el umbral, las cotas del terreno ni el remate alto. La vista también acredita la existencia de un pasamanos mural, pero no se ha modelado: falta fijar su unión con la base del muro y sus remates. No se transforma el número aparente de líneas en un recuento de peldaños ni se certifica accesibilidad.

## Control del candidato

`node research/test-santa-maria-east-terminal.mjs /ruta/al/santa-maria-context-antiguo.mjs` compara la geometría con el módulo anterior (Three.js vendorizado). En el terreno de origen quedan 48 superficies de simulación, no 48 peldaños medidos, y 32 mallas de contexto sin cambios; dos terrenos de prueba adicionales también conservan todas las mallas previas. En cada caso nueve rayos comprueban que la pilastra no invade la franja de paso. El plano, parches de terreno, cámaras y remate alto coinciden con la base. En la proyección UTM de los visores nativos también se conservan las 49 superficies simuladas antes y después; se obtienen del relieve propio de esa ruta, no de un recuento en obra. No se ha sustituido el contexto de fondo precalculado.

![Antes y después de la pilastra al pie del pretil: Atlas y Simulador](./visita01-santa-maria-pilastra-oriental-visores.webp)

La parada 5 se ha comprobado en **Atlas progresivo y Simulador** desde la plaza y desde el perfil exterior, en WebGL2 con la misma cámara en cada par. Las vistas muestran el borde de paso y conservan al mismo nivel las huellas existentes. En las capturas cercanas también se aprecia una irregularidad previa en la primera zona de contacto entre peldaños y pavimento: no se oculta con la pilastra ni se corrige sin aislarla. Sin prueba de Atlas clásico ni Safari físico.
