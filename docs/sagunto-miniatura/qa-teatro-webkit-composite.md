# Teatro · La escena existe aunque la captura quede vacía
14 de diciembre de 2026 · Base funcional `d71615596de096562a1faccd106693fe81ed8e32`. Atlas, parada Frente escénico.

![Comparación de la imagen de WebGL, de la captura de página y de una carga con resolución fija](qa-teatro-webkit-fotograma.webp)

En la [prueba del cambio de época](qa-teatro-cambio-epoca-3d.md) el Atlas de WebKit en Windows navegaba con normalidad, pero la captura móvil mostraba los controles sobre un fondo oscuro. Volvimos a esa parada y comparamos **la imagen que entrega WebGL en ese mismo fotograma** con **la captura de la página**. La primera sí contiene la fachada y la puerta; no es una malla perdida, una cámara mal colocada ni una pérdida del contexto en este ensayo.

## Qué lo desencadena en el ensayo

- **WebKit 26.0 en Windows, perfil iPhone 13 Mini:** el modo automático empezó con una imagen de 375 × 629 píxeles internos y cambió a 750 × 1258 al detenerse la cámara. WebGL siguió entregando colores y geometría; la captura de página perdió el lienzo. En 35 puntos centrales no cubiertos por controles, la diferencia media fue de 73 niveles de color sobre 255.
- **Chromium 159, mismo perfil:** el mismo aumento de resolución no quitó la escena de la captura (diferencia media 3,3). **WebKit 26 con tamaño de escritorio** también mostró la escena (4,5).
- **En el perfil WebKit móvil, con tamaño fijo desde el arranque:** tanto Ahorro a 375 × 629 (3,2) como Alta a 750 × 1258 (1,9) mostraron la puerta en la página. No se pierde por el tamaño alto en sí. Promover la capa, quitar y reinsertar el mismo lienzo, forzar su repintado y conservar el búfer no resolvieron el caso probado.
- **Control independiente:** un lienzo que pinta sólo dos bloques de color, sin Saguntum ni Three.js, sigue devolviendo los píxeles correctos al duplicar su tamaño interno sin cambiar el tamaño CSS. La captura de página pierde ambos bloques; volver a la resolución inicial no recupera esa captura. Sucede con y sin preservación del búfer. Esto aísla la limitación del entorno WebKit móvil en Windows al recomponer un lienzo WebGL redimensionado.

No se han cambiado la resolución Automática ni los controles. Que el problema sea reproducible en la emulación no prueba que ocurra en Safari de un iPhone físico. Si se ve el mismo síntoma en un dispositivo, la primera comprobación es elegir **Capas → Resolución 3D → Ahorro o Alta** y recargar el Atlas para ver si el lienzo regresa; no es una reparación general certificada.

## Cómo repetir

Desde el checkout de la rama:

```sh
npm install --no-save playwright
npx playwright install webkit chromium
python -m http.server 8000 --directory dist

# En otra terminal:
node research/mobile-atlas/theatre-webgl-composite.mjs http://127.0.0.1:8000/index.html webkit-mini ./capturas
node research/mobile-atlas/theatre-webgl-composite.mjs http://127.0.0.1:8000/index.html chromium-mini ./capturas
node research/mobile-atlas/theatre-webgl-composite.mjs http://127.0.0.1:8000/index.html webkit-desktop ./capturas
```

Usa `SAGUNTUM_COMPOSITOR_VARIANT=eco` o `high` en un perfil de prueba para fijar resolución desde el arranque. El script genera pares de PNG y JSON con tamaños y muestras de color, y los tres fotogramas del control. En los pasos del Teatro, abre la portada, navega al Frente escénico, selecciona Día y oculta el panel para no medir píxeles de la interfaz. No trabaja sobre el Site público ni cambia las preferencias del usuario.
