# Atlas y Simulador: el relieve no espera a las fotos de cerca

Se abrió la vista general en WebKit emulado (375 × 664, DPR 3, sin service worker). Se retuvo la respuesta del catálogo de fotografías de cerca hasta ver el encuadre general. La prueba no bloquea la comprobación de integridad del relieve.

| Caso | Vista general | Al acercarse al Pantalán |
| --- | --- | --- |
| Atlas progresivo, catálogo retenido | Dibuja; cero teselas finas ni subidas a su textura | Usa tres fases mientras verifica la foto y pasa a una al verificarla; no añade peticiones |
| Atlas progresivo, catálogo responde 503 | Dibuja con los mismos píxeles que en el encuadre del catálogo retenido | No ensayado |
| Simulador, catálogo retenido | Dibuja; cero teselas finas ni subidas a su textura | Mismo paso de tres fases a una sin peticiones añadidas |

El terreno regional se mantiene visible sin esas fotos. Esto no es una comparación de tiempos, una prueba de Safari en un teléfono ni una medición de WebGPU. Tampoco asegura que la vista de cerca mantenga el detalle si ese catálogo no responde.

[Resultados](../../research/mobile-atlas/territory-cold-surface-photo.json) y [prueba local](../../research/mobile-atlas/check-cold-surface-photo.py). Para repetir desde la raíz con Playwright WebKit y Pillow instalados, fija `SAGUNTUM_WEBKIT_EXECUTABLE` al lanzador de WebKit y ejecuta `QA_CASE=atlas,test python research/mobile-atlas/check-cold-surface-photo.py dist /ruta/a/directorio-vacío /ruta/a/resultados`. Los otros casos son `atlas,503` y `sim,test`. El servidor de prueba admite sólo recursos del checkout en loopback.
