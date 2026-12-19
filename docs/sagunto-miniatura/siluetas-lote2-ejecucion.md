# Lote 2 · siluetas que faltan en Sagunto

Trabajo siguiente al piloto de Santa María, el Teatro y Berenguer. Primero validar **Sang, Salvador y Soledad**; después resolver propiedad compartida del **Ayuntamiento**; por separado, **Portalet** y el frente de Castell 38. Esta ficha no actualiza la aplicación.

## Preparación

1. Abrir la revisión que contenga el piloto, o superponer el parche piloto limpio sobre el corte aprobado. Mantener el Atlas clásico, los ajustes móviles y los constructores originales intactos.
2. Ejecutar `node research/mobile-atlas/check-silhouettes-lote2.mjs dist`. Comprueba identificadores, sectores, archivos fuente, paradas y presupuesto inicial. Los IDs son **candidatos**: comprobar que su malla propia cubre la parte original. Coincidir en una referencia o en un porcentaje no autoriza a eliminar un cuerpo fuera de la silueta.
3. Ampliar una sola tabla del catálogo territorial. Cada entrada declara el ID de modelo residente (no un nuevo ID de visita), qué constructor/dato fundamenta su volumen, su dueño visual si se comparte, la pose, los IDs que realmente cubre y el coste. No importar en arranque los constructores de detalle ni texturas/interiores de los nuevos lugares. Usar material simple compartido y mallas de pocos grupos.
4. Sang: empezar por la cúpula ochavada azul y la nave. Salvador: priorizar torre con terraza, nave y cabecera. Calvario: sólo la ermita de la Soledad; comparar el saliente de la huella candidata con el plano antes de activar la máscara. Ayuntamiento: contrastar el lucernario y evitar dos fachadas cuando Glorieta y la silueta del palacio compitan. Portalet: su arco abierto en una lámina exterior, no un macizo. Castell 38: detalle de frente al acercarse, nunca un solar completo nuevo.

## Capturas y casos de prueba

- Capturar ambas vistas con móvil 375×664, DPR 3, cámara y perfil fijos antes/después, desde distancia que cubra el barrio y desde selección. Abrir ambos enlaces directos de la fila y conservar sus paradas y galerías en plano 2D.
- Cambiar del monumento nuevo al vecino en cadena (Sang → Santa María, Salvador → Sang y Glorieta → Ayuntamiento → Glorieta). En ningún fotograma duplicar fachada ni devolver un bloque genérico cuando el seleccionado cambia. En Ayuntamiento, ocultar solo cuando haya render maestro cargado de verdad, no al pulsar una ficha; esperar al intercambio atómico.
- En la foto de 111 m del piloto el retorno y la gran fachada del Teatro siguen simplificados. Antes de añadir detalle, capturar el Teatro **completo** con la misma cámara (eye `[3311,162,-771]`, target horizontal `[3362,-657]`, `targetLift=34`, FOV 65°, modo órbita). Mantener un solo modelo detallado: en el fixture, seleccionar Teatro conservando la cámara; no subir el presupuesto móvil para ver ambas mallas detalladas. Si los retornos, bandas o peldaños documentados son legibles a ese tamaño, copiar su forma mínima; no revivir las ventanas falsas de la extrusión urbana.
- Ejecutar navegación/colisión para cada ID visualmente sustituido, al menos un vecino contiguo, puertas y vías públicas. Para el Portalet se prueba un hueco visible, pero se conserva la navegación que tenía el mapa, no se autoriza un nuevo paso por el LOD. Ningún LOD provisional modifica relieve, colisión histórica o sombras inmanejables.
- Medir bytes/respuestas antes del primer fotograma y número de mallas/triángulos del lote, no deducir velocidad de móvil por una muestra. Para el primer lote el presupuesto incremental propuesto y el límite móvil de residencia están en JSON. Gate físico Safari sigue independiente.

## Extensión al resto

La franja media es un nivel posterior. Partir del diámetro aproximado en pantalla (altura del visor en píxeles × radio del objeto ÷ [profundidad × tan(FOV vertical / 2)]), ordenando por visibilidad real, prioridad de visita y coste acumulado. Conservar una silueta simple desde 5 px, admitir nivel medio sobre ~60 px y volver bajo ~45 px; son umbrales de partida, no una regla publicada. Probar márgenes de frustum y entradas/salidas del límite; si hay saturación, bajar un vecino a su **propia** silueta, no al bloque genérico. Presupuestos independientes para descarga, retención y dibujo, con el nivel de visita siempre servido por sus constructores existentes.

Para ruinas, vía, circo, domus, muros y restos bajo rasante: otro tipo de catálogo (línea, superficie o volumen bajo), activado sólo en su época/capa. No levantar masas inventadas, no mostrar ruinas bajo un edificio como si fueran visibles hoy, y no crear colisiones ni caminos con un sustituto visual. Mantener intactas las secciones y galerías de cada visita.

La carga de las fichas y galerías al inicio se trabaja en otra revisión: inventario compacto de anclas/paradas y documentos ampliados a demanda, protegiendo navegación, numeración y enlaces directos. El tejido urbano necesita sectores y lotes cartográficos, no otra copia del catálogo patrimonial ni una promesa de rehacer todas las casas en esta iteración.
