# Puerto · Libertad 68: dos campos de color en fachada

Base de integración: `f8343ca90a430765dfbd75e57f76bfd4fa641c81`; contraste de producción v91 `135e0abf64cab3ed1169c412b163d8a2b34328e3`. No es una reconstrucción completa de la fachada ni una medición de las alturas.

## Evidencia
- [Catastro, RC 8339922YJ3983G](https://ovc.catastro.meh.es/OVCServWeb/OVCWcfLibres/OVCFotoFachada.svc/RecuperarFotoFachadaGet?ReferenciaCatastral=8339922YJ3983G), foto frontal sin fecha indicada, con placa 68.
- [Punto de observación manual de calle](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=39.660280%2C-0.223105&heading=7&pitch=16&fov=100), tomas de agosto de 2022 y 2023. No se han copiado imágenes. Coinciden la placa, el paño inferior ocre y el superior gris azulado, opaco y con relieve. No certifican el estado de 2026.

Parte exacta `cat-8339922YJ3983G_part1-0`, arista territorial e5 y Classic e0 (orden inverso). Se divide el paño existente en el forjado del modelo, sin nuevas ventanas o cambios de altura, huella, acceso ni colisión. Los tonos #bc956b/#677073 son aproximaciones; queda pendiente la textura de relieve y el detalle de carpintería. No se cambia el modelo lejano ni se añaden caras superpuestas.

## Verificación
- CPU territorial: Street 41→45, Fine 111→115 triángulos de la pieza; 837 sondas iguales por brazo, cuatro huecos preservados, 47 vecinos idénticos y nivel lejano intacto. Cuatro mutaciones negativas. Rebase del worker sobre el cambio de Lluís Vives, con sus 87 aberturas y 5019 índices preservados.
- CPU Classic: 2→4 triángulos en el paño, 56,657080 m² constantes, 514 triángulos ajenos y 121 sondas de colisión intactos. UV y normales preservadas.
- [Comparativa](libertad-68-visores.webp) en WebKit de nube con WebGL2: Atlas progresivo y Simulador en dos poses fijas NW y SE. NW cambio local (Atlas 122144, Sim 122141 píxeles con diferencia >10); Atlas candidato conservaba una petición de fondo, Sim ambos pendientes 0. SE cuatro capturas listas y pendientes 0, sin errores, 26927 píxeles >10 en ambos (x350–490, y62–515). No se alteraron las aberturas ni el volumen.
- Atlas Classic: dos capturas listas 3D en Puerto, cámara y objetivo idénticos; módulos del candidato cargados con HTTP 200; cero errores, 122 texturas/1410 geometrías, 2628057→2628059 triángulos. Cambio visible localizado en el paño (139635 píxeles >10, x206–683 y84–554); muestra de rendimiento no estabilizada idénticamente en ambos brazos, por lo que no se afirma mejora de velocidad.
- Plano 2D: cuatro resultados listos; capturas antes/después bit a bit idénticas para cada visor. No es una prueba de Safari físico, WebGPU o recorrido integral de la calle.

Sólo rama de recopilación; no integración en main ni publicación.
