# Sagunto · Plaça de l’Algepsar 5 — revoco azul

Sector 21-B. Parcela 3259511YJ3935G, parte 2, arista 3 de 10,348 m en la maqueta. La foto catastral de 2014 y las vistas de 2018/2022 muestran un frente de revoco azul en ambos niveles, molduras claras y zócalo de piedra. Ambas bases dibujaban revoco crema.

- [PEP tomo I, p.13](https://aytosagunto.es/media/y1zhyqmy/04-95pl_tomoi_opt.pdf#page=13)
- [Catastro: fachada, EXIF 30/06/2014](https://ovc.catastro.meh.es/OVCServWeb/OVCWcfLibres/OVCFotoFachada.svc/RecuperarFotoFachadaGet?ReferenciaCatastral=3259511YJ3935G)
- [Vista de calle agosto de 2022](https://www.google.com/maps/@?api=1&map_action=pano&pano=EbC2atY--BlN1TlEjz1_8Q&heading=270). Tono aproximado, no medición colorimétrica ni copia de imágenes.

Se modifica exclusivamente el revoco coplanar e3 de Street/Fine mediante marcador de material −9, conservando el zócalo, recercos de huecos, molduras, cornisas, ventanas, balcones y el resto de caras. La primera alternativa dejaba rayas claras discontinuas en las juntas entre módulos; se descartó. La segunda limita el muestreo de carpintería al soporte real de la textura para eliminar ese artefacto sin cambiar los marcos. No varían geometría, volumen, alturas, colisión, textura global ni Overview. Los tres archivos del worker y materiales GLSL/WGSL son inseparables.

## Validación
Base 85d3585a1cc04a7a50cd5b4ace3d56e6b24493fd. CPU: 1291 filas, 6 triángulos Street y 42 Fine existentes reciben marcador, ningún triángulo nuevo. Posiciones, colores de vértice, UV, índices, huecos y filas intactos. Cinco cierres previos ×32 combinaciones exactas, Cavallers20 y presupuesto saturado 4500/6152 sin pérdida ajena, 36 rayos y 12 guardas de costura. JS sintáctico.

WebKit software: cuatro casos base y cuatro finales listos con la parte exacta activa, 0 errores JS/shader, antes/después en Atlas compatible y Simulador, alejamiento a 0 chunks y retorno. Cambio RGB>8 local A 65665 y B 34547 en los dos visores. Las rayas desaparecen, el recorte local es idéntico tras el retorno, entre visores sólo difiere la cabecera. La vista alejada completa difiere 4 píxeles A y 1 B, compatible con muestreo progresivo; 2D idéntico byte a byte. El intento de probar WebGPU con Chromium no arrancó porque el ejecutable real no está instalado; WGSL revisado y comprobado sintácticamente en JS, no compilado en GPU. Gate de revisión WebGPU antes de integrar/publicar. No se afirma Safari físico ni estado contemporáneo de la fachada.

[Comparativa](algepsar5-revoco-visores.webp).
