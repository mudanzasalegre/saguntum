# Teatro · La vista se mantiene al girar en WebKit emulado

15 de diciembre de 2026. Base funcional: rama de trabajo, commit `26904d7243fd16c4ee6d9119bf627ac0dfe1be40`. Esta ronda documenta una prueba de integración, sin cambiar el código del visor, el modelo ni el Site.

![Atlas y Simulador al cambiar al Teatro histórico, girar y volver al estado actual](qa-teatro-webkit-orientacion.webp)

## Qué se comprobó

- **Vertical, 375 × 629 px CSS:** abrir el Frente escénico actual y pasar a **Antes de la reforma**. El estado histórico muestra el conjunto, no la cámara interior contemporánea.
- **Horizontal, 629 × 375 px CSS:** cambiar el tamaño de la ventana virtual manteniendo seleccionada la época histórica. Se conserva el modelo 3D en Atlas y Simulador. En Simulador se usa **Ocultar interfaz** para comprobar el monumento sin el panel encima.
- **De vuelta a vertical:** el Teatro histórico se mantiene al restablecer el tamaño inicial. Al volver a **Actual**, ambos visores recuperan el Frente escénico. El Simulador permite mostrar de nuevo la interfaz sin abandonar la visita.

Los lienzos se redimensionaron en ambas direcciones sin registrar pérdida de contexto ni desbordamiento de la página. Las capturas muestran la escena visible en esos momentos. No simulan el sensor de orientación ni certifican Safari en un iPhone físico. Tampoco descartan la [anomalía de composición documentada al cambiar sólo el tamaño interno del lienzo](qa-teatro-webkit-composite.md): en esta prueba cambia el tamaño de la ventana CSS.

## Cómo repetir

Desde el checkout de la rama:

```sh
npm install --no-save playwright
npx playwright install webkit
python -m http.server 8000 --directory dist

# En otra terminal:
node research/mobile-atlas/theatre-orientation-smoke.mjs http://127.0.0.1:8000/index.html ./capturas
```

El directorio de capturas es opcional. El script comprueba ambos estados en los dos visores y sólo admite una dirección local. No toca el Site público ni las preferencias del usuario.
