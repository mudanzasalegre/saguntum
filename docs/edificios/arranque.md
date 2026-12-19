# Apertura del Atlas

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
