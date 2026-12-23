# Sector 21 · cuatro cubiertas en Na Marcena, José Lerma y Aqüeducte

Base de integración `e8a9d366a6ed969a158576f4c75a05290e27e26e`, rama sagunto-miniatura-recopilacion. Se conservan Na Marcena 13, Rams, Berenguer, Diana y todas las mejoras previas del Puerto. No se modifica la web pública.

La geometría de cubierta se contrasta con [CNIG MDS 0,5 m](https://centrodedescargas.cnig.es/CentroDescargas/detalleArchivo?sec=13118296) y [MDT 0,5 m](https://centrodedescargas.cnig.es/CentroDescargas/detalleArchivo?sec=13151986), hoja 0668-6-8 COB3, vuelo 2023, EPSG:25830, alturas ortométricas, SCNE CC BY 4.0; también con la ortofoto PNOA archivada, cartografía catastral y, en los tres primeros casos, referencias a pie de calle. Se mantienen los puntos atípicos; los residuos son diferencias con la superficie LiDAR, no tolerancia certificada de obra.

| Cuerpo | Celdas | RMS cercano anterior → propuesto (m) | Máxima cota de cubierta cercana propuesta (m) |
| --- | ---: | ---: | ---: |
| Na Marcena 32, RC3258921 P3 | 101 | 0,795 → 0,062 | 69,043 |
| José Lerma, RC3259013 P2 (sin número de portal verificado) | 198 | 0,557 → 0,015 | 65,341 |
| José Lerma 13, RC3259009 P2 | 209 | 0,677 → 0,051 | 64,964 |
| Aqüeducte, RC3259023 P3 | 184 | 1,080 → 0,052 | 70,220 |

Se ajustan los planos, aleros y remates de estas cuatro cubiertas, sin añadir plantas, vanos ni acabado de fachada no documentado. Los tres primeros ajustan la relación altura de alero/cubierta manteniendo el trazado horizontal de las aperturas; sus proporciones siguen siendo interpretativas. Aqüeducte conserva la configuración de huecos y lamas. No se corrigen las calles, accesos, aperturas ni el terreno.

Pruebas CPU del paquete exacto: 692 centros, 3319 Street y 283 Fine, sólo los cuatro cuerpos afectados; 6301 Aerial, sólo cuatro. 1991 overview y 6106 Aerial Puerto intactos, también Diana, Na Marcena 13, Rams y sus atributos. Guardas independientes con mutaciones y fallo simultáneo de los cuatro IDs vuelven a geometría stock; 428 grupos y 12 planes de carga conservados. Se comprobaron 19.343 rayos de pared y 2.523 de remate en cada modo cercano, sin huecos. No se añade cobertura integral de calle.

## Resultado real de los visores
32 vistas cercanas correctas, dos poses por ubicación y versión en Atlas y Simulador; cuatro secuencias de alejamiento/retorno sobre todo el sector 6_-2. En cada retorno se observan las cuatro filas cercanas, y el modelo distante conserva las cuatro filas con sus cotas corregidas, con todas las cotas comprobadas contra las mallas CPU (tolerancia 2 cm de la geometría emitida, no exactitud física). Todas las pruebas sin errores; plano 2D idéntico por visor. [Comparativa](sector21-cuatro-cubiertas-visores.webp) · [Registro](sector21-cuatro-cubiertas-qa.json). Sin validación WebGPU o iPhone físico.

Esta revisión no modifica el módulo editorial Classic (city.js); las pruebas reales documentadas corresponden al motor territorial progresivo. La comprobación de la edición completa y dispositivos físicos sigue pendiente antes de publicar.
