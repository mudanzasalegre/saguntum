# Carga territorial · enlaces entre visitas

Atlas progresivo y Simulador leían once guías completas antes de abrir el visor, sólo para dibujar «Continuar en otro lugar». Esas guías siguen en el repositorio y continúan sirviendo sus galerías y modelos donde corresponda. En el arranque, un índice recoge las 33 relaciones. Respeta las dos relaciones de Diana que la edición comparte con Casa dels Berenguer; no cambia ninguna ruta ni el orden de las visitas.

## Tamaño y verificación

- Las once guías ocupan 921.249 bytes sin comprimir. El índice ocupa 6.357 bytes; el cambio añade 2.612 bytes al script. En conjunto se eliminan 912.280 bytes locales de la barrera inicial (182.558 bytes con la compresión gzip local de la prueba). Son diez peticiones iniciales menos de esta parte, no una medición de red, de caché ni de segundos ganados.
- La prueba reproduce en CPU el lector de enlaces de las 579 paradas en ambos modos: 1.158 salidas HTML idénticas a las del arranque anterior. Comprueba fallos del índice ausente, inválido o desfasado, incompatibilidad con la lista de destinos, falta del verificador en el navegador y fallo parcial en las guías de respaldo.
- Antes de usar el índice se comparan sus bytes con la revisión que espera el script, se comprueban paradas y destinos en el catálogo activo y se conserva la lectura anterior si la versión no encaja. Un despliegue no debe repartir el script y el JSON como revisiones independientes.
- Las pruebas de navegador en plano verifican ambos enlaces de Diana y navegación atrás/adelante. Los casos con índice válido no leen ninguna de las once guías al abrir; los de índice ausente, antiguo o sin verificación vuelven a la lectura anterior. En WebKit WebGL2 emulado se abre un fotograma 3D con textura en cada visor y se conserva la navegación Diana–Necrópolis con atrás/adelante. También se probó en plano el enlace Judería–Berenguer y las paradas siguiente y anterior de la visita de destino. No se toca Atlas clásico ni la geometría y no se ha probado Safari físico ni WebGPU.

Al cambiar una relación en una guía, ejecutar el generador con `--out <carpeta-temporal>`, copiar `opening-related-fixture.json` a `dist/assets/territory/visit-related-v1.json` y actualizar en el script la revisión SHA-256 que imprime el generador. Verificar juntos estos archivos antes de integrar:

```bash
node research/mobile-atlas/build-territory-opening-index.mjs --dist dist --check-related
node research/mobile-atlas/test-territory-related-opening.mjs dist
```

## La ortofoto del minimapa deja de retrasar el visor

El JPEG de fondo del mapa general (148.575 bytes locales) no es el relieve ni la textura de la escena 3D. Antes se esperaba a que cargase para abrir cualquiera de los dos modos territoriales. Ahora la petición se inicia igualmente pronto, pero el mapa puede dibujar el municipio, el agua, la red de calles y los puntos sin el JPEG. Cuando llega, se repinta el fondo conservando el encuadre y los controles; si no llega, sigue disponible el mapa esquemático. No se toca Atlas clásico, relieve, texturas del terreno ni cámara. No se ahorran bytes al completar la descarga ni se ha medido una mejora en segundos en un móvil real.

La [prueba de arranque](../../research/mobile-atlas/test-territory-map-opening.py) intercepta exclusivamente ese fondo para retrasarlo hasta que el visor está listo o devolver HTTP 503. Usa dos carpetas de compilación, o la compilación original y una sobrecapa con los archivos del candidato:

```bash
python research/mobile-atlas/test-territory-map-opening.py <dist-original> <dist-candidato> <resultados>
```

[Resultados de WebKit emulado a 375 × 664](../../research/mobile-atlas/territory-map-opening-qa.json): seis sesiones en plano, incluidas las dos referencias sin demora, y cuatro WebGL2 con imagen retenida o HTTP 503. Ambos visores dibujaron el 3D con textura sin esperar el fondo. En plano la imagen tardía reprodujo el mismo mapa píxel a píxel que la referencia, mientras que el 503 conservó el dibujo esquemático. Se comprobó el enlace Judería → Berenguer en las diez sesiones y el cambio al mapa territorial desde la visita en los cuatro casos en plano del candidato. Sin excepciones de JavaScript. No hay prueba en Safari físico ni WebGPU.

## Los enlaces relacionados se completan sin bloquear el arranque

Los 6.357 bytes del índice ya no son un requisito para abrir el plano, dibujar la escena 3D ni restaurar una parada enlazada. La petición empieza en el mismo sitio. Si se demora, se puede seguir navegando; al resolver, los enlaces que se completan son los de la parada situada en pantalla en ese momento, no los de la URL inicial. No se toca la cámara y, si un enlace visible sigue siendo el mismo, no se reconstruye su elemento. El respaldo con las guías completas conserva la verificación de destinos y también queda fuera del arranque.

Prueba reproducible con [WebKit](../../research/mobile-atlas/test-deferred-territory-related.py): se retiene artificialmente el índice, se abre directamente Diana y se cambia de parada con atrás/adelante antes de recibirlo. Con una respuesta 503 se retienen también las guías de respaldo mientras se navega a Judería; al soltarlas sólo aparecen los enlaces apropiados a la vista activa. No se reduce el total transferido ni se extrapolan segundos de mejora, Safari físico o WebGPU.

[Resultados](../../research/mobile-atlas/deferred-territory-related-qa.json): diez sesiones en WebKit emulado de móvil, seis en plano y cuatro en WebGL2; en las cuatro 3D ya se dibujó la escena mientras la respuesta estaba retenida. Las 1.158 salidas HTML del índice válido y los ocho casos de recuperación se volvieron a verificar con el comprobador CPU.

## Las fotos de terreno fino se incorporan después del primer dibujo

El fondo principal conserva las ortofotos del territorio y del núcleo. El catálogo de fotos de cerca (20.577 bytes, 115 hojas, 3.599 bytes con la compresión gzip local) empieza a descargarse en el mismo sitio, pero ya no bloquea la apertura del Atlas progresivo ni del Simulador. Cuando llega, las teselas de cerca se calculan para la posición actual. Si falla el índice, el modo fotográfico recupera las ortofotos regionales disponibles; el modo natural conserva su comportamiento. El plano no solicita este catálogo. No se elimina ninguna foto ni se cambia la geometría, recorrido o cámara.

[Ocho sesiones WebKit emuladas](../../research/mobile-atlas/fine-photo-boot-qa.json), seis 3D y dos en plano: con el catálogo retenido se vio el 3D en ambos visores; tras pasar por Santa María y llegar a l’Estany sólo se solicitaron las dos imágenes finas de l’Estany y las texturas de grano compartidas. Las teselas y los indicadores de cobertura de esa parada coincidieron con la referencia sin cambio. Un 503 en Quartell dejó el fondo navegable y activó el respaldo ICV. No es una medición del tiempo total, Safari físico ni WebGPU.

[Prueba WebKit](../../research/mobile-atlas/test-fine-photo-boot.py) y [prueba CPU](../../research/mobile-atlas/test-fine-photo-boot-cpu.mjs) con la carpeta de la base y el candidato exacto (o su sobrecapa). Los casos CPU `valid`, `404`, `503`, `malformed`, `abort`, `bfcache`, `photo-fallback` y `natural-pending` se seleccionan con `CASE`; los ciclos de salida y restauración están simulados en CPU, no verificados como ciclos reales del navegador.
