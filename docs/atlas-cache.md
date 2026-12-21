# Cómo funciona la descarga del Atlas

La primera visita requiere conexión. Al explorar, el navegador conserva los modelos, texturas, calles, relieves, planos y guías que utiliza. Después de dibujar el mapa prepara los planos y contextos de la zona y adelanta las imágenes de las siguientes paradas. Si se detecta ahorro de datos o una red 2G, se omite la descarga anticipada.

Para recorrer otras zonas sin red, abre **Capas → Guardar en este dispositivo**. El botón indica los MB que faltan. La descarga de todos los archivos de la edición 86 ocupa unos 265 MB antes de la sobrecarga del navegador. Mantén abierta la pestaña hasta que termine. Se puede pausar y continuar otro día desde el mismo navegador. **Liberar espacio** vacía esta copia. Las preferencias de iluminación y el avance de las visitas se conservan.

El navegador gestiona el espacio disponible. Puede eliminar la copia por falta de espacio, al borrar datos o al cerrar una sesión privada. Los enlaces a fuentes externas y los documentos HTML independientes requieren red. Si el navegador bloquea los trabajadores de servicio, se intenta conservar la cartografía y los exteriores con Cache Storage y se mantiene disponible la navegación en línea.

## Qué ocurre al moverse

En un teléfono o una tableta con memoria limitada se mantiene una escena interactiva. Las paradas utilizan su modelo y cambian la cámara. Al detener la vista libre cerca de otro monumento se prepara la visita detallada sin cambiar su dirección ni desplazar el encuadre. En el recorrido normal, seleccionar una visita carga siempre su modelo completo. La vista lejana y la cercana comparten los datos geográficos.

Al cambiar de conjunto se liberan los recursos gráficos anteriores. El navegador reutiliza los datos guardados, los exteriores de la región y un número limitado de programas gráficos. Sigue haciendo falta tiempo de cálculo para montar el nuevo modelo. La resolución se adapta durante el movimiento y recupera el límite de la pantalla y el perfil gráfico al detenerse. Los modos Ahorro y Seguro mantienen sus límites.

## Elección libre

Desde la edición 90, al elegir un monumento en móvil o tableta, el Atlas pide las imágenes del suelo de esa zona mientras monta el modelo. Usa la resolución que corresponde al dispositivo y comparte la descarga con el visor. Al mover la cámara pueden hacer falta más imágenes. Para visitarlo todo sin conexión, conviene terminar la descarga desde Capas.

Incluso si el destino no estaba previsto, el Atlas conserva los exteriores que ambas vistas tienen en común. En cada dibujo vuelve a comprobar las alturas del suelo y los apoyos del pavimento. El cálculo de una misma esquina se comparte solo mientras se construye esa vista y solo si coinciden sus coordenadas exactas.

En el Puerto y la Costa se reutilizan también la ortofoto y los grupos de fachadas que conservan las mismas plantas, cotas, usos, cubiertas y perfiles. Si cambia un solo punto muestreado del terreno, se reconstruye el grupo. El límite de 6 MiB por dibujo corresponde a los datos adicionales de comparación. Al salir de la zona se libera la información asociada. En Sagunto el mosaico de imágenes se elige de nuevo para el encuadre del destino.

Al elegir otra visita durante la construcción, el móvil puede abandonar el dibujo pendiente entre bloques de trabajo. El mapa y la guía pasan a la última selección sin mostrar el monumento descartado. Si la preparación tras el toque dura 0,9 segundos o más, la cámara muestra directamente el encuadre final y solicita la resolución máxima del perfil gráfico. Para las visitas preparadas el desplazamiento se acorta a 0,75 segundos. Se respeta la preferencia del dispositivo de reducir el movimiento. Las transiciones del recorrido guiado y de las paradas mantienen sus tiempos.

## Preparación de la visita siguiente

Desde la edición 87, en los dispositivos que construyen las visitas por separado, el Atlas usa los ratos en que la cámara está quieta para preparar otro monumento de la misma zona. Sigue el orden del recorrido o el del catálogo. Si dos visitas comparten modelo, como Santa María y la Plaza Mayor, salta a la primera que falte. También puede anticipar una elección al acotar la búsqueda a un lugar o al detener el puntero o el foco del teclado sobre una ficha.

Fuera del recorrido, al volver a un monumento se da prioridad al último destino que elegiste desde allí en la misma zona. Esta asociación se guarda solo en la memoria de la pestaña y desaparece al recargar. Al acercarte con la cámara a una etiqueta claramente centrada o al buscar por nombre, el Atlas puede preparar esa visita aunque quede lejos en el orden de la lista. El recorrido guiado conserva su propio orden.

