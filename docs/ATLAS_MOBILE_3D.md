# SAGUNTUM · Atlas móvil

## Versión 58 · La vista editorial en el teléfono

La dirección habitual y el enlace de v57 con `?vista=movil` abren la misma portada «Sagunto y su puerto» que en el iPad. El teléfono usa el Atlas de Three.js, sus cámaras, iluminación y controles. En vertical se deja espacio para el paisaje y el minimapa. La guía alternativa de v57 se puede elegir desde Capas mediante `?vista=ligera`.

En teléfonos táctiles de menos de 600 píxeles CSS de lado corto, la vista de Sagunto construye el Castillo y el Teatro originales, la ciudad, el relieve y la ortofoto. En la distancia usa versiones de menor detalle de los otros monumentos. Seleccionar un lugar construye su arquitectura y contexto originales, con las paradas, interiores y lecturas que defina su guía. Algunos conjuntos, como Santa María y la Plaza Mayor, se cargan juntos. La aplicación conserva la precisión del terreno cerca de la visita, limita el dibujo a 30 fotogramas por segundo y libera geometría y texturas al cambiar de conjunto. Cada ámbito puede tener un coste distinto.

Si WebGL falla o se detecta un inicio interrumpido, el teléfono abre el plano editorial de la misma visita. El simulador tiene su propio enlace. Las pruebas incluyen la ruta normal y la compartida en v57, la portada y su minimapa, la visita original de Almenara, el estado histórico del Circo y la recuperación tras una interrupción. La prueba física en Safari del iPhone 13 mini está pendiente.

## Historial de la versión 57

La portada y los enlaces de lugar o parada abren el Atlas móvil en pantallas táctiles cuyo lado corto mide menos de 600 píxeles CSS. El iPad y el escritorio conservan la presentación editorial. El enlace `?vista=movil#atlas` permite abrir la versión ligera en cualquier tamaño, también desde Capas.

La portada ofrece el mapa y el catálogo. Al abrir una visita se cargan su guía, una ortofoto PNOA de 208 × 208 píxeles y una malla reducida derivada de la geometría original. Las maquetas se proyectan con Canvas 2D, sin Three.js ni contexto WebGL. Se dibuja al cambiar de visita, tamaño, orientación de cámara o zoom. El lienzo está limitado a 460.000 píxeles y cada vista a 1.050 triángulos de patrimonio y 512 de terreno. La presentación histórica del Circo dispone de su propia malla. Las maquetas simplificadas representan el exterior y el relieve. La lectura completa de interiores y cortes sigue disponible en el Atlas detallado.

El plano y la guía siguen disponibles si una malla falla. El enlace al Atlas detallado conserva la parada y pide el motor completo de forma explícita. En teléfonos, un fallo de inicialización devuelve a la misma visita ligera. También se recuerda el intento en la sesión para detectar una recarga del documento tras su interrupción. El Simulador mantiene su propia ruta.

Los dos generadores de `research/mobile-atlas/` producen los archivos de `dist/assets/mobile/` a partir del repositorio. Para regenerarlos, instalar `meshoptimizer@1.0.1` en el entorno de herramientas Node 24 y ejecutar `node research/mobile-atlas/build-mobile-models.mjs`, seguido de `python research/mobile-atlas/build-mobile-photos.py` con Pillow. El sitio publicado sirve los archivos generados directamente.

La prueba `phone-visits.mjs` recorre las 33 visitas y las 543 paradas de sus selectores, comprueba la rotación del lienzo y simula una recarga tras un intento interrumpido. `browser-smoke.mjs` comprueba también la vuelta desde el 3D detallado cuando WebGL está bloqueado. El resultado en un iPhone 13 mini físico queda pendiente de la prueba con la nueva versión.

## Historial de la versión 56

### Mobile Compatibility & Adaptive Rendering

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
