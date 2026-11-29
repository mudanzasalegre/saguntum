# SAGUNTUM v56 — Mobile Compatibility & Adaptive Rendering
Base: Sites v55 / GitHub e91270f7e3f44d9324ebef7fccb6e9c85fbf6eb8.
- Atlas detallado: WebGL2 sin MSAA en táctiles, presupuesto adaptativo de píxeles, texturas y sombras limitadas. No cambia los modelos patrimoniales de v55.
- Ortofotos tratadas en franjas; si falla la imagen, el relieve sigue visible.
- 24 contextos arquitectónicos se difieren por ámbito y liberan al desalojar ese ámbito. Guías y planos permanecen disponibles.
- Recuperación: Atlas detallado → seguro → Atlas 3D compatible con el motor progresivo del Simulador → plano 2D. Un contexto GPU por documento. El cambio de motor conserva el hash de lugar/parada; sesiones separadas.
- Capas ofrece elección manual. El Atlas compatible mantiene las rutas y el título propio, buscador, guía de paradas, lectura histórica y acceso a la guía detallada. Utiliza la interfaz adaptada del Simulador, no la interfaz editorial clásica exacta. WebGPU sigue sujeto a la política de paridad; WebGL2 es el motor automático de referencia.
- El Simulador completo conserva su ruta y sesión.
## Validación
`node research/mobile-atlas/validate-policy.mjs` ; `node research/mobile-atlas/validate-v56.mjs` y `node research/mobile-atlas/validate-session.mjs`. Pruebas de presupuesto y rutas no son pruebas de GPU física. Pendientes validación de hardware iOS/Android y publicación en el Site original; no se dispone del conector de publicación en esta sesión. SITES_SYNC.md distingue la validación del candidato v56 de la evidencia de publicación v55.

El diagnóstico gráfico local se puede copiar desde Capas, desde el aviso de plano y desde los ajustes del Atlas compatible. No se recoge telemetría remota. La regulación móvil admite una cadencia estable de 30 fps, evitando exigir 60 fps para mejorar resolución.

## Pruebas y publicación
- `node research/mobile-atlas/validate-policy.mjs`, `node research/mobile-atlas/validate-v56.mjs` y `node research/mobile-atlas/validate-session.mjs` son pruebas reproducibles sin GPU. Durante la revisión se ejecutaron 156 aserciones sobre los módulos recuperados usando dobles controlados de URL y almacenamiento; no se trata de pruebas en navegador real.
- `browser-smoke.mjs` proporciona pruebas integradas de navegador con perfiles iPhone/Android y un caso opcional con renderizado software. Requiere servir `dist/` y Playwright. La suite se ha ejecutado sobre la distribución completa en GitHub Actions; ver el registro de validación en SITES_SYNC.md.
- El enlace «Guía detallada» del modo compatible abre el Atlas editorial en plano sin entrar en un ciclo de fallos gráficos. «Atlas completo» reintenta el motor nativo; «Simulador» abre el modo original. No se cambia el Site público hasta que el despliegue sea comprobado.
