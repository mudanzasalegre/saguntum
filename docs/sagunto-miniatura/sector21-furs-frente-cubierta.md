# Plaça dels Furs · frente y cubierta (RC3360804YJ3936A P2)

Base `3dd0b599e745b7a8d155c999212dcbc909f47a2f` de sagunto-miniatura-recopilacion. Se preserva todo el trabajo previo. El Site público no se publica desde esta revisión.

## Identificación y observación

[Vista a pie de calle de agosto de 2022](https://www.google.com/maps/@?api=1&map_action=pano&pano=ihrnEekMQTWAjolMBi6_Og&heading=195&pitch=7&fov=90), [vista alta del mismo punto](https://www.google.com/maps/@?api=1&map_action=pano&pano=ihrnEekMQTWAjolMBi6_Og&heading=195&pitch=38&fov=90). Se ve claramente una casa estrecha entre dos volúmenes de ladrillo, blanca, tres niveles, dos balcones de reja alineados a la izquierda, puerta de madera inferior y hueco con reja a la derecha, zócalo gris azulado. En el modelo original era una fachada alta genérica de una planta, con un portal industrial. La [ficha del PEPCHAS Tomo I p.76](https://aytosagunto.es/media/y1zhyqmy/04-95pl_tomoi_opt.pdf#page=76) documenta la misma parcela 4 de la manzana 33608 y una descripción concordante. La ficha histórica indica número 3 frente a la placa 2 de 2022: no se resuelve artificialmente esta discrepancia. Las dimensiones de carpintería y color son interpretativas, no encuesta de estado actual ni copia de imágenes.

## Ajuste de cubierta, frente y límites

[CNIG MDS](https://centrodedescargas.cnig.es/CentroDescargas/detalleArchivo?sec=13118296) / [MDT](https://centrodedescargas.cnig.es/CentroDescargas/detalleArchivo?sec=13151986) 0,5 m, hoja 0668-6-8 COB3, 2023, SCNE CC BY 4.0, coordenadas EPSG:25830 y cotas ortométricas. Dos planos ajustados a 26 y 41 muestras, cumbrera 59,78 m, alero delantero 57,99–58,01 m. 67 celdas limpias con RMS cercano 2,131→0,044 m; las 68 originales (una alta mixta en el lindero) se conservan en el análisis. Sin desplazar la planta ni el terreno: 230 referencias de suelo viario indican cota aproximada 48,8–49 m. Dos pisos altos sobre planta baja, balcones discretos, cierres opacos, sin crear accesos transitables. La geometría del fondo P1/P3 sigue pendiente: no se modifican por simple extrapolación. La denominación de uso catastral se mantiene.

CPU exacta: 3319 Street /139 Fine /6301 Aerial, cambia sólo P2. Vista general 1991 idéntica. Puerto 2732 Street /171 Fine /6106 Aerial /1991 overview y todas las siete referencias de Sagunto anteriores exactas. Geometría cercana y detallada 588 triángulos; vista lejana 122 conservando silueta y cubierta; 5978 rayos de fachada con cierre opaco y cero caras degeneradas. 19 guardas negativas superadas. Classic agrupado (16 cuerpos), −20/+580 triángulos sólo objetivo. No se declaran calles completas ni nuevas asociaciones panorámicas. 

## Resultado real de los visores
16 vistas cercanas correctas, cuatro poses por versión en Atlas y Simulador; cuatro secuencias de alejamiento/retorno sobre todo el sector 6_-2. En cada retorno se observan la fila cercana, y el modelo distante conserva la fila con su cota corregida, con todas las cotas comprobadas contra las mallas CPU (tolerancia 2 cm de la geometría emitida, no exactitud física). Todas las pruebas sin errores; plano 2D idéntico por visor. [Comparativa](sector21-furs-frente-cubierta-visores.webp) · [Registro](sector21-furs-frente-cubierta-qa.json). Sin validación WebGPU o iPhone físico.

El visor editorial completo tiene comprobaciones geométricas CPU, no validación visual real en esta ejecución: el contexto editorial de la nube se cerró tanto en la versión base como en la candidata durante la comprobación anterior del sector. Se conserva como requisito de publicación.
