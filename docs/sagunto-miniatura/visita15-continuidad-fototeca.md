# Teatro · La fototeca recuerda la parada al cambiar de época

Al pasar de la vista actual a «Antes de la reforma», el Atlas y el Simulador siguen llevando la cámara al conjunto histórico cuando la parada actual no es compatible. Ahora, si esa parada tiene documentación histórica, «Archivo por zona» ya ofrece su álbum seleccionado. La galería empieza cerrada: no se abre encima del plano ni cambia la posición de la cámara. Si la parada no tiene álbum, se mantiene «Elige una zona».

El selector documental no marca una parada como visitada, no añade un itinerario antiguo y no altera qué vista se recupera al volver a «Actual». En Atlas conserva el álbum elegido al cambiar de pestaña dentro de la misma visita histórica.

## Prueba local

`node research/mobile-atlas/theatre-archive-continuity.mjs http://127.0.0.1:8000/index.html` comprueba WebKit con iPhone 13 mini emulado. Con `--plan` se comprueba la alternativa plana en Chromium a 375 y 1080 px.

Abrir Orchestra en Actual, cambiar de época, comprobar la selección y decodificar la lámina del suelo. Elegir Proscaenium en el archivo no mueve la escena ni cambia el enlace de visita. Al volver a Actual, se recupera la parada y el archivo desaparece. En plano se comprueba también que una parada sin archivo propio no elige una zona incorrecta.
