# Campana de la ermita urbana del Bon Succés

Complemento de la reconstrucción 452a394, sobre `b4324066312e727115c50a83c804de89741e1670`. La espadaña y el vano ya existían, la campana no. [Campaners, registro 3556](https://campaners.com/php/campana1.php?numer=3556) documenta la campana de 1942, 30 cm de diámetro y 25 cm de altura, y yugo de madera; [Joanbanjo, frontal](https://commons.wikimedia.org/wiki/File:Vista_frontal_de_l%27ermita_del_Bon_Succ%C3%A9s,_Sagunt.jpg) y [detalle de cubierta y espadaña del 9 abril 2018](https://commons.wikimedia.org/wiki/File:Ermita_del_Bon_Succ%C3%A9s_de_Sagunt,_espadanya_i_c%C3%BApula.jpg) confirman posición centrada detrás de la cara frontal y debajo del yugo.

Modelo interpretativo acotado: campana de bronce con boca y yugo esquemático. Únicamente diámetro/altura del bronce respaldados por ficha; ubicación, perfil y proporciones del yugo son aproximaciones relativas a las fotos, no levantamiento. No se replica inscripción, motor, herrajes ni sonido; no cambia el arco, cubierta, fachada, acera, acceso, colisión ni la parroquia homónima. Se conserva la silueta lejana sin añadir minidetalle.

## Comprobaciones
- CPU: helper local/Classic +166 tri, overview/aéreo idénticos; 12 negativas y 10 rayos del vano, guardas de Furs y Escola 13 preservadas. UV de detalle no degeneradas (det mínimo 1,2473e-7), geometría anterior intacta. Rebase de dos hunks exactos en worker y uno en helper, sintaxis Node.
- Cámara de diagnóstico elevada G (4,18 m del vano): cuatro renders de Atlas progresivo y Simulador WebKit listos, sin error. 4.461 píxeles cambian por modo, exactamente el mismo recorte y máscara entre ambos; todos dentro de x361–442/y244–387, hueco abierto alrededor de la campana. 6 peticiones de fondo en cada prueba, no se certifica carga global. Plano 2D idéntico píxel a píxel en ambos pares. Atlas clásico comprobado en CPU, no renderizado, ni Safari físico/WebGPU.

[Comparativa renderizada](ermita-bonsucces-campana-visores.webp). Sólo rama de recopilación.
