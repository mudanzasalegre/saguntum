# Sector 21 · Superficie de la Senda dels Lladres

**Cambio exclusivo del Simulador.** Se corrige el contacto con el terreno de un segmento ya cartografiado de la Senda dels Lladres, al suroeste del sector 21. No se prolonga la senda ni se cambia el Atlas, su trazado, la anchura, el material, la rasante de navegación, la colisión ni el terreno.

## Diagnóstico

En el [contraste de los bordes del sector](sector21-costuras-norte-sur.md) la banda marrón se veía a trozos en el Simulador aunque los puntos de pisada eran válidos. El segmento oriental `523551304:0` y el occidental `523551304:1` ya tienen el mismo extremo en las teselas de red `3_-1` y `2_-1`: E 733 000,0 / N 4 395 500,8, EPSG:25830. La línea del sector se cruza 1,83 m al este de la esquina. No falta un tramo de eje entre las dos teselas.

El segmento de malla desde (3012,8; −495,2) hasta (3000; −500,8), en coordenadas del Simulador, usaba filas separadas hasta 8 m. La banda incidía en la ladera triangulada, quedando enterrada en la aproximación oriental incluso con el resalte de render original. En el punto (3004,004; −499,785), E 733 004,004 / N 4 395 499,785, la malla original se muestrea unos 14,45 cm bajo los triángulos del terreno próximo. Es un resultado del relieve servido, no una cota levantada en campo.

## Corrección

Solo para el ID y las coordenadas del segmento descrito se limita a 4 m la distancia entre filas, añadiendo dos filas intermedias (cuatro vértices). Los vértices anteriores, extremos coincidentes, sección de 1,35 m, UV en los extremos y resalte de render de 0,20 m se conservan. Se toman más muestras de la misma ladera; no se eleva arbitrariamente la senda. El lado oeste permanece intacto. No se extiende el otro sendero sin nombre ni se da por ejecutada una obra a partir de las fotos de RACONS.

El [test de geometría](../../research/geospatial/test_sector21_lladres_surface.mjs) reproduce el enterramiento con la versión anterior y verifica el segmento nuevo con el relieve regional de 2 m y la triangulación de terreno próximo de 4 m. También controla los vértices y la unión real entre las dos teselas, y que un ID o segmento diferente no active el ajuste. Suite de sectores 20/21: 146 pruebas correctas.

## Comparación local

[Antes y después en el Simulador](sector21-lladres-superficie-comparacion.webp), en WebGL2 de escritorio. Las vistas de ambos lados y la vista intermedia usan el mismo terreno, encuadre y teselas de red. Solo se alterna la geometría anterior y la corregida del sector de red oriental.

Atlas no carga el módulo de calles territoriales en la vista comprobada: mismo perfil de terreno y captura idéntica píxel a píxel frente al estado anterior, desde el oeste de la senda. El contraste no es una prueba de apariencia del sendero real ni de un visor móvil o Unreal.

En la aproximación oeste, el lateral que quedaba mordido por el terreno vuelve a verse donde pasa el tramo corregido. En un punto interior de comprobación, E 733 003,5 / N 4 395 499,8, el rayo pasa de encontrar la banda 11,6 cm **bajo** el terreno renderizado a 19,3 cm **sobre** ese mismo triángulo. Son diferencias entre superficies virtuales, no un escalón; tanto la cota de pisada como la colisión muestreadas se mantienen. El lado occidental y el extremo de tesela conservan sus cotas. Las irregularidades lejanas de la senda quedan fuera de esta intervención.
