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
