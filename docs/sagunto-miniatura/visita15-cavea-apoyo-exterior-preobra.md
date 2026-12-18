# Visita 15 · El encuentro exterior del graderío anterior a 1990

En la cávea de **Antes de la reforma**, la tierra digital se dibujaba delante de algunas huellas en el flanco oeste y cortaba la superficie curva al pie del muro alto en el Atlas. La tierra y la arquitectura son dos mallas distintas; no era un relleno arqueológico. Al corregir su contacto se vuelven a leer las filas y el borde de la plataforma, con la piedra y los huecos intactos. Se mantienen los tramos donde la tierra queda por debajo de la piedra y no se añade una escalera ni un paso.

## Fuentes y alcance

- [Antonio Almagro, sección B, AA-013_08](https://www.academiacolecciones.com/arquitectura/inventario.php?id=AA-013_08), levantamiento publicado en 1979. El perfil distingue el graderío escalonado, la superficie más llana bajo el muro alto y la ladera detrás. La [planta 1, AA-013_02](https://www.academiacolecciones.com/arquitectura/inventario.php?id=AA-013_02) sitúa esos elementos en su arco; no mide todos sus contactos con tierra.
- [Almagro, foto frontal y oblicua, lámina IV del estudio, p. 19 del PDF](https://rodrick.uv.es/rest/api/core/bitstreams/aa8a6ab1-f6c7-427f-b60d-fdeab6c172de/content#page=19): el graderío apoyado en la ladera y el pie de la fábrica se distinguen en dos ángulos. La [panorámica en color de HJPD, mayo de 1979](https://commons.wikimedia.org/wiki/File:Sagunto-1.jpg), ya acreditada en la visita, sirve de contraste visual. No se asigna a cada huella una cota observada a partir de las fotos ni se copian imágenes de archivo.
- Los triángulos del terreno se corrigen sólo donde solapan caras horizontales existentes, dentro de la cávea o de la plataforma. Se conserva el margen de visualización de 4,5 cm; se omiten contactos que exigirían un rebaje mayor de 65 cm. Ambas cifras son **criterios de limpieza de malla**, no profundidades del monumento. Las depresiones fuera de esa unión, los vanos, la coronación, los restos al pie de las jambas y el entorno fuera del teatro no se redibujan.

## Comparación geométrica

![Antes y después, con la misma cámara en ambas versiones. Fila superior: desaparece la tierra que invadía la plataforma al pie del muro. Filas inferiores: vuelven a quedar a la vista las huellas en el flanco oeste.](visita15-cavea-apoyo-exterior-preobra-visores.webp)

Las capturas son de una escena de inspección WebKit que usa la misma geometría, los datos de elevación y el ensamblaje histórico de cada visor. No son fotografías del monumento ni un recorrido a pie. La cámara y la iluminación se mantuvieron en cada pareja.

Sondas fijas sobre 122 huellas del flanco y 296 puntos de la plataforma, con el relieve incluido en el repositorio. Sólo cuenta una ocultación si el terreno superaba la piedra al menos 2,5 cm. En los puntos corregidos la piedra vuelve a quedar por encima del terreno; las cotas de piedra son idénticas antes y después.

| Malla de ensayo | Huellas del flanco recuperadas | Plataforma recuperada | Mayor ocultación base en el flanco / plataforma |
|---|---:|---:|---:|
| Atlas | 19 | 41 | 45,2 / 38,8 cm |
| Simulador | 18 | 1 | 59,0 / 3,6 cm |

El script compara los dos recortes sobre la misma rejilla de cada visor. Conserva índices, UV, coordenadas en planta y límite de recorte. Cambian sólo las alturas de 81 vértices en Atlas y 178 en Simulador, en los triángulos solapados y sus vértices compartidos. El modelo actual, el tablero de 1970, las cámaras, la secuencia de paradas y el contexto exterior no se modifican. Se conserva la prueba del tablero, sus cinco peldaños y los tres vanos; al salir, Atlas restaura la malla actual. No es una comprobación presencial de accesibilidad ni de Safari físico.

Base: `a174d678445f62a0da248a5fb60bc96623434dbb`. Pruebas: `node research/mobile-atlas/theatre-ground-contact.mjs`, `node research/mobile-atlas/theatre-epoch-fabric.mjs`. No se publica el Site.
