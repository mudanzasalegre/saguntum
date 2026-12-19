# Sagunto norte · Trinquet y torre de l’Aigua Fresca

Candidato verificado sobre `e00b7223e9deb3a1f858f456ec4a49568a696634`. Añade al registro compartido una forma distante por la **nave de pilota** y otra por la **torre fortificada**. No cambia el Atlas clásico, los modelos de las visitas ni su navegación. Ambos elementos conservan su propio Catastro u OSM y coinciden en planta con el recorte territorial, sin reclamar nada de alrededor.

- **Trinquet, sector `6_-3`.** Sólo se sustituye visualmente `cat-3565901YJ3936N_part3-0`. Los paños a dos aguas y la franja alta, reconocibles en la [evidencia del sector 15](sector15-trinquet.md), coinciden con la geometría ya usada en `sagunto-north-visits.js` (alero local de la maqueta 59,00 m, cumbrera 61,90 m, franja interpretada de 1,90 m). Los huecos se sugieren con color basado en la ficha, no se abren accesos ni se interpreta un interior. Se conservan las otras dos partes del Catastro, el pabellón, la Plaça Arse y la piscina. La [ortofoto ICV](https://datos.gob.es/es/catalogo/a10002983-ortofoto-de-2025-de-la-provincia-de-valencia-en-rgbi-y-de-15-cm-de-resolucion) no mide esas alturas.
- **Aigua Fresca, sector `8_-4`.** La torre propia es `osm-733424509`, registrada con el contorno de `alqueria-aigua-fresca-catalog.json`. Grado de conservación representado por la terraza plana y los remates discontinuos que ya usa el modelo; se comprueba que las interrupciones del pretil son geométricas. No se generaliza el almenado ni se interpreta como ejecutado lo propuesto en el [plan municipal](https://www.sagunto.es/media/dbhfzjgf/resolucion_n_10215_de_10112025_2258025x_tramite_de_consultas_-_segra_1076863.pdf#page=93). Sin máscara ni volumen de sustitución para la masía-posada orientativa, el aljibe, la muralla o todo el recinto. No es la Alqueria dels Frares / CEACV de la Marjal.

## CPU, sin visor

- **182 + 221 = 403 triángulos**, dos mallas sin texturas, dos draw calls, sin sombras adicionales. Incremento de **4.301 B** en el único módulo (**1.200 B** al comprimirlo con gzip). Cero solicitudes adicionales al construir la silueta tras el inventario base.
- **2.500 comprobaciones de `safeToWalk` idénticas**, entre los dos cuerpos y las dos partes vecinas del recinto deportivo. Sólo dos máscaras visuales cambian. Las reservas verificadas del Grau Vell, Sant Cristòfol, Pantalán, Castillo y Alto Horno no presentan diferencia de malla ni máscara.
- Cobertura comprobada a rayos: **1.805/1.805** puntos en la nave y **2.269/2.269** en la torre. La cota máxima de pretil es 56,42 m frente a los 55,44 m de la terraza del modelo. Los rayos prueban el pretil bajo, la interrupción real por encima y un tramo macizo. La posición prevista de la masía continúa sin cubierta nueva.

```sh
node research/mobile-atlas/territorial-silhouettes-norte.mjs /tmp/atlas-base/dist --before > /tmp/atlas-norte-base.json
node research/mobile-atlas/territorial-silhouettes-norte.mjs /tmp/atlas-base/dist --compare /tmp/atlas-norte-base.json
```

## Validación A/B con visores

Sobre el árbol `dist` de `e00b722`, comprobación del contenido de sus 2.770 archivos antes de servirlos. Base y candidato tienen el mismo árbol menos el módulo de siluetas; los modelos de visita norte, catálogos y terreno conservan sus bytes.

- **20/20 vistas WebGL2** en Atlas progresivo y Simulador (WebKit móvil emulado, 375 × 664, DPR 3). La forma de la nave se ve a 421 m y la de la torre a 396 m. Las vistas cercanas a 103/74 m dan lectura al cinturón de cubierta y al pretil mientras la otra visita está activa. Cada par usa las mismas coordenadas y FOV. [Comparativa recortada](siluetas-trinquet-aigua-fresca-comparativa.webp).
- **40 muestras de cambio** entre `trinquet-municipal/fachada` y `alqueria-aigua-fresca/torre`: como máximo un modelo detallado, cada monumento representado en todo momento, nunca en ambos niveles a la vez. En una muestra sin detalle todavía listo se mantuvieron las dos siluetas. Las cuatro rutas de ida y vuelta recuperan la parada correcta; **4/4 enlaces profundos en el plano 2D** la conservan sin crear mallas. No se repitió la prueba en Safari físico.
- En la portada ambas versiones hicieron las mismas peticiones observadas antes del primer fotograma: sin geometría de visita norte ni fichas pesadas de Castillo/Teatro. Las dos fichas narrativas del norte ya se solicitan desde el arranque en la base. Al encuadrar sus zonas, el módulo de visita puede precalentar de igual manera en A y B. No se deduce una mejora de tiempo de carga. Cero errores de JS y HTTP en la matriz.

[Datos de QA, poses y huellas](siluetas-trinquet-aigua-fresca-qa.json) · [Inventario fechado](siluetas-cobertura-2026-12-19-norte.md).
