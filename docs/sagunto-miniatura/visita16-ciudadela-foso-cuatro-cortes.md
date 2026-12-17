# Paso Ciudadela–Dos de Mayo: cuatro cortes del foso y del cuello

**Estado: diagnóstico verificado, sin cambios en el modelo ni en el recorrido.** La misma huella de gravilla aparece en Atlas y Simulador. Se ha localizado un tramo corto cuyo borde derecho queda alto en los dos visores respecto de dos retornos históricos. No se ha restituido un escalón ni rebajado la ladera sin cota actual.

![Cuatro cortes: terreno, firme y retornos de suelo próximos](./visita16-ciudadela-foso-cuatro-cortes.webp)

## Qué se comparó

- Escenas 3D del Atlas y del Simulador en Chromium de escritorio, sobre `395dc3666d0925ca2cbe4d15fb293c7b9c3c0c36`. No es una prueba de Safari móvil. Los datos se leyeron de las mallas renderizadas, no del constructor aislado.
- Eje del foso y cuello `DITCH_APPROACH` en [el módulo de recorrido](../../dist/js/castle-dos-mayo-recorrido.js). Tramos numerados desde cero y distancias laterales positivas a la derecha del eje al recorrer el orden de los puntos del módulo. En cada uno de siete tramos se tomaron tres cortes, a 0,20/0,50/0,80 de su longitud, con ocho posiciones por corte. El gráfico presenta cuatro de los cortes al 50 %.
- Retornos de suelo (clase 2) y construcción (clase 6) de la nube ICV de 2015, trabajando en ETRS89 / UTM 30N. La [ficha del MDT del mismo vuelo](https://descargas.icv.gva.es/dcd/03_mde/02_mdt/2015_PVAL_0100/01_Malla/01_25830_01_Hoja_CV50_03_TIF/030201_MDT_2015PVAL0100_25830_01_Hoja_CV50_0668.tif) identifica hoja y atribución. Ventana de ±0,65 m en sentido longitudinal y ±0,24 m en transversal. Un retorno no es una cota levantada exactamente sobre el eje, y puede entrar en dos ventanas vecinas. Los huecos en la tabla son ausencia de impacto o de retorno dentro de la ventana.
- Las [vistas opuestas de 2018 desde el bastión](https://s1.wklcdn.com/image_1/43512/21984222/13874194.jpg) y [hacia el paso alto](https://s0.wklcdn.com/image_1/43512/21984222/13874196.jpg) distinguen la franja de pavimento, sus juntas y la fábrica de los laterales. La [foto de mayo de 2025](https://s1.wklcdn.com/image_262/7868035/214628703/130474963.700x525.jpg) muestra el tramo abierto hacia los almacenes, no el giro a la altura de estos cortes. Las fotos no constituyen una nivelación ni garantizan el acceso hoy.

## Resultado

Los 168 puntos tienen un impacto de suelo en cada visor. La gravilla está en las mismas 63 posiciones (las 21 del eje y 42 laterales), y los 13 impactos comparables en fábrica están fuera del eje. Diferencia máxima de firme: 0,35 m. La diferencia mayor de terreno entre visores (0,62 m) está fuera de la franja de firme. Son resultados del muestreo virtual, no una prueba de accesibilidad física.

En el tramo 10, a medio recorrido y +0,50 m, el suelo de Atlas y Simulador está a 165,45 y 165,50 m; el retorno clase 2 cercano, a 164,50 m. El centro de ese corte cae en un hueco de cobertura y la última parte del cuello vuelve a dar cotas comparables. Los datos apoyan revisar ese borde local, no bajar el firme entero ni deducir una contrahuella. La confirmación necesita una cota moderna o una referencia a pie ubicada en el mismo borde.

[Tabla completa de los 168 puntos](./visita16-ciudadela-foso-cuatro-cortes.csv). Es una ampliación transversal de la [comprobación de continuidad del firme](./visita16-ciudadela-dos-mayo-continuidad-firme-visores.webp), no su sustitución.
