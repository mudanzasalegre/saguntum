# Visita 31 · Arena junto a la zona de calistenia

La [vista aérea de apertura de Valenciaport](https://www.valenciaport.com/wp-content/uploads/Paseo-Pto-Sagunrto-3-300x169.jpg) muestra arena alrededor de los equipos de calistenia, frente al paseo y antes de la escollera. La [IMG4519 municipal](https://aytosagunto.es/media/vehh1cfl/img_4519-c.jpg) permite distinguir el mismo suelo entre el acceso de playa y las barras. No documenta el perfil de la escalinata principal ni certifica que un acceso esté abierto hoy.

Al cotejar las [ortofotos ICV 2024](https://terramapas.icv.gva.es/0202_2024CVAL0025?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetCapabilities) e [ICV 2025](https://terramapas.icv.gva.es/0202_2025PVAL0015?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetCapabilities) en el eje del paseo, el núcleo arenoso alrededor de los tres grupos de barras queda en s≈8…32, c≈−24…−14,5. Los tonos oscuros de los equipos y sus sombras no son bloques de la escollera. El área sirve para descartar rocas de la maqueta, no como deslinde ni replanteo de los equipos.

Se retiran sólo los 37 bloques procedurales cuyo centro caía en esa área, sin tocar terreno, cotas, pavimento, barandilla, carril ni recorridos. El modelo original devolvía 418 impactos de roca en 720 rayos sobre la arena; el candidato deja 18 impactos en márgenes y ninguno en el núcleo interior. No se recorta el dique ni se mueve una escalera; tampoco se inventan aparatos o itinerarios.

`COSTA_TEST_TERRAIN=1 node research/validate-costa-paseo-arena-calistenia.mjs <base-anterior>`: 2.960 triángulos menos, resto de mallas y plano invariantes, paridad nativo/worker. Con relieve distribuido sólo desaparecen los 166 segmentos de obstáculo de esos bloques sobre arena, al exterior del borde del paseo; los 363 controles de paso virtual por el firme y su borde coinciden. No es una comprobación de accesibilidad física ni de fluidez.

## Comprobación en pantalla

Cuatro sesiones WebKit 3D A/B de Atlas progresivo y Simulador, con dos cámaras iguales por pareja (aérea y rasante) y dos sesiones en plano desde «Subir desde la ciudad». Sin errores JavaScript ni recursos ausentes. En la vista aérea de cada visor, los controles de la roca vecina y el firme conservan todos los píxeles dentro de 8 niveles por canal; en el núcleo de arena cambia un 71–72 %. En rasante se ve el claro entre las piedras que quedan. El modelo conserva las marcas oscuras que ya se veían en la superficie anterior: aquí no se atribuyen a mobiliario ni se borran del terreno. La comparación no verifica un dispositivo físico ni condiciones de acceso.

[Comparativa Atlas y Simulador](visita31-arena-calistenia-visores.webp) · [Registro WebKit emulado](../../research/mobile-atlas/costa-arena-calistenia-webkit.json).

## Las trazas oscuras no son marcas cartografiadas

Parte del punteado era visible antes de retirar las piedras. No aparece en las dos texturas de terreno contrastadas (ICV y PNOA), ni coincide con la pasarela cartografiada, que queda más lejos. En una segunda prueba con los dos visores y la misma cámara aérea, **los 526 píxeles negros de referencia** del núcleo permanecen en su sitio al ocultar el grupo de mar registrado, al ocultar las calles y al desactivar la recepción de sombra en las teselas cargadas del terreno. Cada intervención se hizo por separado y se restauró antes de pasar a la siguiente. La prueba de sombras no cubre toda capa posterior ni teselas aún en carga: no identifica la causa ni descarta el material o una discontinuidad de render. No se retoca la arena para ocultar el síntoma.

[Controles por visor y capa](../../research/mobile-atlas/costa-arena-marcas-diagnostico.json). Instrumentación temporal sobre el corte `03d3b2b`, no cambios en el código distribuido.

## La interpolación está mezclando clases de suelo

Alrededor de las trazas, la máscara fotográfica `18_3-land.webp` contiene sólo los códigos 176 (arena) y 255 (sin clase) en el recorte de 672 texeles. Interpolar esos códigos antes de interpretarlos genera valores que el material lee como tierra. La retroproyección aproximada a tres alturas sitúa un 95,6–96,0 % de los 526 píxeles negros en esa transición, frente al 33,4–37,7 % del resto del recorte. No es un levantamiento de la playa.

Separar las respuestas de las clases y después interpolar sus pesos quita las dos trazas de los píxeles originales, pero deja un nuevo diente de sierra con la normal original. En la máscara amplia (61.210 píxeles, fija en los ensayos), el contraste mayor de 30 niveles respecto de la mediana local baja de 2.795 a 2.182 en Atlas y de 2.810 a 2.209 en Simulador: no queda resuelto. Desactivar la perturbación de la normal sin más tampoco lo deja limpio. Una prueba de aislamiento con pesos categóricos, muestreo independiente del umbral de confianza y la normal sin perturbar deja el recorte limpio en Atlas; todavía no valida conservar el grano y el microrrelieve en transiciones reales de otros terrenos.

[Comparativa de diagnóstico](costa-arena-categorias-diagnostico.webp) · [Mediciones WebKit emulado](../../research/mobile-atlas/costa-arena-clases-webkit.json). Misma cámara, luz y malla local en los ensayos; la carga de sectores puede cambiar el total visible de triángulos. No se modificó el render distribuido. Falta validar juntas la continuidad cromática y la normal, el coste en móvil y la paridad con WebGPU.

## Ensayo que conserva el microrrelieve

Otro ensayo separa las clases y desacopla la consulta de grano de la condición de confianza por fragmento. Conserva la normal original del material y limita la consulta a una huella menor de 0,19 m/píxel, después del margen de fundido de 0,17 m/píxel. En la misma cámara WebKit/WebGL2, el contraste local alto en la zona cae de **2.795 a 0 píxeles** en el Atlas aéreo, de **2.810 a 0** en el Simulador aéreo y de **3.375 a 25** en el Atlas rasante. Ninguno de los 818 píxeles negros de referencia de la vista rasante conserva el contraste alto. La comparación de escritorio también pierde las trazas en el recorte; los dos planos siguen navegables. No se usaron cambios de malla ni imágenes de relleno.

[Antes y después: tres vistas](costa-arena-ensayo-rasante.webp) · [Mediciones y límites](../../research/mobile-atlas/costa-arena-muestreo-fases-webkit.json).

El [censo reproducible de materiales](../../research/audit-surface-class-mixing.py) encuentra 296 vecindades con dos clases entre 7.419.340, todas de tierra y grava y ninguna de tres clases. Es una cuenta de la textura, no de píxeles de pantalla ni un dato de rendimiento. La mezcla de esos casos necesita conservar el periodo de cada grano por separado. Se generó el shader de WebGPU sin abrir un dispositivo, lo que comprueba el ensamblaje del material, no su compilación en un controlador ni sus fotogramas. No se ha medido el coste en un móvil físico. **El ensayo no se incorporó al render.**

Para repetir sólo el inventario de las cartas sin pedir ortofotos ni regenerar imágenes: `python research/terrain-visual.py --grain-budget print > /tmp/indice-superficie.json`. La opción `--grain-budget check --index /tmp/indice-superficie.json` coteja el índice con los 115 WebP de este corte. El índice distribuido todavía no lleva el campo experimental.

## Corrección incorporada en WebGL2

El Atlas progresivo y el Simulador en WebGL2 ya interpretan las clases antes de interpolar sus pesos y mantienen el periodo propio de cada grano. La arena y el terreno dejan de generar las trazas negras de estas comprobaciones sin quitar el microrrelieve ni cambiar colisiones, mapas, mallas o rutas. **El material de WebGPU no cambia**: se mantuvo fuera de este ajuste porque no se probó en un dispositivo nativo.

El visor empieza calculando hasta tres fases. Sólo baja el límite cuando se verifican los bytes de las cartas que están dibujadas, no cuando llega una petición nueva para otra celda. Dos imágenes del Pantalán con una y tres fases coincidieron exactamente; dos encuadres de una transición real de tierra y grava coincidieron con dos y tres. El límite al alejarse no cambió los fotogramas de prueba en ninguno de los dos visores. El índice trae datos adicionales, pero no se pide otro archivo para comprobarlos. No se ha medido una mejora de velocidad en un móvil físico.

[Regresiones WebKit emulado y CPU](../../research/mobile-atlas/costa-arena-webgl2-regresion.json). Reproducir el orden de carga y el fallback con `node research/check-surface-grain-loader.mjs`.

La prueba del arranque en frío de la vista general se agotó antes del primer fotograma incluso con la versión de referencia. Los resultados validados aquí son de los recorridos y encuadres de prueba, no una certificación de la carga inicial.
