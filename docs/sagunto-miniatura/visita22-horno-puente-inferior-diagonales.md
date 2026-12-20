# Visita 22 · las dos bandas trianguladas del puente grúa inferior

**Parada 16. Comprobado en la base `e0ede4fdfeb72301c9513e79127ad555ebeac41e`.** Las diagonales cortas alternan entre cada perfil lateral y la viga longitudinal inmediata bajo el tablero del puente grúa grande. Dejan sin diagonales el campo central de paños cuadrados. Son distintas de las ménsulas oblicuas situadas más abajo y de las [dos vigas longitudinales principales del puente inferior](visita22-horno-puente-inferior-vigas.md).

## Fuentes

- [María Sanz, IMG_20250725_185933](https://media.traveler.es/photos/68da9f0b42fb25723ce26600/master/w_1600,c_limit/IMG_20250725_185933.jpg), [reportaje publicado el 23/10/2025](https://www.traveler.es/articulos/en-el-interior-del-unico-alto-horno-de-espana-que-puede-visitarse-por-dentro): recorte [400,240,1600,1255] de 1600 × 2844. Desde abajo son visibles los triángulos alternados en las dos bandas de borde, y en medio se reconoce la retícula ortogonal. El contrapicado y el solape con las ménsulas no dejan comprobar todo el recuento en los dos lados. El 25/07 figura en el nombre del archivo, no en el EXIF del derivado. SHA-256 `8ff4f590023a30d4040ef40cf467ac0529dbc47c077e9d9fe3a7e650107a64bc`. [Commons 05, 2 de junio de 2023](https://commons.wikimedia.org/wiki/File:Alto_Horno_n2_Puerto_Sagunto_05.jpg), recorte orientado [1370,780,2770,1950], ayuda a distinguir tablero y ménsulas; no se usa para contar barras bajo el puente.
- [Memoria de rehabilitación modificada, anexo de cálculo, PDF pp. 63–67](https://www.contrastapips.com/IHACM/IBP/Port/Memoria%20rehab%20AHn2.pdf#page=65): la planta p. 65 diferencia las dos franjas longitudinales con diagonales UPN, un pequeño retorno de testa y la banda central sin ese patrón. La p. 66 muestra su relación con el resto de la estructura. Los once paños por banda se toman como ritmo del esquema, no como recuento cotejado de la obra. No se calcan las cotas, la sección real de los perfiles, el retorno de testa ni los elementos que no se distinguen en la fotografía. Fotos enlazadas, no copiadas ni usadas como texturas.

## Implementación y controles

Se representan 22 diagonales visuales simples exclusivamente en las dos bandas, entre x=4,75 y 16,27, y=41,72 y los ejes z=±2,8107/±4,05 del puente ya dibujado. No se ensancha la envolvente del entramado. No se cambia el piso, forma de los vanos centrales, otro puente, barandillas, rutas, colisiones, posición de cámara, ménsulas ni pasarelas de acceso. No se afirma que el puente sea físicamente accesible.

- Constructores CPU nativo/worker: +264 triángulos sólo en el lote existente (188→452), atributos anteriores exactos y los otros 119 lotes sin cambios. 66 rayos que pasan de hueco a impacto, 44 contactos con vigas existentes y 374 negativos en la diagonal opuesta, campo central, exterior y niveles por arriba. Los 5.628 floats de barrera local con relieve son idénticos.
- Worker serializado con relieve real de Puerto: 144 objetos, otras 143 geometrías, 21.852 floats de barrera y 709.632 celdas de pavimento exactos.
- Comparación con la misma cámara en cada par: diana local [10,51; 41,72; 0], ojos [22; 35; 0] y [18; 33; 2]. En CPU ambos ojos ven 22/22 muestras por banda. La vista lateral opcional [19; 35; 9] muestra 19/22 de la próxima y 11/22 de la opuesta. Las vistas virtuales sólo ayudan a leer el intradós; no son indicaciones de acceso.

### Atlas y Simulador

[Comparativa de dos ángulos en ambos visores](visita22-horno-puente-inferior-diagonales-visores.webp). Cuatro sesiones A/B WebKit emuladas en 3D y dos recorridos en plano, sin errores de recurso ni de JavaScript. Se verificó el cambio `188 → 452` en la malla visible y el salto de la parada del puente inferior a la del superior y de vuelta. El hardware y Safari físico no están verificados.
