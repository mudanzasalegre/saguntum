# Teatro · Prueba del cambio de época en los dos visores 3D

14 de diciembre de 2026 · Base funcional: rama de trabajo, commit `bf7770aa97e13c33e7d304bd1e26acd1493fb85d`. Esta ronda añade una prueba y su guía, no cambia el modelo, la cámara, la vista inicial ni el Site.

## Recorrido comprobado

1. Abrir la portada con el modo de dibujo por defecto y entrar al **Frente escénico** del Teatro rehabilitado. Verificar que WebGL está dibujando y que carga la comparativa de sus hojas grises.
2. Cambiar a **Antes de la reforma**. El detalle de la escena actual no existe en el otro estado: la aplicación pasa al conjunto del Teatro y abre su fototeca histórica, sin recargar el Atlas. Volver a **Actual** y abrir de nuevo el Frente escénico.
3. Pasar desde el enlace del Atlas al Simulador con la misma parada. Cambiar a **Antes de la reforma**, comprobar fototeca y **Corte D de Almagro**, y volver a **Actual** y a la portada del Atlas.
4. Se comprueba que las escenas dibujan geometría; la sola existencia de un lienzo no se toma por renderizado. Se decodifican las dos láminas de 1240 × 694, se comprueban las transiciones y se anota si se pierde el contexto durante ellas.

## Resultado

- **WebKit 26.0, perfil iPhone 13 Mini de Playwright, 375 × 629 CSS:** las dos épocas, ambas láminas, el corte en el Simulador y el regreso al Atlas pasaron. No se registraron excepciones de página, avisos de consola, respuestas HTTP de error ni pérdida de contexto en ese recorrido.
- **Chromium 159 en Edge, escritorio de 1280 × 850, WebGL por software:** se verificaron el Frente escénico, ambos cambios de época, la fototeca histórica y el corte. La captura del Frente escénico muestra las dos hojas dentro del vano en la propia escena del Atlas, fuera del estudio aislado. No se equipara el desempeño por software al de un ordenador con su GPU.
- **Límite visual del ensayo móvil:** en la captura WebKit de escritorio con perfil móvil, el Frente escénico muestra los controles pero no el modelo, aun quitando el panel y activando la luz de día; el motor sí registra triángulos y sigue sin pérdida de contexto. La prueba pasa en navegación y carga, no certifica el encuadre visible en el iPhone. Queda por distinguir encuadre, composición de WebKit o un artefacto de la captura. La imagen de escritorio sí muestra la puerta y la escena. El recorrido entero volvió al Atlas en ambos perfiles. En escritorio se registraron avisos de lectura de píxeles y de búfer; no hubo excepción JavaScript ni pérdida de contexto observada.
- El salto a la vista general al cambiar de época desde la parada de la puerta es intencional: ambos estados comparten una vista exterior, pero no el mismo interior. Al pasar del Atlas al Simulador, y de vuelta, se espera un documento nuevo.

**Seguimiento:** la [prueba del fotograma y su composición](qa-teatro-webkit-composite.md) reprodujo la anomalía de la captura tanto en el Teatro como en un lienzo de dos colores. No equivale a una prueba en el iPhone físico.

## Cómo repetir

Desde el repositorio, con la copia de `dist` de la rama y Node instalado:

```sh
npm install --no-save playwright
npx playwright install webkit chromium
python -m http.server 8000 --directory dist

# En otra terminal:
node research/mobile-atlas/theatre-era-3d-smoke.mjs http://127.0.0.1:8000/index.html webkit
node research/mobile-atlas/theatre-era-3d-smoke.mjs http://127.0.0.1:8000/index.html chromium
```

El primer perfil simula un iPhone 13 Mini con WebKit; el segundo usa tamaño de escritorio. Los registros de triángulos son señales de dibujo, no un banco de rendimiento. El ensayo no mide memoria o batería ni sustituye una prueba en Safari sobre el iPhone físico. Si se configura `SAGUNTUM_ERA_CAPTURE_DIR`, el directorio debe existir y las capturas se escriben ahí, no en la aplicación.
