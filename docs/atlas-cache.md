# Cómo funciona la descarga del Atlas

La primera visita requiere conexión. Al explorar, el navegador conserva los modelos, texturas, calles, relieves, planos y guías que utiliza. Después de dibujar el mapa prepara los planos y contextos de la zona y adelanta las imágenes de las siguientes paradas. Si se detecta ahorro de datos o una red 2G, se omite la descarga anticipada.

Para recorrer otras zonas sin red, abre **Capas → Guardar en este dispositivo**. El botón indica los MB que faltan. La descarga de todos los archivos de la edición 86 ocupa unos 265 MB antes de la sobrecarga del navegador. Mantén abierta la pestaña hasta que termine. Se puede pausar y continuar otro día desde el mismo navegador. **Liberar espacio** vacía esta copia. Las preferencias de iluminación y el avance de las visitas se conservan.

El navegador gestiona el espacio disponible. Puede eliminar la copia por falta de espacio, al borrar datos o al cerrar una sesión privada. Los enlaces a fuentes externas y los documentos HTML independientes requieren red. Si el navegador bloquea los trabajadores de servicio, se intenta conservar la cartografía y los exteriores con Cache Storage y se mantiene disponible la navegación en línea.

## Qué ocurre al moverse

En un teléfono o una tableta con memoria limitada se mantiene una escena interactiva. Las paradas utilizan su modelo y cambian la cámara. Al detener la vista libre cerca de otro monumento se prepara la visita detallada sin cambiar su dirección ni desplazar el encuadre. En el recorrido normal, seleccionar una visita carga siempre su modelo completo. La vista lejana y la cercana comparten los datos geográficos.

Al cambiar de conjunto se liberan los recursos gráficos anteriores. El navegador reutiliza los datos guardados, los exteriores de la región y un número limitado de programas gráficos. Sigue haciendo falta tiempo de cálculo para montar el nuevo modelo. La resolución se adapta durante el movimiento y recupera el límite de la pantalla y el perfil gráfico al detenerse. Los modos Ahorro y Seguro mantienen sus límites.

## Publicar y comprobar

1. Aumenta `data-atlas-release` en `dist/index.html` al preparar una publicación. Cuando cambie el modelo del Simulador, ejecuta primero `node research/build-territory-heritage.mjs`.
2. Ejecuta `node research/site-pack/build-atlas.mjs` después del último cambio en `dist`. Genera el módulo y el trabajador de servicio a partir de `research/site-pack/atlas-worker.js`. El índice contiene rutas locales y la huella SHA-256 de cada archivo. La activación retira únicamente las entradas obsoletas de la caché propia. La portada se consulta en línea y se usa una copia estática limpia al perder la conexión.
3. Ejecuta `node research/site-pack/build-atlas.mjs --check` y `node research/mobile-atlas/validate-streaming.mjs`. Esta última prueba coteja los índices de cada triángulo, los límites de los bloques y el umbral de proximidad.
4. Con un servidor local sobre `dist` y Playwright para Python, prueba `python research/mobile-atlas/cache-visits.py "http://127.0.0.1:8251/?modules=packed&cache=1" resultados webkit phone`. Cambia los dos últimos argumentos por `chromium tablet all` para comprobar la descarga completa y varias regiones sin conexión. La descarga completa de prueba está limitada al servidor local.

Las pruebas con perfiles táctiles de WebKit y Chromium comprueban el flujo de navegación y el tamaño de imagen. El consumo real de memoria y los tiempos varían según el dispositivo.
