# Paseo del Pantalán · recorrido secuencial en ambos visores

Fecha: 19 de diciembre de 2026. Runtime exacto: `43a63f10646eeead2ba3403684d72f9ec4d48b5f`. La prueba cubre la navegación de la maqueta existente, no valida la altura de los vuelos y rellanos de la llegada.

- Desde el mapa general se entra en Conjunto por su enlace directo. Se pulsa nueve veces **Siguiente**, siguiendo exactamente el orden del catálogo hasta Cinta. Se pulsa **Anterior** para volver a Recorrido y se recarga: Recorrido sigue seleccionado.
- Cuatro sesiones: Atlas progresivo y Simulador, cada uno en WebGL2 y Lectura en plano. Son 40 lecturas de primera llegada más ocho comprobaciones de retorno/recarga. En las sesiones 3D se espera al modelo patrimonial activo en cada parada; no se confunde el cambio de etiqueta con el modelo preparado. Sólo un modelo de detalle residente.
- WebKit en nube, viewport móvil 375 × 664, escala 3, táctil. Las pruebas detectan excepciones JavaScript y peticiones a archivos locales ausentes. No equivalen a iPhone físico, WebGPU ni Atlas clásico.
- Reproducir con `SAGUNTUM_WEBKIT_EXECUTABLE=<binario-WebKit> python research/mobile-atlas/test-paseo-secuencial-webkit.py dist <salidas>`; [registro completo](../../research/mobile-atlas/paseo-secuencial-webkit-qa.json). El [catálogo](../../dist/assets/data/pantalan-paseo-visit.json) se usa como referencia para las diez paradas.

Se cierra la incertidumbre de si el Paseo actual se recorre sin saltos en estos dos modos. Se mantienen abierta la visita y la [matriz de 73,5/100](./visita31-paseo-auditoria-integral.md), que exige volver a verificar la llegada tras una corrección sustentada y deja pendiente Safari en el dispositivo y la sección final de la escalinata. No se han cambiado geometría, pasos, acceso ni fases.
