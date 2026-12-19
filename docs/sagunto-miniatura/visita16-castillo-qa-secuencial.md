# Castillo · las 25 paradas consecutivas

Runtime de control: `9b9b9a418a9de91215b18a48918b397d9e75fb31`. Registra la navegación que ya tiene la maqueta; no mide fidelidad ni accesibilidad del Castillo real.

Se abre **Conjunto** desde la vista general, se pulsa **Siguiente** 24 veces hasta **Dos de Mayo** en el orden del catálogo y se pulsa **Anterior** para volver a **Ciudadela**. La aplicación conserva Ciudadela al recargar. Se comprueba el identificador de cada enlace y, en 3D, que la ficha haya montado el modelo patrimonial correcto con una sola visita de detalle residente.

- Cuatro sesiones WebKit: Atlas progresivo y Simulador, en WebGL2 y Lectura en plano. 100 primeras llegadas a paradas y ocho comprobaciones adicionales de retorno o recarga.
- Tamaño móvil de 375 × 664, escala 3, táctil. Sin excepciones de página ni archivos de la app ausentes. No sustituye a Safari físico, WebGPU o Atlas clásico, ni verifica todos los caminos a pie o los 239 recursos gráficos de la [matriz del Castillo](./visita16-castillo-matriz-de-cobertura.md).
- Reproducir con `SAGUNTUM_WEBKIT_EXECUTABLE=<binario-WebKit> python research/mobile-atlas/test-castle-secuencial-webkit.py dist <salidas>`. [Resultados por parada](../../research/mobile-atlas/castillo-secuencial-webkit-qa.json).

No se modifica el modelo, la navegación ni la numeración. No se declaran completos los recintos.
