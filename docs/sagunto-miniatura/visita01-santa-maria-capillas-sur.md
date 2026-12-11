# Visita 01 · Santa María · dos compartimentos de la Epístola

La maqueta repetía la misma crucería, con dos nervios diagonales y clave central, en los catorce recintos laterales. El plano de Cabrera de 1987 y la planta dibujada por Juan Gomis publicada en 2000 no trazan esa X en dos recintos del costado de la Epístola (Mediodía), entre los pies y el vestíbulo de la portada lateral. En los recintos de enfrente sí la dibujan.

## Qué se ha cambiado

- **Sólo los dos recintos del lado sur:** se retiran los nervios diagonales y sus claves genéricas. Se conserva el apoyo en los cuatro bordes. El paño pasa a leerse como una superficie continua en los dos visores. En el modelo son los intervalos 2 y 3 de `chapelEnds`, entre z = −15,65 y −3,45 m; no son números históricos ni de la visita.
- Se mantienen los otros doce recintos, los arcos de entrada y sus huecos, los dos vestíbulos, la cubierta exterior y las dieciséis paradas. No se abre un itinerario físico nuevo. **Corte** sigue ocultando el paño y dejando los soportes.
- La forma y la cota precisas de los paños todavía no están medidas. Cabrera describe tanto bóvedas vaídas como de cañón en el costado sur. Sin una foto anclada o un levantamiento de cada recinto, no se afirma cuál es cuál, ni se cambian el arco, la advocación o el mobiliario.

## Fuentes

- Valentín Cabrera Fombuena, *La iglesia parroquial de Santa María de Sagunto*, ARSE 22 (1987), planta en p. 32 impresa, p. 10 del PDF. [Facsímil del Centro Arqueológico Saguntino](https://www.centroarqueologicosaguntino.es/uploads/descargas/295_23_La_Iglesia_parroquial_de_Santa_Maria_de_Sagunto_22.pdf#page=10). [Transcripción de la parroquia](https://santamariasagunto.wordpress.com/historia/) para la descripción de las capillas.
- Juan Gomis, planta y sección en Arturo Zaragozá Catalán, *Arquitectura gótica valenciana* (2000), p. 74 impresa / 76 PDF. [Publicación del autor](https://www.academia.edu/6925675/2000_Arquitectura_G%C3%B3tica_Valenciana).
- [Foto de Joanbanjo de una capilla lateral](https://commons.wikimedia.org/wiki/File:Capella_lateral_de_l%27esgl%C3%A9sia_de_santa_Maria_de_Sagunt.JPG), 2011. Contraste de material y nervaduras donde sí existen; el ángulo no identifica ninguno de los dos recintos modificados. Los planos y la foto se usan como referencia, no como textura.

## Comprobación

[Antes y después en Atlas y Simulador](visita01-santa-maria-capillas-sur-visores.webp), mismas cámaras. WebGL2 en el constructor del Atlas y en el Simulador. Los 686 rayos verticales (49 por recinto) encuentran el paño; los doce recintos no modificados coinciden en todos los puntos muestreados, y en los otros dos la variación máxima muestreada es de 0,089 m. Se verifican 119 lotes de mallas sin cambios, 25 vanos, 16 paradas y conmutación de Corte. En el trabajador de producción del Simulador se comprueba la reducción de 2.400 triángulos de nervios y claves; acabados, óvalos de los pies y pavimento de referencia se mantienen. La fototeca compartida no cambia.

La visita sigue abierta: queda contrastar detalles de las capillas que no tienen referencia inequívoca y seguir con exterior, accesos, entorno y continuidad con Plaça Major.
