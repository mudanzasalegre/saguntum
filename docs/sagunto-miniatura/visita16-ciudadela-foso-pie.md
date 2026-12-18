# Ciudadela: contacto del terreno con el bastión en el giro del foso

El pequeño rellano exterior que se abre al pie del bastión no es una rampa nueva. Las vistas de enero de 2018 lo muestran por debajo del muro, al descender desde el tramo estrecho. En la maqueta, la rasante interpolada de la plataforma alta llegaba al paramento exterior demasiado arriba y se veía como una cuña de tierra. No se toca la fábrica: el pie se lee en los vértices inferiores ya dibujados.

## Evidencia y límites

- [Registro de las vistas desde el recorrido y planta comparada](./visita16-ciudadela-foso-giro-2018.md): dos ángulos del itinerario TRIKINEITOR, enero de 2018, y ortofoto ICV 2025.
- ICV 2015, retornos de suelo de clase 2: 26 controles en la banda baja expuesta, entre 164,37 y 165,32 m. El plano suavizado de este pequeño grupo sólo orienta la pendiente exterior; no define las cotas actuales de la fábrica ni el firme dentro del paso.
- Se conserva el pie de la cara existente, con un pequeño solape dentro de la propia fábrica para evitar una ranura, y se disuelve el ajuste lejos de la cara. La franja de protección sigue el eje de grava existente. No se mueven el muro, la coronación, el recorrido ni un acceso. No se deduce la forma interior de los cuatro huecos ni se cambia su representación.

[Comparativa de Atlas y Simulador](./visita16-ciudadela-foso-pie-visores.webp). Mismo punto de vista de cerca, luz diurna y relieve natural. Las fotos externas se enlazan, no se incorporan como texturas.

## Validación

En 1.911 puntos de la malla del Atlas compatible, 141 bajaron más de 3 cm; el mayor recorte fue de 1,75 m. En 26 controles exteriores, cotejados con la cuadrícula de medio metro, la diferencia cuadrática media bajó de 0,71 a 0,33 m. Es un contraste de coherencia con aquel vuelo, no una estimación de la exactitud actual. En la banda de 1,24 m alrededor del eje de grava, las 234 comprobaciones de malla variaron menos de 0,2 mm y el muestreador de navegación de ese visor no cambió. El remate y el interior de las bocas quedan fuera del ajuste.

La misma cuadrícula coincide en el Simulador; los dos visores 3D progresivos cargaron sin errores de aplicación ni peticiones fallidas.

En el Atlas clásico 3D con perfil móvil seguro, la misma visita abrió antes y después sin errores de aplicación ni peticiones fallidas. De 616 puntos de su malla, 90 bajaron más de 3 cm (máximo 1,49 m); los 138 puntos próximos a la grava variaron menos de 0,1 mm y el terreno de referencia de la arquitectura no cambió. El WebKit de escritorio del entorno de prueba cerró la página tanto con el ajuste como con la versión anterior; esa configuración queda sin validar. La alternativa de plano abrió la parada en WebKit emulado a 375 × 812, no en un iPhone físico.

[Antes y después de cerca en el motor clásico](./visita16-ciudadela-foso-pie-clasico.webp). La captura de diagnóstico usa los mismos datos, relieve y fábrica del visor, sin la interfaz. Para evitar un borde de luz dentado en el contacto, el cálculo de la orientación de la superficie toma una distancia un poco mayor en esta franja; no cambia ninguna cota.
