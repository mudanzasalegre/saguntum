# Visita 22 · Los remates ciegos de los codos de aire

**Parada 07, «Las toberas» · comprobado en los constructores de la rama `c0a8be87bdfc9e2b9e53f01e5e3acc98e9da90dc`.** En el anillo bajo del horno, algunos codos de aire se reconocen de frente por la prolongación horizontal en T con tapa circular y un nervio inferior. La tobera continúa hacia el vaso; la tapa exterior no es una salida abierta, una boca de sangría, la entrada del tubo anular ni una tobera adicional.

## Qué se ve

- [María Sanz, IMG_20250725_191136](https://media.traveler.es/photos/68da9fe98c432f8b0d501065/master/w_1600,c_limit/IMG_20250725_191136.jpg), [reportaje publicado el 23/10/2025](https://www.traveler.es/articulos/en-el-interior-del-unico-alto-horno-de-espana-que-puede-visitarse-por-dentro). Archivo 1600 × 900. En [125,140,542,604] se ve una tapa exterior de lado y su nervio; [794,85,1040,599] muestra el par en el otro lado del hueco, con el tubo vertical que llega por arriba y la tapa de frente. SHA-256 `493db3e846e03402df22d7c6e575c46cd6c754c84991ca2eff5317c38a6d9c61`. El 25/07 figura en el nombre del archivo; la fecha verificable de publicación es 23/10/2025.
- [Diana Sánchez Mustieles, visita de octubre de 2012, fotografía 19](https://patrindustrialquitectonico.blogspot.com/2012/11/visita-al-horno-alto-de-puerto-de.html). Archivo orientado 1065 × 1600, [180,465,1015,1180]. En perfil se distinguen la llegada superior, el acoplamiento al vaso y, al lado opuesto, la tapa y su nervio inferior. SHA-256 `9ddd7dee41143b47d5ccdc322f10bfb5b6453504ac6ea14e2c433e3d34602d44`. No se da por hecho que la segunda foto sea de la misma unidad.
- [Declaración BIC de 2024](https://www.boe.es/diario_boe/txt.php?id=BOE-A-2024-9526) y [explicación de la Fundació](https://www.fundacioportdesagunt.com/horno-alto-2/) documentan las doce entradas de aire y su relación con el tubo anular; no miden sus tapas. Se enlazan las fotos sin incorporarlas al repositorio.

## Qué cambia y qué no

Se representa el perfil fotografiado en dos de los codos que ya dibuja la vista de las toberas. En el modelo son los dos que flanquean la boca virtual del encuadre 07; las fotos no permiten identificar el número de la boca física, ni copiar cierres, espesores o perfiles a las diez restantes. Los dos codos conservan sus ejes, diámetro de paso original y continuidad con el tubo anular y la coraza. Sólo se añade una prolongación **cerrada**, un disco y una pieza triangular de lectura. No se toca el hueco, cota de umbral, recorrido o estado del corte, ni se afirma una función concreta del cierre.

## Verificación

- CPU nativo/worker: 120 lotes, se añaden 152 triángulos a cada uno de los dos lotes del metal de las toberas (3672 → 3824), uno a cada lado del plano didáctico; prefijos y los restantes 118 lotes idénticos. 10 rayos ven tapa antes que el codo anterior, 6 solapan el arranque en el codo, 4 intersectan arranque y tapa. 8 controles fuera, 30 sobre las otras diez unidades y 45 por las tres bocas no tocan el añadido. No varían definición de toberas, planta, focos, puertas o barreras.
- Worker serializado con relieve real, en procesos separados: 144 objetos, otras 142 geometrías y metadatos exactos; 21.852 floats de barrera y 709.632 celdas de pavimento intactos.
- [Comparativa en Atlas progresivo y Simulador](visita22-horno-toberas-tapas-visores.webp). Cuatro sesiones 3D A/B de WebKit emulado y dos recorridos en plano verificaron el paso a Etalajes y la vuelta a Toberas, sin errores. El corte sólo muestra el lote de media sección: 3672 → 3824 triángulos, frente a los dos lotes del modelo completo. Se mantiene la boca. No se ha probado Safari físico.
