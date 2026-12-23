# Ermita urbana del Bon Succés — Sagunto, sector 21 A

La pequeña ermita del cruce corresponde a `cat-3259901YJ3935G_part1-0`, no a la parroquia del Bon Succés (RC3161602). La huella oficial y el MDT permiten situarla; no determinan cotas de cubierta o adornos. El modelo anterior la dibujaba como vivienda con balcón y escaparate genéricos.

## Fuentes

- [Joanbanjo, cruce 2018](https://commons.wikimedia.org/wiki/File:Carrers_i_ermita_del_Bon_Succ%C3%A9s_de_Sagunt.jpg) y [serie 2019](https://commons.wikimedia.org/wiki/File:Ermita_del_buen_suceso,_Sagunto_06.jpg): frente y silueta, espadaña de arco abierto, cubierta y pequeña cúpula.
- [UPV, §3.8](https://riunet.upv.es/server/api/core/bitstreams/131496f8-7ff0-47c8-a8a4-62196dac42fb/content#page=19): planta rectangular, cúpula de teja con cruz y espadaña diferenciada; no confundir restauración de la espadaña de 2012 con cúpula.
- [J. L. Nicolás, 4 abril 2026](https://www.world-in-words.com/news/las-ermitas-urbanas-de-sagunto/): confirma cúpula pequeña y cubierta a dos aguas; fecha de publicación no fecha necesariamente la imagen.
- Ortofoto ICV primavera 2025, bbox E733095–733108/N4395741–4395753, huella con canto oeste de 3,401 m y largos de 6,50–6,84 m. El stock 6,6 m, cinco muestras MDS y P95 no son alzados medidos. No se reutiliza ninguna foto de fuente.

## Cambio acotado

Sustituye sólo esa pieza concreta, con revoco cálido, hoja cerrada oscura, dos faldones cerámicos, cúpula verde discreta y espadaña calada. Dimensiones de remate, altura y color son aproximaciones; no se presenta interior, acceso, campana original ni ornamentación perdida como constatados. Huella, rasante, paso, máscaras y colisión se conservan; no se duplican edificios ni se introduce una forma en los paquetes donde la pieza no existe. Mantiene nivel cercano y aéreo simplificado. V3 corrige artefactos de UV de las dos primeras variantes, sin cambiar vértices ni triángulos; no afecta a los arcos de Llorente 157.

## Comprobaciones sobre candidato combinado con HEAD `cea0b78aaa61e21331147c86a27d79a18cce82b1`

- CPU: helper local y Classic 155 caras/296 tri, aéreo 114 caras/218 tri, guardas de ID, anillo, dimensiones, niveles y pruebas negativas de parroquia/vecinos; rebase por dos inserciones de worker, guardas de Llorente conservadas. Node syntax; acabados V3 alteran 12 UV de hoja y hierro, posiciones e índices idénticos.
- Atlas progresivo y Simulador WebKit: A a pie y H elevado, cuatro renders listos sin errores; recortes candidatos exactos píxel a píxel entre modos. Se distinguen remates y puerta sin rayas ni punteado. Las capturas base de los dos modos tienen pequeñas diferencias de fondo, por eso no se declara igualdad de máscaras completas. 6 peticiones de fondo aún pendientes. Plano alternativo 2D idéntico en ambos pares.
- F vista lejana a ~200 m sobre la escena: 4/4 listos, 42 chunks/18604 piezas aéreas, paquetes completos y settled sin fallback/failures. 816 píxeles cambian por modo, todos en recorte del objetivo; conserva el entorno y la silueta reconocible al alejarse. 2–3 peticiones de fondo aún pendientes.
- Atlas clásico: en CPU la geometría/rings y el guard exacto pasan; no hay captura clásica válida: la prueba base agotó 200 s y la candidata cerró el contexto del navegador. No se certifica este modo renderizado, ni Safari físico/WebGPU ni rendimiento global. La rama sirve para continuar el trabajo, no representa publicación.

[Comparativa renderizada de los dos visores](ermita-bonsucces-visores.webp).
