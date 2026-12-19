# Museu Històric y Sant Cristòfol · siluetas de dos edificios

Corte congelado: `4437f5727312fdb280a6fbdf0495c6377f67384b`. La intervención sólo añade dos entradas al registro de siluetas que comparten Atlas progresivo y Simulador. No hay un modelo de visita nuevo y no se cambia ningún alzado o interior ya documentado. Ayuntamiento/Glorieta, Castell 38 y los restos bajo rasante quedan fuera.

- **Casa del Mestre Penya / Museu Històric.** La parcela propia `3558701` contiene las dos partes Catastro de la sede, no la vecina `3558702`. Se sigue el eje y el contorno del constructor `museo.js`: cubierta ligera metálica con pendiente suave, franja alta vidriada, franja inferior de Dolors y sus tres niveles legibles, incluido el lucernario bajo de vidrio que cubre el patio. No se convierte el lucernario en hueco al aire libre ni en una prolongación de la cubierta principal. Los tres balcones y las dos puertas son señales visuales simples y no crean huecos practicables. Los dos cuerpos registrados sólo pisan en planta 0,30 m² en total de la propiedad vecina a escala de los redondeos cartográficos; no se reclama ese ID ni se copia su tejado.
- **Ermita de Sant Cristòfol.** Del registro municipal/cartográfico ya utilizado por `sagunto-north-visits.js` se reutilizan la única huella del edificio, el tejado poco inclinado (+0,75 m respecto al alero), el zócalo de tono piedra y el remate lateral con su ranura real en la malla. La elevación toma el terreno del Atlas. La ranura de 0,31 m está arriba, no marca un acceso ni una abertura nueva de recorrido. El `part2` separado de la misma referencia catastral no se modifica ni se sustituye.

El solape de la volumetría base del Museu con sus partes propias es **99,8 % / 100,0 %** redondeando a un decimal. En Sant Cristòfol el solape asciende a **99,99 %** de la pieza propia; la pieza separada no intersecta. La hipótesis de alturas y color procede de los modelos existentes, no de un levantamiento nuevo.

## Validación de CPU y presupuesto

Una malla por edificio, sin texturas, sombras nuevas ni archivo nuevo en el arranque: **109 + 111 = 220 triángulos**, **6.711 B de incremento en el módulo existente**, **2.281 B al comprimirlo en local**. Cero peticiones adicionales después de abrir la base del catálogo en el test. Sólo tres identificadores cambian en el canal visual; todas las máscaras de colisión y **1.875 muestras** de `safeToWalk` se comparan iguales con el control de los sectores. La función compara también las dos partes de la casa vecina y la edificación separada de Sant Cristòfol.

- Museu: 4.129/4.131 puntos de las envolventes base cubiertos. Los dos puntos de comprobación de la cubierta metálica dan cotas 68,766 y 69,578 m; lucernario 66,760 m, terraza 66,970 m. El bloque ciego bajo el dintel no se vuelve transitable.
- Sant Cristòfol: 1.014/1.014 puntos cubiertos; alero de referencia 106,490 m y cumbrera comprobada en torno a 107,237 m. La ranura de coronación se ve desde ambos lados y la fábrica de al lado y de encima sigue sólida.

Para repetir: ejecutar la base sin el parche en una copia congelada, y comparar con el módulo candidato. Los bits de colisión no se infieren de la geometría: se ejecuta la función real del Simulador.

```sh
node research/mobile-atlas/territorial-silhouettes-museu-cristofol.mjs /tmp/atlas-base/dist --before > /tmp/atlas-museu-base.json
node research/mobile-atlas/territorial-silhouettes-museu-cristofol.mjs /tmp/atlas-base/dist --compare /tmp/atlas-museu-base.json
```

## Validación de ambos visores

[Comparativa con cámaras idénticas](siluetas-museu-cristofol-comparativa.webp) · [Resultados, cámaras y huellas de las capturas](siluetas-museu-cristofol-qa.json).

- **Atlas progresivo y Simulador, WebKit WebGL2 móvil (375 × 664, DPR 3): 15/15 casos.** Museu a 61 m, con la Judería todavía en detalle; Sant Cristòfol de frente a 398 m y a 68 m con el Calvario seleccionado. En las cuatro idas y vueltas de silueta a la visita propia, **74 muestras** mantienen una representación disponible, sin malla duplicada ni más de un modelo de detalle residente. El lucernario se distingue sin la cubierta genérica contigua, y en Sant Cristòfol se recupera el tejado bajo con el remate lateral en lugar de la fachada genérica con ventanas. El modelo detallado conserva materiales y huecos al seleccionarlo.
- **Inicio y plano:** los arranques normales A/B de ambos visores no piden los constructores de estas visitas ni `castle-visit`, `theatre-visit` o `theatre-plan` antes del primer fotograma; siguen cargándose las fichas editoriales ligeras que ya existían. Cerca del patrimonio se conserva la precarga previa, también presente en el control. El enlace a `ermita-sant-cristofol/exterior` pasó **2/2** en plano, sin iniciar WebGL ni cargar geometría del monumento. Sin errores JS ni activos 404 en esta matriz. No son mediciones de velocidad ni pruebas de Safari en un iPhone físico.
- **Regresiones:** el Portalet mantiene sus 578 rayos libres de comprobación y el Calvario, Sang y Salvador pasan sus pruebas de geometría. En la Alqueria, el acabado antes incorporado conserva los 90 rayos de prueba y exactamente las mismas superficies físicas. De los 2.767 archivos del corte, comprobados contra el árbol Git, sólo cambia el módulo de siluetas.
