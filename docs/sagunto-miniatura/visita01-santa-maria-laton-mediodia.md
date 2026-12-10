# Visita 01 · Latón de la portada del Mediodía

La puerta sur ya tenía sus dos hojas y cuatro paños, pero el metal se veía liso entre remaches. Los paños superiores incorporan ahora el relieve repetido en escamas, con filas alternas y bordes redondeados. Se conservan las hojas, divisiones, remaches y umbral. El centro de cada campo queda libre: no se han inventado los escudos o figuras que las fotografías parciales no permiten restituir fielmente.

![Antes y después en Atlas y Simulador](visita01-santa-maria-laton-mediodia-visores.webp)

La referencia principal es [la vista frontal de Joanbanjo, del 31 de agosto de 2011](https://commons.wikimedia.org/wiki/File:Portalada_sud_de_l%27esgl%C3%A9sia_de_santa_Maria_de_Sagunt.JPG), contrastada con [su vista oblicua](https://commons.wikimedia.org/wiki/File:Esgl%C3%A9sia_de_santa_Maria_de_Sagunt%2C_portada_sud.JPG), ambas CC BY-SA 3.0. No se distribuye ni se proyecta ninguna foto. El tamaño y la separación de las escamas son una aproximación visual; no una medición de lo existente.

## Comprobaciones

- Solo cambia la malla de latón de la puerta sur: **696 → 7.668 triángulos**, misma caja y posición. La geometría de los demás componentes de la iglesia y las **16 paradas** no cambian.
- Atlas y Simulador WebGL2: tres cámaras comparables en cada visor. El Worker patrimonial carga la misma malla y conserva la cruz y el paso de Cavallers.
- [Prueba del relieve](../../research/santa-maria-v48/validate-mediodia-brass.mjs), 81 comprobaciones de arquitectura, 19 del espacio público y las pruebas propias de la cruz y Cavallers. La malla móvil simplificada y el catálogo son idénticos al regenerarlos; no se ha probado en un teléfono físico.
