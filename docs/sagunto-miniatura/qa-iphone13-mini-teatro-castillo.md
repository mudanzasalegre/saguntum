# Prueba de inicio y retorno en el perfil iPhone 13 Mini

**Alcance:** rama `sagunto-miniatura-recopilacion`, base funcional `55ed878eca41cf825727ae129f9af4398309170f`, 14 de diciembre de 2026. Visitas 15 (Teatro) y 16 (Castillo). No se cambian el código de producción, la vista inicial, los controles ni el Site público.

## Resultado

El Atlas arrancó en su portada 3D con el perfil **iPhone 13 Mini** de Playwright: ventana de 375 × 629 píxeles CSS, pantalla emulada de 375 × 812, DPR 3 y entrada táctil. Prueba local con Playwright Core 1.58.2 y WebKit 26.0 para Windows, ejecutable instalado `webkit-2287`. Es emulación, no una prueba con Safari en un teléfono físico ni una medición de memoria, rendimiento o GPU del dispositivo.

1. Arranque desde una sesión nueva, sin forzar modo ni calidad, con geometría dibujada, mapa y controles originales de luz y órbita. Se probaron los dos controles.
2. Teatro: se abrió el estado anterior a la reforma, se decodificó la lámina del arco exterior, se avanzó una parada y se volvió a la portada sin sustituir el documento ni perder WebGL.
3. Castillo: abrió el paso de San Fernando y se encontró su comparativa. El enlace original al Simulador abrió la misma parada; se comprobó que la escena había empezado a dibujar geometría, no sólo que existía el lienzo.
4. «Volver al Atlas» devolvió la portada completa en 3D. Las dos recargas explícitas al cambiar de motor son las previstas. No hubo excepciones JavaScript de página, pérdidas de contexto observadas ni entrada en el plano 2D durante el recorrido. Además del registro de ruta, se guardan por separado los mensajes de consola: en esta pasada se vio un aviso de Fetch para un mosaico. El archivo existía localmente y el viaje terminó; no se determinó la causa del aviso ni se atribuye al teléfono.

La incidencia anterior de caer involuntariamente en el Simulador o no poder regresar al Atlas no se reprodujo en este ensayo. Antes de publicar o al diagnosticar una nueva incidencia, repetir la secuencia en el dispositivo y registrar iOS, Safari y el commit o versión exacta.

## Cómo repetirlo

Seguir el entorno de pruebas de `research/mobile-atlas`. No es necesario añadir dependencias de ejecución del producto ni activar CI.

```sh
npm install --no-save playwright
npx playwright install webkit
python -m http.server 8000 --directory dist
# En otra terminal:
node research/mobile-atlas/iphone13-mini-monuments.mjs http://127.0.0.1:8000/
```

Por defecto el script usa el WebKit de Playwright. `SAGUNTUM_WEBKIT_EXECUTABLE` y `SAGUNTUM_PLAYWRIGHT_MODULE` permiten usar una instalación existente. Si se configura `SAGUNTUM_SMOKE_FAILURE_PNG`, un fallo guarda una captura en ese archivo local. La salida registra el perfil, la revisión, el motor, la ruta, los triángulos y los cambios de documento.

