# Apertura del Atlas

## Visitas en pantallas de alta densidad · versión 84

### Capturas del Atlas publicado

Las imágenes proceden de [la versión pública de Sites](https://saguntum-atlas-3d.monmode.chatgpt.site/#atlas) en WebKit con perfiles táctiles. Pulsa una imagen para verla a tamaño completo.

| Portada en móvil | Santa María | Teatro Romano |
| --- | --- | --- |
| [![La etiqueta 16 termina en el recinto amurallado](movil/atlas-84.jpg)](movil/atlas-84.jpg) | [![Vista de la iglesia con el campanario y las portadas](movil/santa-maria-84.jpg)](movil/santa-maria-84.jpg) | [![Vista de las gradas del Teatro Romano](movil/teatro-84.jpg)](movil/teatro-84.jpg) |

| Castillo en tableta | Santa María en tableta |
| --- | --- |
| [![El Castillo, el Teatro y el casco antiguo de Sagunto](movil/castillo-tableta-84.jpg)](movil/castillo-tableta-84.jpg) | [![La iglesia y las calles de su entorno](movil/santa-maria-tableta-84.jpg)](movil/santa-maria-tableta-84.jpg) |

### Resolución y memoria

El informe que motivó esta revisión describía una ventana de 375 × 664, densidad 3 y cuatro hilos. La señal de «arranque interrumpido» se registra cuando el navegador vuelve a abrir el documento con una marca reciente de inicio de WebGL. Por sí sola no indica la causa. El número 59 procedía de una constante obsoleta. El diagnóstico lee ahora la versión de la página e incluye la visita y las dimensiones del primer fotograma si llegaron a registrarse.

El cambio de visita libera los objetos de la escena anterior. Antes, una función que limitaba el alumbrado al contorno de Sagunto retenía también los grupos, la cartografía y las texturas de la construcción anterior. En una comparación local de portada a Santa María, el montón de JavaScript tras solicitar la recolección de basura en Chromium pasó de 704 a 451 MB al aislar el contorno. Con los atributos compactados se midieron 381 MB en la misma secuencia. Estas cifras excluyen la memoria del navegador y de la GPU.

Los teléfonos y las tabletas táctiles con memoria limitada o desconocida cargan los exteriores del ámbito y el modelo completo de la visita activa. El Teatro ya está preparado al abrir Sagunto. Volver a la vista general, cambiar de parada o alternar Santa María y la Plaça Major conserva la escena. La entrada a otro conjunto puede tardar varios segundos. Se mantiene la última imagen durante la preparación del nuevo modelo.

La resolución automática prioriza el movimiento durante el giro y sube al detener la cámara. Puede adaptarse si el dispositivo tarda mucho en dibujar. El modo de ahorro sigue disponible en Capas. En caso de interrupción, el Atlas intenta el perfil seguro y conserva la dirección de la parada. Hay una segunda alternativa 3D progresiva. Si no se puede iniciar el contexto en el teléfono, el plano conserva los contenidos.

| Prueba local en Windows | Búfer observado en reposo |
| --- | --- |
| 375 × 664, densidad 3, versión anterior con cuatro hilos en Chromium | 543 × 962 |
| WebKit, 375 × 664, densidad 3 | 1125 × 1992 |
| WebKit, 375 × 664, tras simular una interrupción | 750 × 1328 |
| WebKit, 820 × 1110, densidad 2 y cuatro hilos | 1537 × 2081 |
| La misma tableta en horizontal | 2081 × 1537 |

Para repetir la prueba con un servidor local en el puerto 8249 se utiliza [retina-visits.py](../../research/mobile-atlas/retina-visits.py). Comprueba el anclaje del Castillo, la continuidad del documento y del contexto, las zonas táctiles, la cobertura de 21 lugares en Sagunto y el uso de los modelos completos al entrar en una visita.

```sh
python research/mobile-atlas/retina-visits.py "http://127.0.0.1:8249/?modules=packed" resultados webkit
node research/mobile-atlas/validate-session.mjs
node research/mobile-atlas/validate-buffers.mjs
```

Los perfiles reproducen las dimensiones y la entrada táctil. Los límites de memoria del proceso de Safari y la temperatura de un iPhone o iPad físico pueden ser diferentes.

## Primer corte del 19 de diciembre de 2026

El tiempo empieza al navegar a [la portada pública](https://saguntum-atlas-3d.monmode.chatgpt.site/#atlas) en Chromium nuevo y termina cuando el Atlas declara la escena 3D lista, el contador de triángulos es positivo y el indicador de carga lleva la clase `loaded`. Se utiliza el mismo criterio en las dos versiones. No incluye abrir otra parada ni agotar las tareas diferidas. Las pruebas se hicieron en Windows con aceleración de una RTX 3090, sin limitar la red ni la CPU, y con un proceso nuevo por intento. La red, la caché del servidor y otras tareas del equipo pueden variar.

| Versión de Sites | Perfil a escala 1 | Cinco aperturas, en segundos | Mediana | Triángulos al abrir |
| --- | --- | --- | ---: | ---: |
| 80 | 1440 × 900 | 29,914 · 28,571 · 26,404 · 28,269 · 28,689 | 28,571 | 5.658.293 |
| 81 | 1440 × 900 | 18,407 · 18,157 · 22,392 · 27,379 · 24,597 | 22,392 | 5.663.325 |
| 80 | 390 × 844 táctil | 10,126 · 11,052 · 12,851 · 12,487 · 10,955 | 11,052 | 1.662.783 |
| 81 | 390 × 844 táctil | 12,234 · 12,320 · 11,192 · 10,642 · 11,035 | 11,192 | 1.657.756 |

En escritorio la mediana baja 6,179 s, un 21,6 %. El perfil móvil emulado queda prácticamente igual. El hardware de una tableta o teléfono real puede dar otros tiempos. Las veinte aperturas completaron sin errores de red, consola o página. Sagunto mantiene los 21 monumentos completos en escritorio y los cuatro modelos completos más 17 exteriores de calle en el encuadre móvil. En móvil se monta el modelo completo al entrar en la visita.

### Qué cambió

La preparación de los acabados del Castillo se solapa con el resto de la escena en un trabajador, con una vía local de respaldo. Se reutilizan cálculos de terreno, texturas, índices espaciales y ruido del Teatro. Las correcciones del relieve occidental se acotan al terreno que modifican. Se adelantan descargas del ámbito elegido y se evita preparar dos veces los suelos provisionales que se sustituyen antes del primer encuadre.

Para separar las optimizaciones de los cambios en el dibujo de las ermitas, la Alquería y las calles, se compararon `691d514a` y `e021fe0b` con [geometry-snapshot.mjs](../../research/mobile-atlas/geometry-snapshot.mjs). Coincidieron todos los registros de los seis pares, incluso los objetos fuera de cámara, sus matrices, colores, atributos y los mapas legibles del Castillo y del Teatro. La versión publicada incorpora además las mejoras visuales y, por ello, el número de triángulos cambia.

| Región | Mallas de escritorio | Búferes de escritorio | Mallas táctiles | Búferes táctiles |
| --- | ---: | ---: | ---: | ---: |
| Sagunto | 3.466 | 13.672 | 546 | 1.960 |
| Puerto | 1.474 | 6.274 | 95 | 553 |
| Costa | 355 | 1.687 | 171 | 773 |

### Cómo repetir las pruebas

Con Node y el Chromium de Playwright disponibles, ejecutar desde la raíz. El prefijo de salida puede apuntar a cualquier carpeta de pruebas fuera de `dist`. El modo `profile` guarda además el perfil de CPU. Conviene medir por separado y sin capturas simultáneas. Para comparar la geometría, servir en local las carpetas `dist` de los dos cortes en puertos distintos y usar el mismo navegador.

```sh
node research/mobile-atlas/atlas-open.cjs 'https://saguntum-atlas-3d.monmode.chatgpt.site/#atlas' ../medidas/pc cold desktop 5
node research/mobile-atlas/atlas-open.cjs 'https://saguntum-atlas-3d.monmode.chatgpt.site/#atlas' ../medidas/tactil cold mobile 5
node research/mobile-atlas/geometry-snapshot.mjs http://127.0.0.1:8250/ ../medidas/control.json atlas desktop
node research/mobile-atlas/geometry-snapshot.mjs http://127.0.0.1:8249/ ../medidas/candidato.json atlas desktop ../medidas/control.json
```

## Desplazamientos entre visitas del 20 de diciembre

Estos tiempos proceden del servidor local en el mismo PC. Cada fila es un recorrido completo con capturas, perfil de CPU y pausas de comprobación. La medición de la portada pública de arriba es independiente. Las dos parejas de cortes aíslan cambios distintos.

| Recorrido | Antes | Después |
| --- | ---: | ---: |
| Atlas desde el Museo, seis cambios de lugar | 33,742 s | 8,950 s |
| Simulador desde cero, once lugares con su primera parada | 75,878 s | 50,510 s |
| Primera visita a Santa María en ese recorrido del Simulador | 21,784 s | 11,288 s |

En el Atlas, al cambiar de interior el navegador volvía a compilar materiales de toda la ciudad. Las luces propias del edificio ahora se calculan sobre sus materiales y las de cada sala siguen al modelo. Al volar hacia la Domus o la Vía del Pòrtic se anticipan los programas que usarán esas visitas. Las seis capturas salieron en 33,742 s en `983fbd98` y 8,950 s en `cca53105`. Hubo una segunda medición posterior de 9,077 s con los módulos agrupados en `70a1608b`. Cada captura incluye tres fotogramas y una pausa fija de 760 ms. Se separa la señal de selección de la toma de imagen porque la ciudad aún puede estar preparándose.

En el Simulador se comprobó que la esfera que envuelve el mar entraba en la cámara incluso mirando desde Santa María. Se calculaba un segundo dibujo de la ciudad para un reflejo invisible. Ahora se comprueban las superficies reales contra los seis planos de la cámara. [Las pruebas](../../research/test-coast-reflection.mjs) cubren vistas oblicuas y a ras del agua. También se preparan en paralelo acabados del castillo y se reutilizan consultas de altura durante su construcción. El recorrido compara `cca53105` con `b3d07d38`. Incluye los 580 ms de espera y el JPEG de cada visita. Algunas paradas individuales tardaron más en la segunda ejecución.

La comprobación de geometría en los tres ámbitos urbanos y en los perfiles de PC y teléfono conservó los datos de las mallas y sus posiciones al cambiar la carga. Por separado se compararon las 37 visitas con la generación directa, incluidas las 31 que se pueden preparar en un trabajador. Los cambios de modelo posteriores, por ejemplo el Trinquet, se validan con sus propias pruebas.

Para repetir los recorridos, servir `dist` en la URL de prueba y ejecutar desde la raíz con Playwright. En Windows, definir `SAGUNTUM_HARDWARE=1` para usar la GPU en la segunda prueba. El muestreo de CPU adicional del Simulador se usó durante el diagnóstico.

```sh
node research/mobile-atlas/atlas-open.cjs 'http://127.0.0.1:8249/#museo' ../medidas/recorrido profile desktop 1 portic,domus,santa-maria,domus,portic,santa-maria
node research/mobile-atlas/simulator-fidelity.mjs 'http://127.0.0.1:8249/' ../medidas/simulador desktop santa-maria,plaza-mayor,juderia,salvador,portic,diana,necropolis,theatre,castle,glorieta,ayuntamiento
```

## WebGPU y cambio de hora del 20 de diciembre

El Simulador permite elegir WebGPU de forma explícita en un equipo compatible. Las pruebas siguientes usan esa opción en Chromium sobre Windows. El perfil automático sigue usando WebGL 2. Son mediciones locales, independientes de la descarga de la portada.

En la primera revisión de WebGPU, una secuencia de Glorieta, Santa María, Teatro y Horno preparó 527 programas de fragmento para la noche. Tras reutilizar los datos de recorte de cada sala y los atributos de las matrices de instancia, preparó 166. [La prueba de lectura de píxeles](../../research/test-native-instance-render-v4.py) compara los mismos fotogramas antes y después del cambio de representación, también con un corte abierto. En esta escena los programas de vértice bajaron de diez a uno.

En otra prueba de la Glorieta se pasó de noche a día, de nuevo a noche, al mediodía de invierno y a las 18:45 después de la lluvia. El encendido de cuatro luces cambiaba la estructura de iluminación que esperaba todo el motor. Se conserva ahora una capacidad inicial de cuatro u ocho luces según el perfil, con intensidad cero en las luces sin uso. En esta secuencia, antes de recargar, el número de módulos de fragmento con iluminación nocturna que el dispositivo tuvo que crear bajó de 256 a 53. En dos ejecuciones individuales, tras recargar con lluvia, la primera pulsación para salir de Noche pasó de 21,65 a 2,78 s. El tiempo incluye la espera de Playwright hasta poder pulsar mientras aún se cargaban edificios.

Para verificar la equivalencia del dibujo y repetir las acciones desde la interfaz, se puede servir `dist` en la dirección local indicada. Hace falta Playwright para Python, Pillow y un adaptador WebGPU. [La guía de noche](noche/README.md) incluye las pruebas de WebGL y WebKit.

```sh
python research/test-native-instance-render-v4.py http://127.0.0.1:8249/
python research/mobile-atlas/night-lighting.py 'http://127.0.0.1:8249/?modules=packed' ../pruebas/gpu chromium 1440x900 webgpu
```

## Portada pública con la versión nocturna del 20 de diciembre

Aperturas de [`#atlas`](https://saguntum-atlas-3d.monmode.chatgpt.site/#atlas) con la luz inicial, un navegador Chromium nuevo para cada intento y el mismo criterio de primera escena 3D del primer corte. Los tres perfiles se ejecutaron en el mismo PC. El teléfono y la tableta emulan tamaño, pantalla táctil y navegador móvil a escala 1. No miden la velocidad del procesador o de la gráfica de un móvil físico.

| Sites | Perfil | Cinco aperturas, en segundos | Mediana | Solicitudes¹ | Triángulos |
| --- | --- | --- | ---: | ---: | ---: |
| 82 | 390 × 844 | 7,931 · 7,768 · 8,127 · 8,556 · 7,868 | 7,931 s | 182 | 1.878.447 |
| 82 | 1024 × 768 | 21,029 · 21,426 · 21,285 · 20,185 · 19,443 | 21,029 s | 283 | 5.654.900 |
| 82 | 1440 × 900 | 30,728 · 28,019 · 30,166 · 21,900 · 20,146 | 28,019 s | 284 | 5.703.186 |

¹ Mediana de las entradas de recursos que registró el navegador. En la versión 81 se contaron 594 en móvil y 678 en escritorio. Los módulos agrupados reducen los viajes al servidor. En las quince aperturas de la versión 82 no se descargó `night.bin` ni se registraron errores de red, página o consola. [La guía de noche](noche/README.md) explica cuándo se carga el alumbrado.

En el perfil móvil, la mediana de la versión 82 bajó un 29 % frente a la 81. En escritorio subió 5,627 s frente a la 81 y varió más de diez segundos entre intentos. Las cifras de Sites incluyen tanto la red como la carga del equipo. Las pruebas alternadas en local sirven para distinguir el trabajo del navegador de la descarga.

### Preparación del terreno y los edificios

En Sagunto se reutilizan las muestras originales de las esquinas de la cuadrícula, antes de aplicar las cotas de los cimientos. Los recortes y las subdivisiones conservan su propio cálculo. Los entornos de la Casa dels Berenguer, el Museo, la Vía del Pòrtic, la Domus, el Circo y el Foro esperan al relieve definitivo para montar el suelo y el caserío.

El [montaje de la geometría](../../dist/js/heritage-batch.js) de la Plaça Major, la Judería, el Calvario, el Museo, la Vía del Pòrtic y el Salvador lee los índices de cada pieza en el orden de los triángulos. Escribe directamente en las listas de vértices, normales, coordenadas de textura y colores que usará la tarjeta gráfica. La Sang mantiene su preparación propia porque vuelve a ajustar los escalones y las piezas de la cúpula antes de redondear las coordenadas.

La [prueba del terreno](../../research/test-terrain-query.mjs) compara 97.244 consultas de altura y contrasta las mallas con y sin una segunda corrección local. La [prueba de las piezas](../../research/test-heritage-batch.mjs) compara la proyección anterior con la nueva tras varias ampliaciones de memoria, con caras planas y curvas. Se comparó también la escena de apertura completa con el [inventario de geometría](../../research/mobile-atlas/geometry-snapshot.mjs), incluidos elementos invisibles e interiores.

| Vista inicial | Perfil | Mallas | Búferes | Diferencias frente a Sites 82 |
| --- | --- | ---: | ---: | ---: |
| Sagunto | 390 × 844 | 447 | 1.613 | 0 |
| Sagunto | 1024 × 768 y 1440 × 900, cada uno | 3.408 | 13.516 | 0 |
| Puerto | 390 × 844 | 238 | 1.275 | 0 |
| Puerto | 1024 × 768 y 1440 × 900, cada uno | 1.628 | 7.090 | 0 |
| Costa | 390 × 844 | 176 | 800 | 0 |
| Costa | 1024 × 768 y 1440 × 900, cada uno | 361 | 1.718 | 0 |

Para aislar el tiempo de cálculo se alternaron diez aperturas en dos servidores locales con `?modules=packed#atlas` a 1440 × 900. Se invirtió el orden de cada pareja y se usó un proceso nuevo en cada intento. Ambas versiones dibujaron 5.703.186 triángulos. Las cinco parejas de capturas de la portada difieren en 11 o 12 píxeles de 1.296.000, con un salto máximo de una unidad por canal de color sobre 255.

| Servidor local | Cinco aperturas, en segundos | Mediana | Memoria JS al terminar¹ |
| --- | --- | ---: | ---: |
| Referencia de Sites 82 | 15,662 · 17,776 · 16,526 · 17,319 · 16,950 | 16,950 s | 2.149 MB |
| Relieve y montaje optimizados | 14,948 · 15,859 · 15,828 · 15,650 · 15,955 | 15,828 s | 2.073 MB |

¹ Mediana redondeada al MB, según `performance.memory.usedJSHeapSize` en la prueba de Chromium. Excluye la memoria propia de la GPU. El ahorro local de 1,122 s (6,6 %) corresponde a esta comparación controlada.

### Versión 83 publicada en Sites

Se volvieron a ejecutar las quince aperturas desde el dominio público una vez terminadas las pruebas de navegación. El criterio de escena lista y el equipo son los mismos. El móvil y la tableta son perfiles táctiles de navegador.

| Perfil | Cinco aperturas, en segundos | Mediana | Solicitudes | Triángulos |
| --- | --- | ---: | ---: | ---: |
| 390 × 844 | 8,418 · 8,853 · 8,876 · 8,653 · 8,783 | 8,783 s | 183 | 1.878.447 |
| 1024 × 768 | 17,515 · 16,673 · 16,808 · 16,956 · 16,526 | 16,808 s | 284 | 5.654.900 |
| 1440 × 900 | 18,015 · 18,752 · 17,964 · 17,318 · 16,545 | 17,964 s | 284 | 5.703.186 |

Se conservó el número de triángulos de la versión 82 en los tres tamaños. En las quince cargas se abrió la escena 3D sin errores ni solicitudes del fichero de alumbrado. El móvil tardó 0,852 s más que en la versión 82 y 2,409 s menos que en la 81. En escritorio se midieron 10,055 s menos que en la versión 82. Solo la prueba local con versiones alternas permite estimar por separado el ahorro de cálculo.
