# Teodoro Llorente 157, Puerto de Sagunto — cierres arqueados

Candidato basado en `8c9838fc0a8a698b15868ed674e424fc53d6137c`, cotejado con v91. Referencia: [fotografía pública de Catastro, RC8340706YJ3984A](https://ovc.catastro.meh.es/OVCServWeb/OVCWcfLibres/OVCFotoFachada.svc/RecuperarFotoFachadaGet?ReferenciaCatastral=8340706YJ3984A), contrastada con observación a pie de agosto de 2022. No se reutiliza ninguna imagen de referencia.

Dos cierres cerrados con arcos de piedra: puerta más estrecha y oscura al este, garaje ancho claro al oeste. Las proporciones son interpretativas, no un levantamiento. El guard se limita a P4/e3, huella y perfil exactos. Conserva la cubierta ya corregida, primer piso, balcón, vecinos, umbral y colisiones. Sólo el nivel de detalle cercano sustituye los huecos rectangulares; la vista lejana conserva su geometría. La segunda variante retira las falsas líneas del antiguo dintel, reutilizando el material CC0 de chapa horizontal en el garaje. No altera accesos físicos.

## Comprobaciones

- CPU: 320 rayos de primera superficie y 64 testigos de máscara, 96 altos idénticos, 71 filas negativas, #57 preservado en 3 LOD, +1 mm no aplica; 48 tris de hoja exactos respecto de V1 y cuatro tris coplanares añadidos para separar material. Sintaxis Node y parche verificados.
- Atlas progresivo y Simulador WebKit en dos vistas A/B, 4/4 listos y sin errores de página. Recorte local A [90,218,650,462] y B [200,225,735,459]: imágenes y máscaras de variación idénticas entre ambos visores; 97.494 y 97.195 píxeles cambiados respectivamente. Las peticiones de fondo globales permanecían 4–6 pendientes; no se certifica carga completa del territorio ni Safari físico/WebGPU.
- Plano 2D: 2/2 pares idénticos píxel a píxel.

[Comparativa renderizada](llorente157-arcos-visores.webp). Sólo rama de recopilación.
