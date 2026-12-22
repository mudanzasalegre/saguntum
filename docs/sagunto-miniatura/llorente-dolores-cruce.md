# Cruce de Teodoro Llorente y Virgen de los Dolores (Puerto de Sagunto)

Revisión B21, sector `PUE-E738000-N4393500`. Base de trabajo `f65060ffbfa3b2a20a29980746901394f0811956`; contraste con la versión pública v91, `135e0abf64cab3ed1169c412b163d8a2b34328e3`.

## Qué se corrige

Las ortofotos PNOA incorporadas al modelo y la ortofoto rápida ICV de 2025 (ORa, recortes solapados B07/B08 de la misma campaña) muestran continuidad de la calzada en este cruce. Las aceras sintéticas de Llorente se prolongaban sobre la calzada de Dolores. Se recorta únicamente el solape de sus cuatro tiras derivadas en este punto, usando como máscara el asfalto que ya modela la geometría existente. No se asignan anchos, cotas o materiales físicos adicionales ni se representa un paso de peatones nuevo; la altura real de los bordillos y el detalle fino del pavimento siguen pendientes de comprobación a pie.

- Identificadores de las aproximaciones de Llorente: `157373153:10`, `157373153:11`. La máscara utiliza los segmentos de Dolores `157375211:3` y `157375211:4`.
- Centro de la corrección: X/Z local `[8251.1,1151.6]`. Se limita a la intersección exacta de las dos cintas y se desactiva si cambian los ejes, anchos o atributos previstos.
- El recorte conserva la geometría vertical de los bordillos existentes fuera de la intersección, interpola las coordenadas, UV y atributos y no crea otra malla. No modifica red, itinerarios, colisiones, perfiles de edificios ni capas del Atlas clásico.

## Verificación

Pruebas deterministas CPU sobre ambos estados: de 615 muestras del interior de la calzada, 139 que antes seleccionaban la acera sintética pasan al asfalto; las restantes 476 permanecen iguales y no se introducen vacíos. Los 20 controles laterales (17 aceras y 3 ausencias), 615 testigos de Arenal y 198 exteriores no cambian. Las 93.266 caras no afectadas conservan coordenadas, normales, UV y perfiles (`497ff39cb75bc872eb87f095fb29b1a992bfd46da1f5724df913a1911211ded7`). Cambiar el ancho de control de 5,5 a 5,6 m produce salida idéntica a la base, sin aplicar el recorte. El recorte supone 20 triángulos menos en la malla de calle.

Pruebas de visor local con WebKit/WPE y WebGL2 emulado, paquete de trabajo exacto, conservando el worker y la fábrica de edificios de `f65060ff`. No son una prueba en Safari físico de iPhone. Cámara de vuelo libre, misma posición y orientación antes/después, luz diurna, FOV 65. Las dos aproximaciones muestran el paso continuo del firme, sin eliminar los bordillos laterales. El firme irregular del primer plano ya existía y no se corrige en esta intervención. Las vistas 2D del Atlas y del Simulador se renderizaron antes/después con píxeles idénticos y sin errores.

Imágenes de la comparación: [llorente-dolores-cruce-visores.webp](llorente-dolores-cruce-visores.webp).

### Resultados observados de los visores

- Aproximación sur (ojo `[8244,9,1162]`, objetivo `[8251.1,7.2,1151.6]`): Atlas progresivo y Simulador, A/B con `ready=true`, `pending=0`, Gerencia y Barrio Obrero cargados. Los dos muestran exactamente 2.551 píxeles con diferencia máxima por canal >10, todos en el rectángulo local x164–531/y283–336 del cruce. Las 37 visitas, 9.682 m de recorrido, 22 sectores, 8 sectores de red, 263 llamadas de dibujo, 125 geometrías y 29 texturas no cambian. Triángulos de escena 3.447.125 → 3.447.085.
- Contravista norte (ojo `[8257.3,8.776526,1142.1]`, objetivo `[8251.1,7.068,1151.6]`): Atlas A/B con la Gerencia aún cargando, misma firma de geometría excepto los 40 triángulos de escena; 3.984 píxeles de diferencia >10, todos en x228–566/y280–328. El Simulador reproduce los mismos 3.984 píxeles del área de calzada, pero la Gerencia terminó de cargar en el candidato y no en la base; la comparación exterior al cruce no es una prueba de igualdad completa de escena. Se conserva esa limitación explícitamente. Ninguna excepción de página.
- Dos pruebas 2D por visor (base/candidato), listas y con capturas idénticas. Los cambios se limitan a la capa de superficies de calle; no a `main`, al Site publicado ni a la red de navegación.
