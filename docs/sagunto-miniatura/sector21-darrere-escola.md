# Sector 21 · Darrere l’Escola, las dos caras de la calle

Revisión de la celda D5. Los cinco portales del ICV se cruzaron por número y por referencia con Catastro y con las fichas del [tomo IV del PEPCHAS](https://aytosagunto.es/media/vn4fu3et/04-95pl_tomoiv_opt.pdf). Las grafías de las cabeceras no son uniformes. Se reconstruyeron cuatro frentes de calle dentro de las huellas existentes, no cuatro casas completas. No se modifica la calle, navegación, colisiones, patios, cubiertas o niveles. Los materiales y geometrías de fachada se han dibujado de nuevo, sin copiar las fotos.

| N.º | Portal ICV | Parte de referencia | Pág. PDF | Arista Atlas / Simulador | Cambio |
|---:|---|---|---:|---|---|
| 1 | 709180 | `3457706YJ3935E_part1-0` | 36 | 3 / 2 | Fachada de tono terracota, portón de madera, puerta estrecha, tres huecos altos, zócalo oscuro. |
| 3 | 701492 | `3457705YJ3935E_part3-0` | 35 | 2 / 8 | Revoco claro, puerta estrecha con reja, portón y huecos con persianas; sin anuncios de la foto. |
| 5 | 704788 | `3457704YJ3935E_part3-0` | 34 | 2 / 1 | Hueco arqueado con puerta de madera y balcón de hierro sobre la misma crujía. |
| 4 | 701103 | `3457911YJ3935G_part1-0` | 57 | 0 / 5 | Frente ocre, portón de arco rebajado y ventana alta cercada por reja saliente. |
| 2 | 712044 | `3457910YJ3935E` | 56 | Pendiente | Dos piezas y dos bordes hacia la calle; no repartir huecos por intuición. |

Los frentes 1, 3 y 5 miran al norte; el 4 mira al sur. Las aristas seleccionadas miden, respectivamente, 8,32, 7,42, 3,51 y 5,00 m en las piezas del Simulador. La distancia al portal ICV es como máximo 4,5 cm en los datos redondeados de ese visor. Las correcciones quedan limitadas por ID de pieza, arista, normal exterior, longitud y altura disponible. Nada se extrapola a las medianeras, al borde de la escalinata ni a un tramo contiguo.

## Fuentes y pendientes

- [Fichas impares (pp. 34–36)](https://aytosagunto.es/media/vn4fu3et/04-95pl_tomoiv_opt.pdf#page=34), [fichas pares (pp. 56–57)](https://aytosagunto.es/media/vn4fu3et/04-95pl_tomoiv_opt.pdf#page=56) y fotos catastrales públicas buscadas por las cinco referencias indicadas, con EXIF de **30 de junio de 2014**. Son referencia de composición, no prueba de pintura, carpintería o cota en 2026. El [expediente municipal de obra menor de 2017, p. 60](https://aytosagunto.es/media/da4bkjfg/13-pl170926.pdf#page=60) no permite deducir el acabado del n.º 4.
- Sobre la [ortofoto ICV 2025 de 15 cm (CC BY)](https://terramapas.icv.gva.es/0202_2025PVAL0015?SERVICE=WMS&REQUEST=GetCapabilities) se distinguen los perfiles de las cubiertas: tejado en el 5, superficie clara y volúmenes pequeños en el 3, cubierta mixta en el 1, y diferencia de superficies en las dos piezas del 2, con un rectángulo oscuro visible en la oriental. El [expediente 1391866Y, de abril de 2023](https://aytosagunto.es/media/j0vohnnz/extracto-web-jgl230428.pdf#page=3), registra una solicitud de bonificación por placas solares en el n.º 2, coherente con ese elemento visible; no acredita el montaje ni su cota por separado. El [expediente 536382A, de 2021](https://aytosagunto.es/media/3qtam2jw/extracto-210924.pdf#page=5), describe una reforma y distribución interior en el n.º 3, no una nueva fachada. No se deducen alturas o pendientes de una imagen cenital. Se mantienen los tejados existentes.
- Queda pendiente una toma frontal reciente del n.º 2 que muestre los límites de ambas piezas y otra desde la esquina hacia el retorno. El marcador del portal queda cerca de la unión de partes 1 y 2, a 0,13 m de la arista este registrada. La foto de 2014 muestra cuerpos contiguos, pero no asigna de manera inequívoca sus huecos a los tramos del modelo. También faltan cotas de los peldaños del extremo y tomas actuales de los otros cuatro frentes.
- En la zona cercana, el [equipo del Museu Històric](https://via-arquitectura.net/arav07/096-arav07.htm) distingue el cuerpo Castell/Dolors y el cuerpo de Dolors con patio y porche. Las fotos datadas de [fachada](https://commons.wikimedia.org/wiki/File:Museu_Hist%C3%B2ric_de_Sagunt_(MUHSAG),_exterior.JPG) y [puerta lateral](https://commons.wikimedia.org/wiki/File:Porta_lateral_del_Museu_Hist%C3%B2ric_de_Sagunt.jpg) son referencias separadas. No se usa la nueva licitación como prueba de obra ejecutada. La [ruta municipal](https://www.sagunto.es/es/ayuntamiento/areas-y-servicios/cultura-y-educacion/campus-abierto-a-la-ciudadania/proyecto-xiuxiueig/barri-de-la-jueria/) describe por separado el arco frente al museo y el Portalet de la Sang. Ninguno se modifica en este cambio.

## Comprobación en Atlas y Simulador

Dos direcciones a nivel de calle y revisión cenital a 41 m mantuvieron el encuadre antes y después en cada visor. También se repitieron vistas cercanas desde el lado opuesto, frente al n.º 5 y al n.º 4, para comprobar el arco, las rejas y el contacto a pie de fachada. El Simulador se probó en WebGL2; no se registraron errores de página. Pasaron 39 pruebas, incluidas las cinco dedicadas a las aristas exteriores y a la exclusión del n.º 2.

![Darrere l’Escola: antes y después de dos lados de la calle en Atlas y Simulador](sector21-darrere-escola-comparacion.webp)
