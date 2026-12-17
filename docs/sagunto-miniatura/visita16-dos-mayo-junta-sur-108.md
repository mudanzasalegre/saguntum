# Dos de Mayo · La junta del lienzo sur junto al foso

El lienzo se veía separado al girar en **E733078,41 / N4395377,78** (vértice 108 del contorno de la maqueta). El hueco en la coronación del modelo era de **42 cm**. Las ortofotos de [2021](https://terramapas.icv.gva.es/0202_2021CVAL0025?SERVICE=WMS&REQUEST=GetCapabilities) y [2025](https://datos.gob.es/es/catalogo/a10002983-ortofoto-de-2025-de-la-provincia-de-valencia-en-rgbi-y-de-15-cm-de-resolucion), con distinta iluminación, permiten seguir la fábrica sin una interrupción de ese tipo. No es el [giro 104 ya corregido](visita16-dos-mayo-junta-sur.md), un hueco de la pantalla del foso ni una entrada.

Se unen sólo los perfiles exteriores ya existentes con cuatro triángulos. Comparten la cota superior anterior y se detienen en el pie más alto de los dos paños. No se mueve ningún punto del muro original, ni su espesor, pavimento, merlones o itinerario. El quiebro vecino 106 queda como estaba: allí los pies de dos paños difieren alrededor de un metro en el modelo y no se extrapola el relleno.

## Pruebas

- En **ambos detalles** (completo y compacto), los 16 rayos verticales que quedaban sin coronación ahora alcanzan a 166,88 m, la cota original del remate. Los 12 rayos oblicuos antes se adentraban en la malla entre 0,66 y 1,61 m más allá de la cara esperada; después difieren de esa cara en menos de 2 mm. Las cifras son del modelo, no dimensiones de campo.
- Se comprobó que los 428 y 412 objetos de malla existentes, respectivamente, conservan posición, normales, color y UV. No se ha actualizado el Site.

Créditos cartográficos: ortofotos ICV / PNOA / SCNE, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/); ETRS89 / UTM 30N.

[Ortofotos comparadas y control de malla](visita16-dos-mayo-junta-sur-108-ortofotos.webp) · [Comparativa del visor 3D](visita16-dos-mayo-junta-sur-108.webp).

Las tomas son locales y usan la misma cámara en cada par. Las vistas en plano de Dos de Mayo cargaron en Atlas y Simulador con Chromium emulado a 375 × 812 px. No son pruebas en Safari ni en un iPhone físico.

## Comprobación en las dos vistas del Atlas y en el Simulador

El **Atlas 3D clásico**, en modo seguro, completó la captura en 156,6 s al ampliar el margen de la prueba, sin errores de página, consola o peticiones. El **Atlas 3D progresivo** (110,5 s) y el **Simulador 3D** (142,1 s) también muestran el cierre. La precarga del Calvario agotó su tiempo en esa sesión del Atlas progresivo, sin impedir la prueba del Castillo.

En cada visor las dos imágenes salen de la misma cámara, sin cambiar luces, suelo ni muro: sólo se desactiva y activa la malla de cuatro triángulos. La diferencia se ciñe a una anchura máxima de 17 píxeles en los fotogramas de 768 × 512 px, con un umbral de 20 en cualquier canal de color. No se modificó ningún archivo del modelo en esta segunda revisión. El coste de carga observado es del navegador de pruebas en nube, no una medición de rendimiento del Site ni de un teléfono real.
