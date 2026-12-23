# Barrio Obrero–Gerencia · cuatro cubiertas adicionales

Base `71f8e866cf6e31a5c1997b76c633db235df2cf33` de sagunto-miniatura-recopilacion. Se preserva todo el trabajo previo (Furs, A4, Na Marcena/Rams y las once cubiertas B anteriores); no se publica la web desde esta revisión.

## Evidencia

[CNIG MDS 0,5 m](https://centrodedescargas.cnig.es/CentroDescargas/detalleArchivo?sec=13123933) y [MDT 0,5 m](https://centrodedescargas.cnig.es/CentroDescargas/detalleArchivo?sec=13152247), hoja 0696-8-1 COB3, vuelo 2023, EPSG:25830, alturas ortométricas, SCNE CC BY 4.0. Contraste con ortofotografía PNOA archivada, cartografía catastral e [ICV WFS viario](https://terramapas.icv.gva.es/0901_Viarias). Se conservan todas las muestras originales de interior (erosión 1m), sin trasladar la malla ni terreno; los residuos son respecto al raster, no precisión de un levantamiento arquitectónico.

| Inmueble y cuerpo | Centros | RMS cercano, antes → después (m) | RMS distante, antes → después (m) |
| --- | ---: | ---: | ---: |
| Catorce de Abril 55, RC8541308 P4 | 74 | 2,550 → 0,010 | 2,214 → 0,010 |
| Catorce de Abril 51, RC8541310 P3 | 114 | 1,211 → 0,029 | 0,880 → 0,029 |
| Teodoro Llorente 151/153, RC8340709 P2 | 228 | 1,571 → 0,151 | 1,201 → 0,151 |
| Teodoro Llorente 156, RC8440216 P3 | 65 | 1,910 → 0,091 | 1,571 → 0,091 |

- C55: plano de cubierta inclinado sobre el cuerpo trasero, pendiente estimada 38,36 %. Portal ICV709590 #55, no se afirma fachada actual ni material.
- C51: cubierta a dos aguas, dos pendientes contrastadas y cumbrera aproximada de 20,23 m. Cuerpos P1/P2 no modificados; no restaurar la malla lejana P2 solapada con vecinos.
- L151/153: dos puntos de portal ICV702200/701640 en P2 identifican la finca; mediana 19,413 m y plataforma de 19,40 m, con patio interior conservado. Se comprobó que 891 rayos cercanos y 841 lejanos del patio siguen sin techo falso, sin cerrar el hueco. 
- L156: dirección confirmada por consulta DGC, [portal ICV](https://terramapas.icv.gva.es/0901_Viarias) en la parcela; plano posterior de pendiente 8,11 %. Se conserva la geometría inferior, sin inventar pretil, techo de vecino ni ventanas. P1/P2 no modificados.

Los remates previos donde se mantienen son convenciones de representación, no petos medidos. Se preservan huellas, huecos, aperturas, fachadas inferiores, terreno y recorrido. Ninguna dirección se presenta como ubicación exacta de una entrada en el cuerpo trasero.

CPU: 481 centros comprobados en los niveles cercano/detallado/distante, sólo cuatro IDs exactos cambian, sin nuevos cuerpos ni solapamiento. Las once cubiertas previas del grupo B se conservan; los siete controles de Sagunto (incluyendo Furs, Na/Rams y A4) guardan geometría y atributos exactos. Los huecos y contadores de aperturas no cambian. Guardas por identidad/huella/perfil/datum y negativos independientes como en cada candidato. No hay un incremento de cobertura integral de calles.

RMS global ponderado por los mismos 481 centros: 1,735→0,110 m cerca y 1,398→0,110 m lejos. Estos residuos incluyen todos los puntos y comparan sólo la superficie observada, no la fachada completa ni una medida del estado presente.

## Resultado real de los visores
32 vistas cercanas correctas, dos poses por ubicación y versión en Atlas y Simulador; cuatro secuencias de alejamiento/retorno sobre todo el sector 16_2. En cada retorno se observan las cuatro filas cercanas, y el modelo distante conserva cuatro filas con sus cotas ajustadas, con todas las cotas comprobadas contra las mallas CPU (tolerancia 2 cm de la geometría emitida, no exactitud física). Todas las pruebas sin errores; plano 2D idéntico por visor. [Comparativa](puerto-cuatro-cubiertas-b4-visores.webp) · [Registro](puerto-cuatro-cubiertas-b4-qa.json). Sin validación WebGPU o iPhone físico.
