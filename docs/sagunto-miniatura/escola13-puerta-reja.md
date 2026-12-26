# Carrer de l’Escola 13 — puerta y ventana enrejada

Pieza exacta `cat-3457905YJ3935G_part1-0`, e5 (4,11096 m), separada del frente e4 y la parte 2 de Judería. [Fotografía DGC, 30 junio 2014](https://ovc.catastro.meh.es/OVCServWeb/OVCWcfLibres/OVCFotoFachada.svc/RecuperarFotoFachadaGet?ReferenciaCatastral=3457905YJ3935G) y vistas manuales de septiembre 2017/agosto 2022 confirman puerta izquierda y ventana derecha enrejada con machón intermedio. El aspecto de hoja cambió; se representa cerrada, mate y genérica, no se copia ornamento, foto o textura. Tamaños y tono interpretativos, no medición ni estado actual de acceso.

La fachada genérica anterior tenía un gran escaparate. Se sustituye sólo el frente e5 bajo el antiguo dintel, con puerta y respaldo opaco tras la reja. No se modifica la fachada perpendicular e4, parte 2, vecinos, planta superior, huella, tejado, calle, rasante, colisiones, vista lejana o Classic.

## Comprobaciones
- Base exacta `d0e566309d868240d92f1efb0576970e14302955`, rebase conservando Furs y Ermita. Node syntax / git apply check. CPU 576 rayos por modalidad, 448 cambios sólo en planta baja e5, 64 puerta y 40 reja/fondo opaco, 128 superiores exactos; 22/22 tris superiores intactos excepto 2 del dintel antiguo en su cota exacta. Near 139→191, Street 37→105, Overview, vecinos, Furs y Ermita exactos por hash de tri/material/UV/normal y metadatos. Sin degenerados UV ni rayos perdidos.
- Atlas progresivo y Simulador WebKit A/B: 4/4 listos y sin errores de página. Recorte A [145,140,520,470] 121.539 píxeles cambian, antes/después/máscaras idénticos entre visores. B [325,190,420,460] 19.568/19.732 píxeles cambian, candidato idéntico en ambos con pequeñas diferencias de fondo en las capturas base. No se certifica carga global (5–6 peticiones de fondo pendientes), Safari físico o WebGPU.
- Plano 2D: 2/2 pares idénticos píxel a píxel.

[Comparativa renderizada](escola13-puerta-reja-visores.webp). Cambio sólo de rama.