La preparación conserva en memoria una sola visita adicional. Usa los mismos modelos, materiales y relieve que la apertura directa. Las tareas ceden tiempo al navegador entre grupos de edificios, fases del relieve y mallas. Al elegir el destino previsto, el Atlas aprovecha lo que haya avanzado. Los elementos interactivos y la iluminación se activan al entrar. La vista usa el mismo lienzo y el mismo contexto WebGL. El Puerto y la Costa conservan sus texturas aéreas al cambiar de visita dentro de la misma zona. Sagunto recompone el mosaico según el encuadre.

Elegir otro destino descarta la preparación. El cambio puede tardar más si todavía faltan recursos, se cambia de zona o se abre el Castillo. El Castillo se construye por separado por su consumo de memoria. El Atlas también reserva la memoria para la vista actual en modo Seguro o Ahorro, con ahorro de datos, con redes 2G detectadas o cuando el navegador indica muy pocos recursos. Ocultar la pestaña cancela el trabajo pendiente. Si el navegador cierra la página durante la preparación, se evita repetirla al recuperar la sesión.

El parámetro `?preparar=0` permite comparar el recorrido con la apertura directa sin desactivar la caché. En `window.atlasStatus.preparation` se pueden consultar el destino, la fase y los contadores de aciertos completos, preparaciones reanudadas, cancelaciones y errores.

El diagnóstico técnico `window.atlasStatus.buildings?.reuse` muestra los grupos de fachadas reutilizados (`hits`), los guardados (`blocks`) y el tamaño de los datos de comparación (`bytes`) en las zonas compatibles.

Desde la edición 88, cuando falta un módulo del visor en la copia local, se comprueba su contenido antes de ejecutarlo. Si el servidor entrega una edición anterior, el navegador vuelve a solicitar ese archivo con su huella en la dirección. El resto de los recursos guardados sigue disponible.

## Publicar y comprobar

1. Aumenta `data-atlas-release` en `dist/index.html` al preparar una publicación. Cuando cambie el modelo del Simulador, ejecuta primero `node research/build-territory-heritage.mjs`.
2. Ejecuta `node research/site-pack/build-atlas.mjs` después del último cambio en `dist`. Genera el módulo y el trabajador de servicio a partir de `research/site-pack/atlas-worker.js`. El índice contiene rutas locales y la huella SHA-256 de cada archivo. La activación retira únicamente las entradas obsoletas de la caché propia. La portada se consulta en línea y se usa una copia estática limpia al perder la conexión.
3. Ejecuta `node research/site-pack/build-atlas.mjs --check` y `node research/mobile-atlas/validate-streaming.mjs`. Esta última prueba coteja los índices de cada triángulo, los límites de los bloques y el umbral de proximidad.
4. Con un servidor local sobre `dist` y Playwright para Python, prueba `python research/mobile-atlas/cache-visits.py "http://127.0.0.1:8251/?modules=packed&cache=1" resultados webkit phone`. Cambia los dos últimos argumentos por `chromium tablet all` para comprobar la descarga completa y varias regiones sin conexión. La descarga completa de prueba está limitada al servidor local.
5. Ejecuta `node research/mobile-atlas/validate-preparation.mjs` para comprobar la cola. Con el servidor local de la prueba anterior, ejecuta `python research/mobile-atlas/prepared-visits.py "http://127.0.0.1:8251/?modules=packed&cache=1" webkit tablet`. Admite también `chromium phone`. El recorrido comprueba el cambio de luz, una visita compartida, una selección anticipada, un desvío y la continuidad del visor.
6. Para comprobar la elección libre, ejecuta `node research/mobile-atlas/validate-manual-visits.mjs` y `python research/mobile-atlas/prepared-visits.py "http://127.0.0.1:8251/?modules=packed&cache=1" webkit phone manual`. Repite la prueba con `webkit tablet manual`. La prueba toca las fichas del catálogo, repite una elección, redirige una carga y comprueba la resolución y el uso de los edificios de la visita anterior.
7. Con el historial de Git disponible, `python research/mobile-atlas/cache-upgrade.py` reproduce la actualización desde la edición 86 en WebKit mientras el servidor sigue enviando una copia antigua del visor. Añade `chromium` para repetirla con ese motor.

Las pruebas con perfiles táctiles de WebKit y Chromium comprueban el flujo de navegación y el tamaño de imagen. El consumo real de memoria y los tiempos varían según el dispositivo.
