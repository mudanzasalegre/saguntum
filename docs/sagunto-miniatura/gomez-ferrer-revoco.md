# Puerto · Gómez Ferrer, revoco del garaje bajo

**Sector:** PUE-E738000-N4393500, tercio B, ICV 13050400 / 462200000275. **Fecha:** 22/12/2026.

El frente bajo de `cat-8441910YJ3984A_part1-0` aparece en tonos cálidos de revoco, no como una chapa gris, en la [fotografía de fachada del Catastro](https://ovc.catastro.meh.es/OVCServWeb/OVCWcfLibres/OVCFotoFachada.svc/RecuperarFotoFachadaGet?ReferenciaCatastral=8441910YJ3984A) (fecha no certificada) y en [la panorámica de calle observada manualmente](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=39.661840,-0.221650) de agosto de 2022. El encuadre se identifica por las dos jambas/machones claros adyacentes. La geometría no procede de la panorámica; las fotos se enlazan, no se incorporan como texturas. La ortofoto ICV 2025 cubre el frente, pero no permite certificar el color exacto ni el acabado actual del pavimento. El saneamiento de 2023 [consta en la auditoría municipal](https://aytosagunto.es/media/liyoltmu/12-aig%C3%BCes-de-sagunt-informe-auditor%C3%ADa-cumplimiento-2023.pdf#page=15).

El Worker de edificios de la rama anterior `d5bfa3d91cbc5ee8fa72fa27385fd722ded38abb` y el publicado v91 representaban ese cuerpo con superficie gris genérica. Se ajusta únicamente el borde e4 (anillo de seis vértices, altura de stock 4,4 m, coordenadas locales [8346.8,1081.6]→[8351.8,1084.6]) a un revoco mate de tono salmón aproximado `#d2a285` (no fotometría). La puerta, rasante, huella, techo, alturas, colisión y edificios contiguos no reciben nueva geometría. No se recrean grafitis, usos, datos personales ni accesos. Classic usa un constructor distinto y ya representaba un tono cálido; no se modifica ni se declara verificado su acabado exacto.

## Comprobación

- CPU: seis comparaciones Street/Fine/Overview con los dos constructores Worker exactos y vecinos: invariancia de posición, índice, normales, UV, métricas, filas, aperturas, geometría (16/32 triángulos del objetivo). Overview bit a bit idéntico. Cambio limitado al color y código de superficie en el borde (2→0), no nuevas draw calls.
- Atlas progresivo y Simulador: WebKit WPE, WebGL2, 800×600, pose fija [8343,8.552,1084.7] / [8349.3,8.4,1083.1], FOV 65, luz de día, calidad 1. Cuatro ejecuciones en frío: ready, pending 0, 22 sectores, 47 piezas de detalle, 325 aperturas, 1.190.648 bytes de fabric y misma cámara. Sin errores JS. En los dos pares cambian exactamente 107.942 píxeles, exclusivamente bbox [179,62,515,433); el resto queda idéntico. El sombreado de la puerta también varía dentro del mismo plano, conservando el hueco.
- Vista intermedia a 106,7 m de distancia de cámara a objetivo (pose [8273,75,1117], FOV 40): cuatro ejecuciones listas con 22 sectores, 55 piezas de detalle, 326 aperturas y 1.186.512 bytes, pending 0, sin errores. Cambian sólo 1.002 píxeles en ambos visores, bbox [381,274,419,316); resto idéntico.
- Modo plano explícito de Atlas y Simulador: cuatro ejecuciones listas, sin petición del Worker modificado; capturas iguales byte a byte por visor.
- No prueba Safari físico, WebGPU ni la altura real de obra ejecutada. No equivale a certificar toda la calle.

![Comparación misma cámara, ambos visores](gomez-ferrer-revoco-visores.webp)
