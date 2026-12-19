# Fortín del Grau Vell · silueta desde el territorio

Prueba aislada sobre `b5e97c221dcab4c9c2b9564b294fc3c54b2b4cd7`. Se lee el **fortín actual** antes de seleccionar la visita 33: torre con terraza y garitón noroeste, batería baja y abierta, almacén norte, ala y recepción con cubiertas separadas. No se recompone el poblado, el antiguo puerto ni el paisaje de la marjal.

La planta, el eje métrico y las alturas del modelo vienen de `coast-grau.json` y del constructor `coast-grau.js`, que ya interpreta las fotos de la restauración y el [estudio de la torre de 2015](https://doi.org/10.4995/FORTMED2015.2015.1736). El pretil no se convierte en almenas ni se cierra con un tejado; el garitón conserva su propia cubierta. La batería conserva el perfil inclinado, no corta el terreno. Los indicios oscuros de puertas y huecos no afectan al paso. El foso, los dos patios, el pozo, los apoyos de escalera y la visita detallada no se modifican. Las alturas indicadas abajo son las de la maqueta, no un levantamiento nuevo.

Se reclaman sólo las huellas visuales verificadas de torre `6910216…part5`, almacén `…part2`, ala `…part1` y recepción `6910203…part1` del sector `13_8`. No se reclama la parcela entera. El contraste GDAL de esas cuatro formas está en el [inventario R1101](siluetas-cobertura-r1101.md).

## Controles de CPU

- **245 triángulos**, una malla y un draw, sin texturas, sombras nuevas ni solicitudes de red después del catálogo base. Incremento en el único módulo de **5.757 B** (**2.180 B** gzip). Ninguna importación del constructor detallado desde esta forma.
- **5.000 muestras de `safeToWalk` iguales** al control en los cuatro cuerpos y cuatro vecinos; sólo cuatro máscaras visuales cambian. Sin nuevos perfiles de terreno, capas históricas ni pasos. Alto Horno, Castillo, Pantalán, Begoña y Museo Industrial mantienen sus huellas y mallas verificadas.
- La terraza queda a +9,25 m y la cumbrera del garitón a +11,74 m sobre el datum del modelo; el pretil tiene banda inferior, dos lados y hueco central de 0,75 m. Foso, patio y patio norte: **649 puntos interiores** comprobados sin cubierta (155, 265 y 229). Muestreo de cobertura: 2.200/2.201, 1.607/1.609, 1.202/1.210 y 2.328/2.348, respectivamente, con el nivel de calle intacto.

```sh
node research/mobile-atlas/territorial-silhouette-grau.mjs /tmp/atlas-base/dist --before > /tmp/atlas-grau-base.json
node research/mobile-atlas/territorial-silhouette-grau.mjs /tmp/atlas-base/dist --compare /tmp/atlas-grau-base.json
```

## Validación de Atlas progresivo y Simulador

[Comparativa desde el mar, tejados y frente](silueta-grau-vell-comparativa.webp) · [Resultados, cámaras, trazas y huellas](silueta-grau-vell-qa.json).

**16/16** pruebas A/B en WebKit WebGL2 móvil 375 × 664, DPR 3: frente marino a 385 m, vista de las cubiertas a 402 m y enfoque a 67 m con el puerto antiguo seleccionado. La muesca superior no se tapa, y la plataforma de la batería no crea un paso nuevo ni recorta el terreno. **37 muestras** al cambiar a `grau-vell/grau-torre` y volver al puerto antiguo verifican que el fortín no desaparece ni aparece duplicado, y que sigue habiendo un único modelo detallado residente como máximo.

**2/2** enlaces en plano conservan la parada (sin abrir WebGL). **2/2** comprobaciones adicionales de Simulador: `marjal-moros/panoramica` y `pantalan-paseo/pantalan-paseo-conjunto`. El árbol de `dist` del corte, **2.770 archivos** cotejados con Git, conserva idénticos los módulos específicos del Marjal, Pantalán, puerto antiguo y detalle del Grau. Sólo cambia el módulo común de siluetas. En el arranque normal A/B no se solicitan constructores ni contexto del Grau, ni los tres documentos pesados de Castillo/Teatro, antes del primer fotograma. La precarga preexistente en una cámara dirigida se conserva. Cero errores de script/404 en esta matriz. No mide Safari físico ni cambios de velocidad real.
