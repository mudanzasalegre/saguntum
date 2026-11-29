# SAGUNTUM v56 — Mobile Compatibility & Adaptive Rendering
Base: Sites v55 / GitHub e91270f7e3f44d9324ebef7fccb6e9c85fbf6eb8.
- Atlas detallado: WebGL2 sin MSAA en táctiles, presupuesto adaptativo de píxeles, texturas y sombras limitadas. No cambia los modelos patrimoniales de v55.
- Ortofotos tratadas en franjas; si falla la imagen, el relieve sigue visible.
- 24 contextos arquitectónicos se difieren por ámbito y liberan al desalojar ese ámbito. Guías y planos permanecen disponibles.
- Recuperación: Atlas detallado → seguro → Atlas 3D compatible con el motor progresivo del Simulador → plano 2D. Un contexto GPU por documento. El cambio de motor conserva el hash de lugar/parada; sesiones separadas.
- Capas ofrece elección manual. El Atlas compatible mantiene las rutas y el título propio, buscador, guía de paradas, lectura histórica y acceso a la guía detallada. Utiliza la interfaz adaptada del Simulador, no la interfaz editorial clásica exacta. WebGPU sigue sujeto a la política de paridad; WebGL2 es el motor automático de referencia.
- El Simulador completo conserva su ruta y sesión.
## Validación
`node research/mobile-atlas/validate-policy.mjs` y `node research/mobile-atlas/validate-v56.mjs`. Pruebas de presupuesto y rutas no son pruebas de GPU física. Pendientes validación de hardware iOS/Android y publicación en el Site original; no se dispone del conector de publicación en esta sesión. SITES_SYNC.md conserva la evidencia de v55 hasta que se confirme un despliegue.
