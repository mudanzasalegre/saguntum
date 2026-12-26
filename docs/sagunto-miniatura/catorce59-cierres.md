# Puerto · Catorce de Abril 59 — cierres del bajo

Barrio Obrero–Gerencia, subzona B. Frente 8541306YJ3984B parte 2, arista 3, 8,438 m. El zócalo de piezas oscuras y los tres cierres (portón, puerta central y ventana baja con reja, SE→NO) se distinguen en la foto catastral y en una vista de agosto de 2022, entre la bajante del nº 57 y el retorno blanco del nº 61. Se conserva la estructura alta, el balcón existente, la cubierta, la huella y la navegación. No se dibuja un acceso abierto ni se afirma que las medidas o los colores sean exactos.

- [Catastro: fachada](https://ovc.catastro.meh.es/OVCServWeb/OVCWcfLibres/OVCFotoFachada.svc/RecuperarFotoFachadaGet?ReferenciaCatastral=8541306YJ3984B)
- [Vista de agosto de 2022](https://www.google.com/maps/@?api=1&map_action=pano&pano=DkQeIR1pf96RTHRfN9D-Qg&heading=216&pitch=7&fov=90) (sólo observación)

El modelo genérico mostraba dos cierres acristalados. La nueva malla cercana los sustituye por tres cierres opacos, conserva el zócalo entre los umbrales y deja intacta la vista lejana. Se retiran los adornos del portal genérico sólo mientras está activa la malla de detalle exacta. La primera iteración se descartó al detectar textura de ladrillo sobre la hoja y reja. La segunda utiliza un acabado sólido exclusivo de estos elementos (20 vértices, 10 triángulos); mantiene las juntas de la fábrica, el portón enrollable y la iluminación. Los dos shaders de producción reconocen únicamente el par de atributos (8,-6). No se altera el resto de materiales.

## Validación
Base ff792f731f49981ae8ae09c5bb0dfb1a015f3b80. CPU: 5040 rayos de cierre y 1288 altos sin alteración, 12 transiciones Near, 11 estados de publicación, 35 partes vecinas del Puerto y 111 testigos Sagunto, incluido Sant Ramon 14. WebKit software: 8/8 casos listos (Atlas compatible y Simulador, dos cámaras, antes/después), sin errores JS ni de shader registrados. Entrada al detalle, alejamiento (0 chunks de detalle activos) y retorno con la misma cámara en ambos visores; el indicador específico sólo está activo cuando corresponde. A: 71.989 píxeles de cambio >8 en el recorte local, B: 68.335, coinciden en ambos visores. El recorte de los nuevos cierres vuelve idéntico tras alejarse y regresar. Vista lejana idéntica en cada pareja, modo 2D idéntico byte a byte; otros sectores podían seguir cargando. No se probó WebGPU físico ni Safari físico. No se acredita vigencia de los cierres en 2026 ni una cota real de la fachada.

[Comparativa](catorce59-cierres-visores.webp).
