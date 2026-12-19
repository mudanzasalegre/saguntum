# El relieve inicial en un archivo más ligero, sin cambiar una cota

El Atlas progresivo y el Simulador usan exactamente los mismos valores de altura que antes. Se comprimen sólo sus dos cuadrículas iniciales; el relieve regional, el muestreador, las mallas, las colisiones, el protocolo con el trabajador y el Atlas clásico conservan el código y los datos que ya usaban.

| Cuadrícula | Archivo original | Transporte comprimido |
| --- | ---: | ---: |
| Territorio | 1.376.122 B | 526.011 B |
| Núcleo | 1.683.682 B | 255.409 B |
| Total | 3.059.804 B | 781.420 B |

Son **2.278.384 bytes menos de archivos de relieve** en una apertura por la vía comprimida, antes de contar 2.452 B de código y metadatos añadidos. Son tamaños en disco, no tráfico de red medido, tiempo de carga ni fotogramas por segundo. El paquete conserva los originales como respaldo y crece con los dos archivos comprimidos.

La diferencia entre muestras contiguas se codifica por filas y se comprime en gzip. El catálogo marca el formato y la huella SHA‑256 de la cuadrícula original, parte de la cual identifica el archivo en la URL. El lector comprueba el tamaño y reconstruye y compara todos los bytes antes de usarlo. Acepta tanto gzip como el contenido ya descomprimido por HTTP. Con catálogo antiguo, APIs ausentes, archivo no disponible o datos que no coincidan, pide el original. Si falla el intento comprimido, ese respaldo puede necesitar una segunda petición para esa cuadrícula; no se piden ambos formatos en una apertura que funciona. Al cambiar una cuadrícula original hay que regenerar o retirar su marca; un catálogo sin marca no utiliza la compresión.

## Comprobación

- Las dos cuadrículas recuperan los bytes originales en 26 casos CPU: gzip, respuesta ya descomprimida, datos incorrectos, HTTP erróneo, versión no reconocida, catálogo antiguo o API ausente. El generador comprueba que las huellas del catálogo corresponden a los archivos originales.
- WebKit WPE emulado, 375 × 664 píxeles CSS, DPR 3: apertura de Atlas y Simulador con los originales y con la versión comprimida. El primer dibujo de cada visor coincide píxel a píxel en esta muestra. El campanario de Santa María y la Ciudadela abren; no se comparan las imágenes intermedias de una cámara todavía en movimiento.
- Se fuerza un archivo no disponible y otro gzip inválido en Atlas: se solicitan los dos originales y se recuperan el mismo primer dibujo y las dos visitas. El método de red aquí es una simulación local. Falta validar qué sirve el host público y cómo funciona en Safari físico y WebGPU.

[Resultados](../../research/mobile-atlas/territory-height-opening-results.json). Reproducir con `node research/mobile-atlas/test-territory-height-transport.mjs <dist-original> <dist-candidato>` y `python research/mobile-atlas/test-territory-height-opening.py <dist-original> <dist-candidato> <resultados>`. Para revisar o regenerar los datos, se usa `research/mobile-atlas/pack-territory-height-grids.py` (por defecto sólo comprueba; `--write` también actualiza el catálogo).
