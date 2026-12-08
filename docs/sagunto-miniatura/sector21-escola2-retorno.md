# Sector 21 · El retorno del n.º 2 de Darrere l’Escola

La foto catastral de `3457910YJ3935E` (EXIF del 30 de junio de 2014) recoge el paño que mira al este. El cruce decisivo es la imagen de `3457912YJ3935G`, parcela contigua en el contexto de la Judería: en la zona común de las dos tomas coinciden la bajante, el balcón con persiana, la ventana baja y el coche frente al límite. Ese paño blanco está a la derecha del n.º 2 en la foto y corresponde a la finca siguiente, no al n.º 4. La foto del n.º 4 (2014) y su ficha muestran el arco rebajado y la reja alta en otra orientación, al oeste del 2.

Atlas y Simulador reproducen en el retorno el acceso estrecho en el lado norte, las dos rejas sobre el zócalo, las dos pequeñas ventanas bajas y los tres huecos altos que se distinguen en la foto. Tamaños y tonos son aproximados; la foto vecina no lleva fecha EXIF y no se ha contrastado el acabado actual. Las imágenes se usan como referencia, sin copiar píxeles ni distribuirlas.

## Registro de las aristas (ETRS89 / UTM 30N)

- Cuerpo oriental `cat-3457910YJ3935E_part2-0`, desde E733351,50/N4395534,20 hasta E733353,30/N4395541,80. En el Atlas es la arista 5 (cuerda de 7,81 m aproximados); en el Simulador es la secuencia 1–3 (3,18 + 1,43 + 3,20 m). El dibujo se recorta al tramo que corresponde para no repetir ventanas ni continuar por la finca contigua.
- **No se asignan huecos a los 10,50 m de frente sur.** El oeste (5,00 m) y el este (5,50 m) enlazan en E733346,00/N4395534,40 con menos de un grado de diferencia en planta. El marcador ICV 712044 cae allí, no justifica duplicar el acceso oriental. La [ficha 56 del PEPCHAS](https://aytosagunto.es/media/vn4fu3et/04-95pl_tomoiv_opt.pdf#page=56) documenta la finca y un estado histórico, pero no resuelve qué hueco queda a cada lado de la unión actual.
- No se cambia el modelo de la calle, el n.º 4, la finca siguiente ni [la cubierta y el conjunto solar](sector21-escola2-cubierta.md). Se mantienen las colisiones y los niveles.

Fuentes: [Catastro n.º 2](https://ovc.catastro.meh.es/OVCServWeb/OVCWcfLibres/OVCFotoFachada.svc/RecuperarFotoFachadaGet?ReferenciaCatastral=3457910YJ3935E), [Catastro, finca contigua](https://ovc.catastro.meh.es/OVCServWeb/OVCWcfLibres/OVCFotoFachada.svc/RecuperarFotoFachadaGet?ReferenciaCatastral=3457912YJ3935G), [ficha n.º 4](https://aytosagunto.es/media/vn4fu3et/04-95pl_tomoiv_opt.pdf#page=57).

## Comprobación local

El retorno se verificó a altura de peatón en ambos visores; el Simulador estaba en WebGL2. Pasaron 129 pruebas de sector, incluidas las comprobaciones de selección de arista, recorte, dirección y no extensión a la Judería. No es una comprobación en móvil ni en WebGPU.

![El retorno oriental del n.º 2 dibujado en Atlas y Simulador](sector21-escola2-retorno-visores.webp)
