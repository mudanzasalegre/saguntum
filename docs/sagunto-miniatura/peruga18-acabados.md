# Sagunto · Antoni Peruga 18: ladrillo y revoco

Base `f749673a0e6b8e9eae29f980e0fcacd4e6666319`; público v91 `135e0abf64cab3ed1169c412b163d8a2b34328e3`. Parte `cat-3359415YJ3935G_part1-0`, idx1844, e10 [3201,6;−736,1]→[3210;−737,1], 8,459 m en planta del modelo. No confundir con el 16 ni el 6.

## Evidencia y límites
[Foto oficial Catastro RC3359415YJ3935G](https://ovc.catastro.meh.es/OVCServWeb/OVCWcfLibres/OVCFotoFachada.svc/RecuperarFotoFachadaGet?ReferenciaCatastral=3359415YJ3935G), 30/06/2014; [Street View normal agosto 2022](https://www.google.com/maps?layer=c&cbll=39.6796304,-0.2807763), [julio 2018](https://www.google.com/maps?layer=c&cbll=39.6796324,-0.2807568). El número 18 y la bajante del 16 identifican el frente: ladrillo rojizo visto arriba y revoco claro abajo. La foto catastral confirma la separación a la altura de forjado; la dominante cálida de la foto no permite medir color. [ICV 2025 RGB15 cm](https://dadesobertes.gva.es/es/dataset/ortofoto-de-2025-de-la-provincia-de-valencia-en-rgbi-y-de-15-cm-de-resolucion) confirma orientación, no elevación/material. No se copian imágenes de referencia. Estado del acabado en diciembre de 2026 no verificado físicamente.

Se cambia sólo el acabado de los polígonos planos del e10 con materiales existentes. El límite coincide con el forjado proxy del modelo Y55,9 m, no se presenta como cota medida. No se altera volumen, alturas, tejado, jambas, portón, huecos, balcones, zócalo, calle, colisión ni vecinos. Tono interpretativo.

## Comprobaciones
- CPU real: 1.443 rayos por Street/Near, hits/profundidad iguales; 455 fondos de hueco conservados, cero cortes de jambas o fondos por la transición. 41/81 triángulos ajenos exactos; 60 partes cercanas por 3 LOD y 3 guardas negativas por LOD exactas. Street 45→49 triángulos, Near 109→113, 8 vértices extra por modo; Wide/overview exacto.
- [Antes/después](peruga18-acabados-visores.webp): WebKit de nube WebGL2; misma cámara por par. A eye [3209,5554;55,08315;−735,1954], target [3207,6;56,15;−736,8143]; B eye [3200,5;56,03;−733,35], target [3203,2;56,26;−736,2905]; FOV72. Ambos visores listos, fabric asentado y sin errores; carga de fondo pendiente A Atlas1/1 Sim1/3, B Atlas2/2 Sim1/1. Diferencia idéntica en Atlas y Sim: A137.702 píxeles bbox(83,62,800,570); B80.502 bbox(236,62,606,570). La franja coincide con separación entre filas y no corta huecos; vecinos y carpinterías conservados. No afirmar carga de fondo terminada ni prueba de Classic/Safari físico/WebGPU.
- Alternativa plano 2D: imágenes idénticas por visor.

Sólo rama de recopilación, sin main ni publicación.
