# Pavimento de Carrer d’en Abril — tramo de acceso a Hospital (Sagunto)

Revisión B26, sector 21-B. Base de trabajo `246f3afd4378fbff461716ed106f87dbe3df80dc`; contraste con v91 `135e0abf64cab3ed1169c412b163d8a2b34328e3`.

## Evidencia y alcance

Una observación manual de [Street View en Carrer de n’Abril](https://www.google.com/maps?layer=c&cbll=39.6801663,-0.2798874) (agosto de 2022, última fecha disponible en ese punto) muestra adoquín oscuro con juntas curvas en el centro y bandas laterales diferenciadas en ambas direcciones desde el nº16. La [ortofoto ICV 2025 de Valencia de 15 cm](https://dadesobertes.gva.es/es/dataset/ortofoto-de-2025-de-la-provincia-de-valencia-en-rgbi-y-de-15-cm-de-resolucion) y el plano municipal anclan los dos extremos del tramo; no permiten determinar el detalle del giro de Hospital. Se reutiliza el material de adoquín existente en el Atlas (no es una reproducción exacta del abanico ni del color de cada pieza); no se ha copiado ni descargado ninguna imagen de Google.

La variante afecta sólo 32,341934 m rectos del arco `163568660:2` (38,527404 m en total); la curva final de 6,18547 m queda con el material genérico original, sin asumir su acabado. El arco contiguo `:1`, ya adoquinado en v91, no se modifica. La guarda es exacta por ID, OSM, clase, anchura 4 m, cuatro vértices, ausencia de `surface`, offset, puente, túnel y deck; cualquier discrepancia cancela el tratamiento. No se modifican alturas, anchura real, red, accesos, aceras, colisiones, ruta o datos de edificios. El Atlas clásico tiene otra implementación y no se cambia aquí.

## Validación

CPU: `streetGeometry` con las dos versiones, 980 arcos y 15 rieles, 11 variantes de guarda rechazadas sin diferencias; entradas, posiciones, UV e índices idénticos. En el arco objeto de corrección: 40 escalares del perfil de material cambian de slot 0 a 4 (periodo 4,04→2,5 m), 18 de 22 triángulos; los cuatro del giro conservan el material anterior. 3.366 muestras sobre relieve, ninguna por debajo, margen mínimo 13,79 cm en el relieve modelado. No acredita la rasante física.

Pruebas de visor local WebKit/WPE con WebGL2; no dispositivo físico iPhone. Todos los demás módulos y datos de la rama permanecen iguales. Los dos mapas 2D (base/candidato en Atlas y Simulador) se cargan sin errores y sus capturas son píxel a píxel iguales.

[Comparativa Atlas y Simulador](abril-pavimento-visores.webp).

### Resultado visual

- Dos sentidos × dos visores × base/candidato: ocho renders 3D con `ready=true`, `pending=0`, Ayuntamiento y Plaza Mayor cargados, sin errores de página. Misma cámara por pareja; en el sentido hacia Hospital, 1.238.645 triángulos, 165 llamadas de dibujo, 111 geometrías y 27 texturas en ambos estados; en el contrario, 3.751.606 triángulos, 1.286 llamadas, 627 geometrías y 60 texturas sin modificación. Se conservan 37 visitas, 9.682 m de recorrido, 20 sectores y 8 sectores de red en los cuatro casos.
- Sentido hacia Hospital, 104.489 píxeles con diferencia máxima por canal >10 en ambos visores; todos en x25–794/y270–569 del pavimento. Sentido contrario, 118.201 píxeles en x7–799/y255–569 en ambos; sin diferencias del fondo por encima de y220. El adoquín se distingue en ambos sentidos y los márgenes siguen iguales. Los cuatro triángulos del giro se conservaron en la prueba de atributos; no se sostiene que el acabado del giro esté documentado.
- Cuatro pruebas 2D listas, capturas idénticas. Sin cambios en geometría, accesibilidad, navegación ni publicación.
