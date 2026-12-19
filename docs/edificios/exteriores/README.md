# Exteriores entre dos visitas

Desde [la entrada de la Gerencia en el Simulador](https://saguntum-atlas-3d.monmode.chatgpt.site/#simulador/gerencia/gerencia-acceso) se ve a la izquierda el Casino. El modelo interactivo del Casino tenía las ventanas bien. En la versión que ocupa su parcela mientras se prepara la visita, la simplificación había unido lados de huecos diferentes. El filtro de opacidad retiraba además el vidrio exterior.

| Durante la aproximación anterior | Misma parada tras corregir la versión ligera |
| --- | --- |
| ![Fachada del Casino con triángulos a la izquierda de la verja](puerta-antes.png) | ![Fachada del Casino con arcos, ventanas y cristales](puerta-ahora.png) |

La cámara de la parada también se corrigió para mirar al acceso en el encuentro entre la verja y el sendero. En estas dos capturas de prueba ya está centrada en él. La segunda incluye el acabado de la acera y los dos pares de maceteros.

## Comprobación geométrica

Se comparan dos geometrías en cada imagen. La izquierda es el exterior extraído del modelo interactivo y la derecha la versión compacta. Los colores son planos para hacer visibles los defectos. Se omiten el terreno, los interiores y los elementos del entorno que se generan aparte. Los cristales se conservan como paneles oscuros opacos mientras se prepara el edificio interactivo.

| Modelo | Referencia y versión compacta |
| --- | --- |
| Casino anterior | ![Comparación con la antigua simplificación](casino-antes.png) |
| Casino corregido | ![Comparación con la nueva simplificación](casino-ahora.png) |
| Santa María | ![Comparación de la iglesia](santa-maria.png) |
| Calvario | ![Comparación de la subida y la ermita](calvario.png) |
| Teatro | ![Comparación de la escena y la cávea](teatro.png) |

El [registro por lugar](control.csv) contiene los resultados de 26 exteriores. Se compararon ocho direcciones por modelo a 420 × 328 píxeles con dos inclinaciones. Cada edificio pesa lo mismo en las medias. Se empleó la misma referencia para ambos grupos. La versión anterior procede de V81.

| Medida | V81 | Revisión |
| --- | ---: | ---: |
| Intersección del contorno sobre la unión | 97,28 % | 99,84 % |
| Píxeles compartidos cuya primera superficie difiere más de 18 cm en profundidad | 24,71 % | 1,49 % |
| Píxeles compartidos con diferencia de color acumulada superior a 81 en RGB de 8 bits | 11,15 % | 1,65 % |
| Triángulos de los 26 archivos sumados | 253.107 | 775.102 |

Estas medidas indican la fidelidad al modelo del atlas. No miden la distancia a la construcción real. Ninguna dirección individual baja del 98 % de coincidencia de contorno. Cada archivo se comprueba por separado para impedir que una media alta oculte una fachada deteriorada. Las variantes son las de la vista regional móvil y las transiciones del Simulador. La visita completa conserva su constructor y sus paradas.

Se ha sustituido el umbral relativo de simplificación por límites métricos según el tipo de elemento y se han bloqueado los vidrios, las aperturas arqueológicas y sus fondos. Los 26 archivos comprimidos suman 5.609.150 bytes. La lectura convierte las normales planas en tres enteros de un byte, sin alterar los vértices ni sus colores. WebGPU alinea los canales cuando es necesario. El mapa de relieve del castillo mantiene su formato y su geometría propios.

## Reproducción

Sirve `dist` en la dirección local indicada y utiliza Playwright y meshoptimizer 0.25.0. El primer comando crea las referencias de análisis y los archivos candidatos fuera de la aplicación. La prueba compara las referencias con las versiones incluidas en `dist`. Al omitir `--out` en la generación se escriben también el índice de parcelas y los recortes arqueológicos.

```sh
node research/regional-buildings/bake-town.mjs http://127.0.0.1:8000/ --out=../comprobacion-exteriores --inspect
node research/regional-buildings/check-overviews.mjs ../comprobacion-exteriores dist/assets/territory/atlas-relief --check
node research/test-town-overviews.mjs
node research/test-territory-town-overviews.mjs
node research/test-phone-excavations.mjs
```
