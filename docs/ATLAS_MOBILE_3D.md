# SAGUNTUM v56 — Mobile Compatibility & Adaptive Rendering

La v56 parte de Sites v55 y del commit de GitHub `e91270f7e3f44d9324ebef7fccb6e9c85fbf6eb8`. Conserva los 33 lugares, sus modelos y la numeración de las visitas. La versión guardada, el despliegue y las comprobaciones públicas se documentan en el [registro de publicación](SITES_SYNC.md).

## Cómo abrir una visita

| Vista | Ejemplo de enlace | Comportamiento |
| --- | --- | --- |
| Atlas detallado | `#castle/almenara` | Abre la parada de Almenara con WebGL 2 y ajusta la resolución durante la visita. |
| Atlas en modo seguro | `?atlas3d=seguro#castle/almenara` | Abre la misma visita con menor resolución, sin sombras dinámicas y con texturas de hasta 1.024 píxeles por lado. |
| Atlas 3D compatible | `?atlas3d=progresivo#castle/almenara` | Abre Almenara con el motor progresivo del Simulador, con buscador, paradas, lectura histórica y acceso a la guía detallada. |
| Atlas en plano | `?vista=plano#circo/circo-historica` | Abre directamente la parada histórica del Circo y permite recorrer la guía en 2D. |
| Simulador | `#simulador/castle/almenara` | Abre la visita en el Simulador completo, con su propia sesión. |

Desde **Capas** se puede elegir el modo seguro o el compatible. Si falla el Atlas detallado, la recuperación prueba el modo seguro, después el compatible y finalmente el plano. Los cambios de motor cargan un documento nuevo y conservan el identificador del lugar y de la parada en la URL. El Atlas compatible y el Simulador guardan las visitas por separado. Desde el modo compatible, **Guía detallada** abre la parada en el plano del Atlas editorial.

## Presupuestos gráficos y diagnóstico

El Atlas aplica el perfil móvil cuando detecta un puntero táctil o cuando el lado corto de la ventana mide como máximo 760 píxeles CSS. En ese perfil prescinde del antialiasing del contexto WebGL y limita las cargas simultáneas de datos a cuatro. El presupuesto de dibujo es de 1,45 o 2,3 millones de píxeles, según los recursos detectados. El modo seguro limita el dibujo a 750.000 píxeles y las cargas simultáneas a dos. La resolución baja cuando se pierden fotogramas y puede subir después de tres intervalos estables de al menos 29 fps en móvil.

Los 24 contextos arquitectónicos se cargan al abrir su región. El Atlas conserva un máximo de una región construida en móvil o modo seguro y dos en escritorio. Al desalojar una región libera sus recursos gráficos. Las ortofotos se procesan por franjas y el relieve sigue disponible si falla la imagen. En el motor progresivo, la selección automática de WebGPU depende de la capacidad del adaptador y de la paridad de funciones comprobada. WebGL 2 sigue disponible como alternativa.

**Diagnóstico gráfico** está en Capas, en el aviso del plano y en los ajustes del Atlas compatible. Muestra el modo, el lugar, la parada, los datos gráficos disponibles y los fallos recientes. Quien visita el Atlas puede copiar el informe y compartirlo. El diagnóstico permanece en el navegador.

## Pruebas reproducibles

Las tres suites comprueban la política gráfica, la integración de v56 y la recuperación de sesiones. Se ejecutan desde la raíz del repositorio.

```sh
node research/mobile-atlas/validate-policy.mjs
node research/mobile-atlas/validate-v56.mjs
node research/mobile-atlas/validate-session.mjs
```

Con `dist/` servido y Playwright con Chromium instalado, la suite de navegador acepta la URL del servidor. El [workflow de GitHub Actions](../.github/workflows/atlas-mobile-validation.yml) fija Ubuntu 24.04 y la versión de Playwright.

```sh
SAGUNTUM_GPU_SMOKE=1 node research/mobile-atlas/browser-smoke.mjs http://127.0.0.1:8000/
```

| Perfil emulado | Comprobación con acceso gráfico bloqueado | Comprobación con renderizado por software |
| --- | --- | --- |
| iPhone 13 | Recupera el plano compatible y conserva la parada de Almenara y el enlace a su guía. | El Atlas detallado dibuja triángulos en Almenara. |
| iPad Pro de 11 pulgadas, en horizontal | Recupera el plano desde el modo seguro y conserva la parada histórica del Circo. | El Atlas seguro dibuja triángulos en Almenara. |
| Pixel 7 | Abre explícitamente el plano editorial con la parada histórica del Circo. | El Atlas compatible dibuja triángulos en Almenara. |

Los seis escenarios comprueban la ausencia de excepciones de aplicación sin capturar. Chromium con SwiftShader permite verificar geometría dibujada y navegación. En la URL pública, WPE WebKit 26.0 sobre Debian 13, con perfil de iPhone 13 y gráficos por software, abrió el plano histórico del Circo y dibujó 2.954.057 triángulos en el Atlas detallado de Almenara. Ambas visitas conservaron su parada en el diagnóstico. Quedan por comprobar Safari de Apple, los dispositivos iOS y Android físicos y su consumo de memoria, estabilidad y rendimiento. El [registro de publicación](SITES_SYNC.md) identifica los resultados y la distribución a la que corresponde cada ejecución.
