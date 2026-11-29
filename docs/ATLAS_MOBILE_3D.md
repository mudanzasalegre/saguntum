# Atlas: arranque 3D adaptativo y recuperación móvil (candidato posterior a v55)

Base: e91270f7e3f44d9324ebef7fccb6e9c85fbf6eb8 (Sites v55). Incidencia: el Atlas no muestra 3D en varios móviles mientras el Simulador sí. No se dispone de logs del dispositivo afectado.

- Atlas anterior: antialias siempre, DPR fijo, mapa de sombras inicial de 1536/2048, construcción de todo un ámbito antes del primer render, carga simultánea de metadatos, dos ortofotos en memoria y un ImageData completo.
- Perfil gráfico independiente del layout; reconoce iPad/táctiles en horizontal. WebGL2 sin MSAA móvil; en escritorio, reintento sin MSAA. Perfil seguro sin sombras, ortofoto limitada a 1024 y máximo de 750 000 píxeles de salida. Perfil normal conserva la geometría detallada y adapta la resolución según intervalos de render. No obliga WebGPU en Atlas.
- Carga concurrente de JSON limitada a 2/4/8. El modo seguro simplifica sólo fachadas genéricas y vegetación procedural. La ortofoto respeta el límite de textura y se procesa por franjas; un fallo de imagen no impide abrir la geometría.
- Ante fallo de contexto, render o arranque de geometría, reintenta una vez con ?atlas3d=seguro antes de ?vista=plano. Marcador de inicio independiente del Simulador. En Capas se puede regresar a calidad automática. Desde el plano hay acceso explícito al 3D progresivo del Simulador manteniendo lugar y parada.
- No cambia modelos patrimoniales, inventario, identificadores, ni motor del Simulador. No es una migración completa del Atlas al streaming.

## Validación

`node research/mobile-atlas/validate-policy.mjs` verifica perfiles de móvil/tableta/escritorio, presupuestos, textura, antialias, regulación, concurrencia y enlaces. Política equivalente probada localmente. Pendiente prueba integrada de navegador sobre distribución completa, hardware Android/iOS y publicación en Site original. Sin mediciones de FPS o memoria real. Se mantiene SITES_SYNC.md en v55 hasta confirmar despliegue.
