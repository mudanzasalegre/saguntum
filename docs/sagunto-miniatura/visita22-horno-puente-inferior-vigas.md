# Visita 22 · las dos vigas longitudinales del puente grúa inferior

**Parada 16.** Las dos vigas principales separan las bandas laterales arriostradas de los paños centrales por debajo del voladizo largo. La maqueta tenía rejilla y perfiles laterales, además de la [viga de testa](visita22-alto-horno-remate-puente-inferior.md) y el [travesaño entre las ménsulas exteriores](visita22-alto-horno-travesano-mensulas.md), pero no estas dos carreras bajo el tablero. El patrón no es el del puente grúa corto: quedan cerca de los bordes, no cerca de sus tercios interiores.

## Fuentes y lectura

- [Memoria de rehabilitación modificada, anexo de cálculo, PDF pp. 63–67](https://www.contrastapips.com/IHACM/IBP/Port/Memoria%20rehab%20AHn2.pdf#page=65). En p. 63 se identifica el puente grúa grande. La planta de p. 65 rotula IPN-500 en las dos carreras principales, separadas de los laterales UPN, de la carrera central más ligera y de los travesaños IPE. En la copia renderizada a 154 dpi (1271 × 1808 px), los centros de línea en cuatro columnas se leen así, de canto a canto: x370 → y163/247/616/697; x551 → y166/249/618/699; x735 → y169/253/622/703; x1117 → y179/262/631/711. Normalizados a la anchura, los ejes quedan aproximadamente en 0,156–0,157 y 0,848–0,850. Se interpreta con centros a ±34,7 % del ancho digital, no como una medición de lo construido. El axonométrico de p. 66 permite no confundir las dos carreras con las ménsulas y sus travesaños.
- [María Sanz, IMG_20250725_185933](https://media.traveler.es/photos/68da9f0b42fb25723ce26600/master/w_1600,c_limit/IMG_20250725_185933.jpg), [reportaje publicado el 23/10/2025](https://www.traveler.es/articulos/en-el-interior-del-unico-alto-horno-de-espana-que-puede-visitarse-por-dentro): recorte [640,300,1600,1200] de 1600 × 2844; en el voladizo largo del primer plano se leen las dos líneas longitudinales y las bandas trianguladas entre éstas y el perímetro. Se mantienen separadas del travesaño entre ménsulas, visible más abajo. El 25/07 está en nombre, no en EXIF del derivado. SHA-256 `8ff4f590023a30d4040ef40cf467ac0529dbc47c077e9d9fe3a7e650107a64bc`.
- [19Tarrestnom65, Commons 05, 2 de junio de 2023](https://commons.wikimedia.org/wiki/File:Alto_Horno_n2_Puerto_Sagunto_05.jpg), recorte orientado [1370,780,2770,1950] de 3456 × 4608. La vista lateral permite distinguir los paños que se apoyan en el entramado inferior y el gran voladizo del puente corto superior; no da una planta ni mide la sección. Las fotos son referencias enlazadas, no copiadas ni usadas como texturas.

## Implementación y controles

Dos perfiles interpretativos x=4,75→16,27, y=41,73, z=±2,8107 en coordenadas del modelo. Se unen al travesaño de torre y al canto de testa existentes. No se estiman cotas de obra ni se añaden las diagonales laterales, revestimientos de piso, vigas secundarias o apoyos ocultos. No se cambia el otro puente, tablero, rutas, materiales, barandillas, poses o colisiones.

- Ambos constructores CPU: 100→188 triángulos en el lote existente, con todos sus atributos anteriores y los otros 119 lotes intactos. 62 nuevos impactos, 310 controles de vano/niveles y 18 contactos en cada extremo del par. Planimetría, puertas, encuadres y 5.628 floats de barrera local con relieve son idénticos.
- Worker real serializado: 144 objetos, otras 143 geometrías intactas, 21.852 floats de barrera y 709.632 celdas de pavimento exactos.
- A/B propuesto con la misma cámara en cada par, objetivo local [10,51; 41,73; 0], ojos [22; 35; 0] y [19; 35; 9]. La primera cámara da 14/14 muestras visibles por viga; la otra 14/14 y 13/14. No se infiere que el puente sea accesible físicamente.

![Antes y después de las vigas bajo la rejilla](visita22-horno-puente-inferior-vigas-visores.webp)

En WebKit emulado pasaron las cuatro sesiones antes/después, desde ambos lados del puente. En plano pasaron ambos recorridos del puente inferior al superior y de vuelta. Son vistas diagnósticas, no prueba de acceso real ni de Safari físico.
