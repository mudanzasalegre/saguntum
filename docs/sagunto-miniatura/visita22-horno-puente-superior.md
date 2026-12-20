# Visita 22 · canto del puente grúa superior

**Parada 17.** En el puente corto superior, la testa del voladizo tiene un perfil transversal continuo: se distingue del suelo enrejillado, de la barandilla encima y de las dos ménsulas diagonales que llegan por debajo. Es una pieza distinta del [remate del puente inferior](visita22-alto-horno-remate-puente-inferior.md), de los travesaños intermedios y de las plataformas de purga.

## Evidencia del extremo superior

- [19Tarrestnom65, Commons 02 del 2 de junio de 2023](https://commons.wikimedia.org/wiki/File:Alto_Horno_n2_Puerto_Sagunto_02.jpg). Imagen orientada por EXIF de 3456 × 4608, recorte [1770,995,2520,1650]. El perfil oscuro se distingue en la cara del extremo situado a la derecha, debajo de los vanos de la barandilla. Su borde inferior se ve contra el cielo y enlaza las dos llegadas de ménsula; hay paño de plataforma por detrás. SHA-256 `764843d42e4d4dfb3a5a20ae3c7b06fe80cdb03d563c1678f3b3d7284d6c262a`.
- [María Sanz, IMG_20250725_185933](https://media.traveler.es/photos/68da9f0b42fb25723ce26600/master/w_1600,c_limit/IMG_20250725_185933.jpg), [reportaje publicado el 23 de octubre de 2025](https://www.traveler.es/articulos/en-el-interior-del-unico-alto-horno-de-espana-que-puede-visitarse-por-dentro). Original servido de 1600 × 2844, recorte [560,260,1160,850]. Desde abajo se distingue la pieza ancha al cerrar el puente corto y los travesaños más finos hacia dentro de la plataforma, con el puente largo en primer plano. La fecha 25/07 aparece en el nombre, no en EXIF del derivado. SHA-256 `8ff4f590023a30d4040ef40cf467ac0529dbc47c077e9d9fe3a7e650107a64bc`.
- [Mariela Apollonio, fotografía 14 de la restauración](https://servicios.lacasadelaarquitectura.es/content/imagenes/Documentos/imgsem/30/309b/309b8639-4a25-47c3-8bb1-0a6c1b5f182e/a8491c71-4f73-4ecc-9c3e-56230741fc4e.jpg), 1920 × 1369, recorte [800,315,1000,595]. Corrobora el canto en el lado opuesto; la imagen en penumbra no sirve para deducir espesor. La [sección 3.2](https://www.contrastapips.com/IHACM/IBP/Port/HORNO-03-2.pdf) distingue el nivel 12 superior del nivel 10: no acota el perfil de testa ni proporciona medidas de obra. Las fotos son referencias enlazadas; no se publican copias ni se emplean como texturas.

## Implementación y controles

Se añade una única pieza sencilla en el lote existente del puente 51, contenida en x=10,90–11,10, y=50,56–50,94, z=±4,05 del modelo. El canto, espesor y material son una interpretación, no una sección certificada. No se toca el otro puente, los marcos preexistentes, la reja del piso, las ménsulas, el carro, los cables, las barandillas, el recorrido, las vistas ni la colisión.

- Constructores nativo/worker con relieve de Puerto: 88→100 triángulos en el lote, todos los anteriores y los otros 119 lotes exactos. 33 rayos donde el modelo pasa de hueco a perfil, 132 controles exteriores/superiores/inferiores intactos y 17 muestras de contacto entre la pieza nueva, el lateral y la ménsula. Se conservan 5.628 escalares de barrera local, planimetría, poses y puertas.
- Worker real serializado: 144 objetos, otras 143 geometrías intactas, 21.852 floats de barrera y 709.632 celdas de pavimento exactos. También idénticos relieve, materiales, claims y metadatos de contexto.
- Pareja A/B con diana local [11; 50,75; 0] y ojos [23; 46; 12] / [23; 47; –12] (15/15 muestras visibles en CPU por ángulo, sin otra arquitectura oclusiva en la escena del Horno). No se infiere que el puente sea físicamente visitable.

![Antes y después, desde ambos lados del puente superior](visita22-horno-puente-superior-visores.webp)

La comparación conserva cámara y encuadre. Las cuatro sesiones WebKit emuladas en Atlas progresivo y Simulador mostraron el nuevo canto sin tapar la barandilla; el piso enrejillado continúa detrás del borde. Las dos alternativas en plano abren el puente superior, pasan al inferior y regresan al superior. No es una prueba de Safari en un dispositivo real.
