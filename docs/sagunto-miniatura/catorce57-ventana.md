# Puerto B · Catorce de Abril 57, ventana baja

Corrección focal de RC8541307YJ3984B P2 e1 (7,9404 m modelados), anclada entre la fachada del 55 con rombo y el ladrillo del 59. En las dos versiones se veía un paño ciego a la derecha del portal donde las referencias exteriores muestran una ventana estrecha con reja. Se añade sólo ese hueco visual cerrado en detalle Fine, conservando el portón, la puerta, volumen, techo y vecinos. No se crea un paso, no se modifica la colisión, ni se restaura un perfil de cubierta de v91 que falta en la rama (integración semántica pendiente separada).

## Fuentes
- [Foto DGC exacta](https://ovc.catastro.meh.es/OVCServWeb/OVCWcfLibres/OVCFotoFachada.svc/RecuperarFotoFachadaGet?ReferenciaCatastral=8541307YJ3984B), 1024×826, fecha no publicada.
- [Vista desde 56](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=39.6625081%2C-0.2208812&heading=195&pitch=8&fov=100) y [desde 61](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=39.6625605%2C-0.2210120&heading=140&pitch=12&fov=100), agosto 2022, corroboran orden y referencias de medianeras. ICV 2025 corrobora planta, no alzado. No se copia ninguna foto como textura.
- Posición y tipos documentados; medidas relativas del hueco, número de barras, persiana/cristal y color son aproximaciones gráficas, no medición ni estado actual acreditado.

## Validación
Único código `dist/js/territory-building-worker.js`, guarda estricta ID/parte/arista, edad, geometría, patrón y tira derecha. CPU +22 triángulos netos Fine, 28 piezas vecinas intactas, Street/Overview exactos, huella/altura/colisión idénticas. 18/18 sondas dentro reconocen receso, 32/32 fuera conservan clase/color, posición ≤1,5 mm por reteselación; ancla +1 mm no aplica.

WebKit nube WebGL2 progresivo, base 38797fcbfd2c4b761d083892c7427d9dc8677187: ocho capturas A/B Atlas/Sim listas, sin errores, máscaras de cambio local idénticas (A2477, B6741 píxeles). Algunos sectores del fondo quedaron pendientes de carga, por lo que no se certifica el arranque global. Plano 2D idéntico Atlas/Sim. No es prueba física Safari, Classic ni WebGPU. Corrección local, sólo rama de recopilación.

[Comparativa renderizada de ambos visores](catorce57-ventana-visores.webp).
